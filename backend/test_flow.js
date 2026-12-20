const BASE_URL = 'http://localhost:5000/api';
const CLIENT_ID = `test-visitor-${Date.now()}`;
const OTHER_CLIENT_ID = `other-visitor-${Date.now()}`;

async function request(path, options = {}, clientId = CLIENT_ID) {
  const url = `${BASE_URL}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    'X-Client-Id': clientId,
    ...(options.headers || {}),
  };
  const res = await fetch(url, { ...options, headers });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || `HTTP ${res.status}`);
  }
  return data;
}

async function runTests() {
  console.log('--- Starting Database-Free Open-Access Verification ---');

  try {
    // 1. Health check
    const health = await request('/health');
    if (health.storage !== 'local-json-file' || health.access !== 'open-public') {
      throw new Error('Unexpected health metadata');
    }
    console.log('1. ✓ Health OK:', health.storage, '/', health.access);

    // 2. Open Visitor Profile (no login, no demo account)
    const profRes = await request('/profile');
    console.log('2. ✓ Profile opened directly as:', profRes.profile.name);

    await request('/profile', {
      method: 'PUT',
      body: JSON.stringify({ name: 'Mobile Learner', dailyGoal: 15 }),
    });
    const updatedProf = await request('/profile');
    if (updatedProf.profile.name !== 'Mobile Learner' || updatedProf.profile.dailyGoal !== 15) {
      throw new Error('Profile update failed');
    }
    console.log('   ✓ Profile updated:', updatedProf.profile.name, 'goal:', updatedProf.profile.dailyGoal);

    // 3. AI Question Generation (no auth token)
    const aiData = await request('/ai/generate', {
      method: 'POST',
      body: JSON.stringify({
        subject: 'Computer Science',
        topic: 'Java Inheritance',
        difficulty: 'Easy',
        count: 3,
      }),
    });
    console.log(`3. ✓ AI generated ${aiData.data.length} questions without auth!`);

    // 4. Save Questions (creates synced flashcards)
    const saveData = await request('/questions', {
      method: 'POST',
      body: JSON.stringify({ questions: aiData.data, createFlashcards: true }),
    });
    console.log(`4. ✓ Saved ${saveData.savedCount} questions to local JSON store`);

    // 5. Verify duplicate prevention
    const dupData = await request('/questions', {
      method: 'POST',
      body: JSON.stringify({ questions: aiData.data, createFlashcards: true }),
    });
    if (dupData.savedCount !== 0 || dupData.duplicateCount !== 3) {
      throw new Error('Duplicate prevention failed');
    }
    console.log('5. ✓ Duplicate prevention working (0 saved, 3 skipped)');

    // 6. Verify Flashcards & Visitor Isolation
    const myCards = await request('/flashcards');
    const otherCards = await request('/flashcards', {}, OTHER_CLIENT_ID);
    if (myCards.count !== 3 || otherCards.count !== 0) {
      throw new Error(`Visitor isolation mismatch: mine=${myCards.count}, other=${otherCards.count}`);
    }
    console.log(`6. ✓ Flashcards synced (${myCards.count}) and isolated from other visitors (${otherCards.count})`);

    // 7. Create manual flashcard & edit & delete
    const createdCard = await request('/flashcards', {
      method: 'POST',
      body: JSON.stringify({
        subject: 'Physics',
        topic: 'Optics',
        question: 'What is Snell\'s Law?',
        answer: 'n1 sin(θ1) = n2 sin(θ2)',
      }),
    });
    const cardId = createdCard.data._id;
    await request(`/flashcards/${cardId}`, {
      method: 'PUT',
      body: JSON.stringify({ answer: 'n1 * sin(theta1) = n2 * sin(theta2)' }),
    });
    await request(`/flashcards/${cardId}`, { method: 'DELETE' });
    console.log('7. ✓ Manual flashcard create/edit/delete passed');

    // 8. Practice Test Retrieval & Server-Side Evaluation
    const testQData = await request('/tests/practice-questions?count=3');
    const answers = testQData.data.map((q, idx) => ({
      questionId: q._id,
      selectedAnswer: idx === 0 ? q.correctAnswer : 'Wrong answer',
    }));
    const submitData = await request('/tests/submit', {
      method: 'POST',
      body: JSON.stringify({
        subject: 'Computer Science',
        topic: 'Java Inheritance',
        answers,
      }),
    });
    console.log(`8. ✓ Test evaluated: ${submitData.data.score}/${submitData.data.totalQuestions} (${submitData.data.percentage}%)`);

    // 9. Dashboard stats & reset test visitor data
    const dashData = await request('/tests/dashboard-stats');
    console.log('9. ✓ Dashboard stats:', {
      cards: dashData.data.totalFlashcards,
      questions: dashData.data.totalQuestions,
      tests: dashData.data.totalTests,
      avg: dashData.data.averageScore,
    });

    await request('/profile/reset-data', { method: 'DELETE' });
    const afterReset = await request('/tests/dashboard-stats');
    if (afterReset.data.totalFlashcards !== 0 || afterReset.data.totalTests !== 0) {
      throw new Error('Reset data did not clear visitor records');
    }
    console.log('10. ✓ Reset visitor data cleared test records cleanly');

    console.log('\nALL 10 DATABASE-FREE OPEN-ACCESS WORKFLOWS PASSED!');
  } catch (err) {
    console.error('Verification failed:', err.message);
    process.exit(1);
  }
}

runTests();

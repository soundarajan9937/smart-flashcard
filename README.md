# CogniSpark | AI-Powered Smart Flashcard & Quiz Mobile App

A modern, installable **Mobile-First Progressive Web App (PWA)** built with **React + Vite** and a lightweight **Node.js + Express** backend — **zero MongoDB, zero login, and zero demo accounts**. Anyone can open the app immediately and start learning.

---

## Highlights

- **No Database (MongoDB Removed)**: All flashcards, saved questions, test attempts, and optional learner preferences are saved in a local JSON file (`backend/data/store.json`). Each browser/device automatically receives its own private `X-Client-Id` so visitors never overwrite each other's cards.
- **Open Public Access (No Login / No Demo Account)**: Visitors land directly in the app with full access to every feature — no registration wall, no password, and no demo account.
- **Installable Mobile App (PWA)**:
  - Install directly onto **Android** or **iOS** home screens with custom PNG app icons and `manifest.json`.
  - Native **Bottom Tab Navigation** bar on phones and tablets (`Home`, `AI Quiz`, `Cards`, `Test`, `History`).
  - **Touch Swipe Gestures** on 3D flashcards (swipe left/right to navigate, tap to flip).
  - Offline app shell caching via Service Worker (`sw.js`).
  - Safe-area inset support and mobile stacked cards for test history.
- **AI Quiz Generator**: Powered by Google Gemini API (with automatic built-in fallback if no API key is configured).
- **My Flashcards**: Interactive 3D flip cards, search & subject/topic filters, manual add/edit/delete.
- **Practice Tests & Results**: Server-side score evaluation against saved items, instant feedback, explanations, and complete test history.

---

## Quick Start

### 1. Start the Backend (Port 5000)
```bash
cd backend
npm install
npm run dev
```

*(Optional)* Add your Gemini API key in `backend/.env`:
```env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key_here
NODE_ENV=development
```

### 2. Start the Frontend / Mobile App (Port 5173)
```bash
cd frontend
npm install
npm run dev
```

The frontend runs with `host: true`, so you can open the **Network URL** shown by Vite directly on your phone (on the same Wi-Fi) and install it to your home screen!

### 3. Run End-to-End Verification
```bash
node backend/test_flow.js
```

### 4. Production Build
```bash
npm run build:frontend
```

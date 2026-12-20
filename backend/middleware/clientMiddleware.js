// Assigns a sanitized visitor/device identifier so anyone can use the app
// without creating an account, while keeping each visitor's cards separate.
export const attachClientId = (req, res, next) => {
  const raw = req.headers['x-client-id'];
  if (typeof raw === 'string' && raw.trim().length > 0) {
    const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    req.clientId = cleaned || 'guest';
  } else {
    req.clientId = 'guest';
  }
  next();
};

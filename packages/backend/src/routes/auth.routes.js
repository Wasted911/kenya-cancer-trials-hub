const { Router } = require('express');
const authService = require('../services/auth.service');
const { jwtAuth } = require('../middleware/jwtAuth');

const router = Router();

/**
 * Auth routes — /api/v1/auth
 */

// Register new user
router.post('/register', async (req, res, next) => {
  try {
    const { email, password, role, name, profileData } = req.body;

    if (!email || !password || !role || !name) {
      return res.status(400).json({ error: true, message: 'email, password, role, and name are required' });
    }

    if (!['PATIENT', 'ONCOLOGIST', 'ADMIN'].includes(role)) {
      return res.status(400).json({ error: true, message: 'role must be PATIENT, ONCOLOGIST, or ADMIN' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: true, message: 'Password must be at least 8 characters' });
    }

    const result = await authService.register({ email, password, role, name, profileData });
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    if (err.statusCode === 409) {
      return res.status(409).json({ error: true, message: err.message });
    }
    next(err);
  }
});

// Login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: true, message: 'email and password are required' });
    }

    const result = await authService.login(email, password);
    res.json({ success: true, data: result });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: true, message: err.message });
    }
    next(err);
  }
});

// Refresh access token
router.post('/refresh', (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: true, message: 'refreshToken is required' });
    }

    const result = authService.refreshToken(refreshToken);
    res.json({ success: true, data: result });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: true, message: err.message });
    }
    next(err);
  }
});

// Get current user profile
router.get('/me', jwtAuth, async (req, res, next) => {
  try {
    const profile = await authService.getProfile(req.user.id);
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

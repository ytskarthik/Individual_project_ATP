const express = require('express');
const { authenticate, getProfile, register } = require('../services/authService');
const { verifyToken } = require('../middlewares/verifyToken');

const authRouter = express.Router();

authRouter.post('/register', async (req, res, next) => {
  try {
    const payload = await register(req.body);
    res.status(201).json({ message: 'Registration successful', payload });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const payload = await authenticate(req.body);

    res.cookie('token', payload.token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({ message: 'Login successful', payload });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/profile', verifyToken, async (req, res, next) => {
  try {
    const payload = await getProfile(req.user.id);
    res.status(200).json({ message: 'Profile fetched', payload });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
  });
  res.status(200).json({ message: 'Logout successful' });
});

module.exports = { authRouter };
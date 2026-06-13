const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./database');

const router = express.Router();

// Secret key for making tokens — in real apps this goes in .env file
const SECRET = 'forgetdetector_secret_key_2025';

// POST /auth/register
router.post('/register', function(req, res) {
  const { email, password } = req.body;

  // Check if user already exists
  const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(400).json({ error: 'Email already registered' });
  }

  // Hash the password — never store plain text passwords!
  const hashedPassword = bcrypt.hashSync(password, 10);

  // Save user to database
  const result = db.prepare(
    'INSERT INTO users (email, password) VALUES (?, ?)'
  ).run(email, hashedPassword);

  res.json({ message: 'Account created!', userId: result.lastInsertRowid });
});

// POST /auth/login
router.post('/login', function(req, res) {
  const { email, password } = req.body;

  // Find user by email
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) {
    return res.status(400).json({ error: 'Email not found' });
  }

  // Check password against hash
  const valid = bcrypt.compareSync(password, user.password);
  if (!valid) {
    return res.status(400).json({ error: 'Wrong password' });
  }

  // Create a token
  const token = jwt.sign({ userId: user.id, email: user.email }, SECRET, {
    expiresIn: '7d'
  });

  res.json({ message: 'Logged in!', token });
});

module.exports = { router, SECRET };
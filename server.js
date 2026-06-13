require('dotenv').config();
const { generateQuiz, generateRevisionPlan, analyseRisk } = require('./ai');
const express = require('express');
const db = require('./database');
const { router: authRouter } = require('./auth');
const protect = require('./middleware');

const app = express();
app.use(express.json());

// CORS
app.use(function(req, res, next) {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, DELETE');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

// Auth routes — no login needed for these
app.use('/auth', authRouter);

// Home route
app.get('/', function(req, res) {
  res.json({ message: 'ForgetDetector API is running!' });
});

// ROUTE 1: GET /topics — only YOUR topics
app.get('/topics', protect, function(req, res) {
  const topics = db.prepare(
    'SELECT * FROM topics WHERE userId = ?'
  ).all(req.userId);
  res.json(topics);
});

// ROUTE 2: POST /topics — save with your userId
app.post('/topics', protect, function(req, res) {
  const newTopic = {
    userId: req.userId,
    name: req.body.name,
    score: Math.floor(Math.random() * 40) + 60,
    date: new Date().toLocaleDateString()
  };

  const result = db.prepare(`
    INSERT INTO topics (userId, name, score, date)
    VALUES (?, ?, ?, ?)
  `).run(newTopic.userId, newTopic.name, newTopic.score, newTopic.date);

  res.json({ id: result.lastInsertRowid, ...newTopic });
});

// ROUTE 3: DELETE /topics/:id — only delete YOUR topic
app.delete('/topics/:id', protect, function(req, res) {
  db.prepare(
    'DELETE FROM topics WHERE id = ? AND userId = ?'
  ).run(req.params.id, req.userId);
  res.json({ message: 'Deleted!' });
});
// AI ROUTE 1: Generate quiz for a topic
app.post('/ai/quiz', protect, async function(req, res) {
  try {
    const { topicName } = req.body;
    const quiz = await generateQuiz(topicName);
    res.json(quiz);
  } catch (err) {
    res.status(500).json({ error: 'AI quiz generation failed', details: err.message });
  }
});

// AI ROUTE 2: Generate revision plan
app.post('/ai/revision-plan', protect, async function(req, res) {
  try {
    const topics = db.prepare(
      'SELECT * FROM topics WHERE userId = ?'
    ).all(req.userId);

    if (topics.length === 0) {
      return res.json({ error: 'Add some topics first!' });
    }

    const plan = await generateRevisionPlan(topics);
    res.json(plan);
  } catch (err) {
    res.status(500).json({ error: 'AI plan generation failed', details: err.message });
  }
});

// AI ROUTE 3: Analyse forgetting risk for a topic
app.post('/ai/analyse', protect, async function(req, res) {
  try {
    const { topicName, daysSinceAdded } = req.body;
    const analysis = await analyseRisk(topicName, daysSinceAdded);
    res.json(analysis);
  } catch (err) {
    res.status(500).json({ error: 'AI analysis failed', details: err.message });
  }
});

app.listen(3000, '0.0.0.0', function() {
  console.log('Server running at http://localhost:3000');
});
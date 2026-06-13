const { GoogleGenerativeAI } = require('@google/generative-ai');

// Load the API key from .env
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

// Feature 1: Generate a quiz for a topic
async function generateQuiz(topicName) {
  const prompt = `
    Generate a quiz for the topic: "${topicName}"
    
    Create exactly 3 multiple choice questions.
    
    Respond ONLY with valid JSON in this exact format, nothing else:
    {
      "questions": [
        {
          "question": "question text here",
          "options": ["A", "B", "C", "D"],
          "answer": "correct option here"
        }
      ]
    }
  `;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const cleaned = text.replace(/```json|```/g, '').trim();
  return JSON.parse(cleaned);
}

// Feature 2: Generate a revision plan
async function generateRevisionPlan(topics) {
  const topicNames = topics.map(t => t.name).join(', ');

  const prompt = `
    A student is learning these topics: ${topicNames}
    
    Create a 7-day revision plan to help them retain this knowledge.
    
    Respond ONLY with valid JSON in this exact format, nothing else:
    {
      "plan": [
        {
          "day": 1,
          "focus": "topic name",
          "tasks": ["task 1", "task 2"],
          "duration": "30 mins"
        }
      ]
    }
  `;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const cleaned = text.replace(/```json|```/g, '').trim();
  return JSON.parse(cleaned);
}

// Feature 3: Analyse forgetting risk
async function analyseRisk(topicName, daysSinceAdded) {
  const prompt = `
    A student learned "${topicName}" ${daysSinceAdded} days ago.
    They have not revised it since.
    
    Based on the Ebbinghaus forgetting curve:
    1. What is their estimated retention percentage?
    2. What is their forgetting risk level (Low/Medium/High/Critical)?
    3. Give one specific revision tip.
    
    Respond ONLY with valid JSON in this exact format, nothing else:
    {
      "retention": 75,
      "risk": "Medium",
      "tip": "your tip here"
    }
  `;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const cleaned = text.replace(/```json|```/g, '').trim();
  return JSON.parse(cleaned);
}

module.exports = { generateQuiz, generateRevisionPlan, analyseRisk };
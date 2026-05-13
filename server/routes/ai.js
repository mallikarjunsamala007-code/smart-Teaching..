import express from 'express';
import { authenticateToken } from './auth.js';
import { readDb, writeDb } from '../db/index.js';

const router = express.Router();

// Mock AI implementation to ensure it works without API keys during hackathon
const generateMockLesson = (topic, gradeLevel) => {
  return `
### Introduction
Welcome to the lesson on **${topic}** for Grade ${gradeLevel}. We will explore the fundamental concepts today.

### Main Activity
1. **Interactive Discussion:** Discuss the history and significance of ${topic}.
2. **Group Work:** Students will split into groups of 4 to create a mind map about ${topic}.
3. **Presentation:** Each group presents their findings.

### Assessment
- 10-minute quick quiz on the key points.
- Peer review of mind maps.

### Homework
Write a 1-page summary on how ${topic} impacts our daily lives.
  `;
};

const generateMockQuiz = (topic, numQuestions, difficulty) => {
  const questions = [];
  for (let i = 1; i <= numQuestions; i++) {
    questions.push({
      question: `Sample ${difficulty} question ${i} about ${topic}?`,
      options: [
        `Option A for ${topic}`,
        `Option B for ${topic}`,
        `Option C for ${topic}`,
        `Option D for ${topic}`
      ],
      correctAnswer: `Option A for ${topic}` // Simply defaulting to A for mock
    });
  }
  return questions;
};

const generateMockInsights = (studentName, scores) => {
  const avg = scores.reduce((a, b) => a + b.score, 0) / (scores.length || 1);
  if (avg >= 85) return `${studentName} is performing excellently. Suggest advanced topics to keep them engaged.`;
  if (avg >= 70) return `${studentName} is doing well, but could improve consistency. Recommend targeted practice.`;
  return `${studentName} needs additional support. Consider 1-on-1 tutoring sessions to cover foundational concepts.`;
};

router.post('/lesson', authenticateToken, async (req, res) => {
  try {
    const { topic, gradeLevel, duration, objectives } = req.body;
    
    // In a real app, call Anthropic or Baidu ERNIE here.
    const content = generateMockLesson(topic, gradeLevel);

    const newLesson = {
      id: Date.now().toString(),
      teacherId: req.user.id,
      topic,
      gradeLevel,
      duration,
      objectives,
      content,
      createdAt: Date.now()
    };

    const db = readDb();
    db.lessons.push(newLesson);
    writeDb(db);

    res.json(newLesson);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate lesson' });
  }
});

router.post('/quiz', authenticateToken, async (req, res) => {
  try {
    const { topic, numQuestions, difficulty } = req.body;
    
    const questions = generateMockQuiz(topic, numQuestions, difficulty);

    const newQuiz = {
      id: Date.now().toString(),
      teacherId: req.user.id,
      topic,
      numQuestions,
      difficulty,
      questions,
      createdAt: Date.now()
    };

    const db = readDb();
    db.quizzes.push(newQuiz);
    writeDb(db);

    res.json(newQuiz);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate quiz' });
  }
});

router.post('/insight', authenticateToken, async (req, res) => {
  try {
    const { studentId } = req.body;
    const db = readDb();
    const student = db.students.find(s => s.id === studentId && s.teacherId === req.user.id);
    
    if (!student) return res.status(404).json({ error: 'Student not found' });

    const insight = generateMockInsights(student.name, student.scores || []);
    res.json({ insight });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate insights' });
  }
});

export default router;

import express from 'express';
import { authenticateToken } from './auth.js';
import { readDb, writeDb } from '../db/index.js';

const router = express.Router();

router.get('/', authenticateToken, (req, res) => {
  const db = readDb();
  const teacherStudents = db.students.filter(s => s.teacherId === req.user.id);
  res.json(teacherStudents);
});

router.post('/', authenticateToken, (req, res) => {
  const { name, subject, scores } = req.body;
  const db = readDb();
  
  const newStudent = {
    id: Date.now().toString(),
    teacherId: req.user.id,
    name,
    subject,
    scores: scores || [] // Array of { testName: string, score: number }
  };

  db.students.push(newStudent);
  writeDb(db);
  
  res.json(newStudent);
});

router.put('/:id', authenticateToken, (req, res) => {
  const { name, subject, scores } = req.body;
  const db = readDb();
  
  const studentIndex = db.students.findIndex(s => s.id === req.params.id && s.teacherId === req.user.id);
  if (studentIndex === -1) return res.status(404).json({ error: 'Student not found' });

  db.students[studentIndex] = {
    ...db.students[studentIndex],
    name: name || db.students[studentIndex].name,
    subject: subject || db.students[studentIndex].subject,
    scores: scores || db.students[studentIndex].scores
  };

  writeDb(db);
  res.json(db.students[studentIndex]);
});

router.get('/dashboard-stats', authenticateToken, (req, res) => {
  const db = readDb();
  const teacherStudents = db.students.filter(s => s.teacherId === req.user.id);
  const teacherLessons = db.lessons.filter(l => l.teacherId === req.user.id);
  const teacherQuizzes = db.quizzes.filter(q => q.teacherId === req.user.id);

  res.json({
    totalStudents: teacherStudents.length,
    lessonsCreated: teacherLessons.length,
    quizzesGenerated: teacherQuizzes.length,
    recentActivity: [
      ...teacherLessons.map(l => ({ type: 'lesson', title: l.topic, date: l.createdAt })),
      ...teacherQuizzes.map(q => ({ type: 'quiz', title: q.topic, date: q.createdAt }))
    ].sort((a, b) => b.date - a.date).slice(0, 5)
  });
});

export default router;

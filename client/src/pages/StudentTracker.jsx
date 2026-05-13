import React, { useState, useEffect } from 'react';
import { Users, Plus, BrainCircuit, Loader } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../api';

const StudentTracker = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: '', subject: '', score: '' });
  const [insights, setInsights] = useState({});
  const [insightLoading, setInsightLoading] = useState(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await api.get('/students');
      setStudents(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/students', {
        name: newStudent.name,
        subject: newStudent.subject,
        scores: [{ testName: 'Initial Test', score: parseInt(newStudent.score) }]
      });
      setIsAdding(false);
      setNewStudent({ name: '', subject: '', score: '' });
      fetchStudents();
    } catch (error) {
      console.error('Failed to add student');
    }
  };

  const getInsight = async (studentId) => {
    setInsightLoading(studentId);
    try {
      const res = await api.post('/ai/insight', { studentId });
      setInsights(prev => ({ ...prev, [studentId]: res.data.insight }));
    } catch (error) {
      console.error('Failed to get insight');
    } finally {
      setInsightLoading(null);
    }
  };

  const chartData = students.map(s => ({
    name: s.name,
    score: s.scores?.[0]?.score || 0
  }));

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl">
            <Users size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Student Progress Tracker</h1>
            <p className="text-gray-500 text-sm">Monitor performance and get AI-driven insights</p>
          </div>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2"
        >
          <Plus size={20} /> Add Student
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-xl shadow-sm border mb-8 animate-in fade-in slide-in-from-top-4">
          <h2 className="text-lg font-semibold mb-4">Add New Student</h2>
          <form onSubmit={handleAddStudent} className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Student Name</label>
              <input required type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
              <input required type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" value={newStudent.subject} onChange={e => setNewStudent({...newStudent, subject: e.target.value})} />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Score (0-100)</label>
              <input required type="number" min="0" max="100" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" value={newStudent.score} onChange={e => setNewStudent({...newStudent, score: e.target.value})} />
            </div>
            <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 h-[42px]">
              Save
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Class Performance Overview</h2>
          {students.length > 0 ? (
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                  <Bar dataKey="score" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500">
              No students added yet.
            </div>
          )}
        </div>

        <div className="lg:col-span-1 space-y-4">
          <h2 className="text-lg font-bold text-gray-900 mb-2">Student List & Insights</h2>
          {students.map(student => (
            <div key={student.id} className="bg-white p-4 rounded-xl shadow-sm border flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-900">{student.name}</h3>
                  <p className="text-xs text-gray-500">{student.subject}</p>
                </div>
                <div className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded font-bold text-sm">
                  {student.scores?.[0]?.score || 0}%
                </div>
              </div>
              
              {insights[student.id] ? (
                <div className="bg-indigo-50 p-3 rounded-lg text-sm text-indigo-900 border border-indigo-100">
                  <div className="flex items-center gap-2 mb-1 text-indigo-700 font-semibold">
                    <BrainCircuit size={16} /> AI Insight
                  </div>
                  {insights[student.id]}
                </div>
              ) : (
                <button 
                  onClick={() => getInsight(student.id)}
                  disabled={insightLoading === student.id}
                  className="flex items-center justify-center gap-2 w-full py-2 bg-gray-50 hover:bg-gray-100 text-gray-600 text-sm font-medium rounded-lg transition-colors border"
                >
                  {insightLoading === student.id ? <Loader className="animate-spin" size={16} /> : <BrainCircuit size={16} />}
                  Get AI Insight
                </button>
              )}
            </div>
          ))}
          {students.length === 0 && (
            <div className="text-center text-gray-500 py-8 bg-white rounded-xl border">
              Add students to see them here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentTracker;

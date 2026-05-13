import React, { useState } from 'react';
import { FileQuestion, Loader, Download, Copy, CheckCircle2 } from 'lucide-react';
import jsPDF from 'jspdf';
import api from '../api';

const QuizGenerator = () => {
  const [formData, setFormData] = useState({ topic: '', numQuestions: '5', difficulty: 'Medium' });
  const [loading, setLoading] = useState(false);
  const [quiz, setQuiz] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/ai/quiz', formData);
      setQuiz(res.data.questions);
    } catch (error) {
      console.error(error);
      alert('Failed to generate quiz');
    } finally {
      setLoading(false);
    }
  };

  const formatQuizText = () => {
    if (!quiz) return '';
    return quiz.map((q, i) => 
      `${i + 1}. ${q.question}\n` +
      q.options.map((opt, j) => `   ${String.fromCharCode(65 + j)}) ${opt}`).join('\n') +
      `\n   Correct Answer: ${q.correctAnswer}\n`
    ).join('\n');
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(formatQuizText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.text(`Quiz: ${formData.topic}`, 20, 20);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    
    const lines = doc.splitTextToSize(formatQuizText(), 170);
    doc.text(lines, 20, 30);
    
    doc.save(`${formData.topic.replace(/\s+/g, '_')}_Quiz.pdf`);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
          <FileQuestion size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI Quiz Generator</h1>
          <p className="text-gray-500 text-sm">Generate multiple choice questions instantly</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border h-fit">
          <h2 className="text-lg font-semibold mb-4 text-gray-900">Quiz Settings</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
              <input required type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" value={formData.topic} onChange={e => setFormData({...formData, topic: e.target.value})} placeholder="e.g. Solar System" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Number of Questions</label>
              <select className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" value={formData.numQuestions} onChange={e => setFormData({...formData, numQuestions: e.target.value})}>
                <option value="5">5 Questions</option>
                <option value="10">10 Questions</option>
                <option value="15">15 Questions</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
              <select className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" value={formData.difficulty} onChange={e => setFormData({...formData, difficulty: e.target.value})}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-purple-600 text-white font-medium py-2.5 rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2 disabled:bg-purple-300">
              {loading ? <><Loader className="animate-spin" size={18} /> Generating...</> : 'Generate Quiz'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2">
          {quiz ? (
            <div className="bg-white p-8 rounded-xl shadow-sm border">
              <div className="flex justify-between items-center mb-6 border-b pb-4">
                <h2 className="text-xl font-bold text-gray-900">Generated Quiz</h2>
                <div className="flex gap-2">
                  <button onClick={copyToClipboard} className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors">
                    {copied ? <CheckCircle2 size={18} className="text-green-600" /> : <Copy size={18} />} 
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                  <button onClick={exportPDF} className="flex items-center gap-2 bg-purple-50 hover:bg-purple-100 text-purple-700 px-4 py-2 rounded-lg font-medium transition-colors">
                    <Download size={18} /> PDF
                  </button>
                </div>
              </div>
              <div className="space-y-6">
                {quiz.map((q, i) => (
                  <div key={i} className="bg-gray-50 p-4 rounded-lg border">
                    <h3 className="font-semibold text-gray-900 mb-3">{i + 1}. {q.question}</h3>
                    <div className="space-y-2 mb-3">
                      {q.options.map((opt, j) => (
                        <div key={j} className="flex items-center gap-3 bg-white px-3 py-2 border rounded-lg">
                          <span className="font-medium text-gray-500 w-5">{String.fromCharCode(65 + j)}</span>
                          <span className="text-gray-700">{opt}</span>
                        </div>
                      ))}
                    </div>
                    <div className="text-sm bg-green-50 text-green-800 p-2 rounded border border-green-200 flex items-center gap-2">
                      <span className="font-bold">Correct Answer:</span> {q.correctAnswer}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white p-8 rounded-xl shadow-sm border h-full flex flex-col items-center justify-center text-center min-h-[400px]">
              <div className="bg-purple-50 p-4 rounded-full mb-4">
                <FileQuestion size={40} className="text-purple-300" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Quiz Generated Yet</h3>
              <p className="text-gray-500 max-w-sm">Set your preferences and click "Generate" to create a custom quiz.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizGenerator;

import React, { useState } from 'react';
import { BookOpen, Loader, Download } from 'lucide-react';
import jsPDF from 'jspdf';
import api from '../api';

const LessonPlanner = () => {
  const [formData, setFormData] = useState({ topic: '', gradeLevel: '', duration: '', objectives: '' });
  const [loading, setLoading] = useState(false);
  const [lessonPlan, setLessonPlan] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/ai/lesson', formData);
      setLessonPlan(res.data.content);
    } catch (error) {
      console.error(error);
      alert('Failed to generate lesson plan');
    } finally {
      setLoading(false);
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.text(`Lesson Plan: ${formData.topic}`, 20, 20);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    
    const lines = doc.splitTextToSize(lessonPlan, 170);
    doc.text(lines, 20, 30);
    
    doc.save(`${formData.topic.replace(/\s+/g, '_')}_Lesson_Plan.pdf`);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
          <BookOpen size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI Lesson Planner</h1>
          <p className="text-gray-500 text-sm">Generate structured lesson plans instantly</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Section */}
        <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border h-fit">
          <h2 className="text-lg font-semibold mb-4 text-gray-900">Lesson Details</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
              <input required type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={formData.topic} onChange={e => setFormData({...formData, topic: e.target.value})} placeholder="e.g. Photosynthesis" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Grade Level</label>
              <input required type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={formData.gradeLevel} onChange={e => setFormData({...formData, gradeLevel: e.target.value})} placeholder="e.g. 8th Grade" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration (mins)</label>
              <input required type="number" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} placeholder="45" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Learning Objectives</label>
              <textarea required rows="3" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={formData.objectives} onChange={e => setFormData({...formData, objectives: e.target.value})} placeholder="What should students learn?"></textarea>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-medium py-2.5 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:bg-blue-300">
              {loading ? <><Loader className="animate-spin" size={18} /> Generating...</> : 'Generate Lesson Plan'}
            </button>
          </form>
        </div>

        {/* Output Section */}
        <div className="lg:col-span-2">
          {lessonPlan ? (
            <div className="bg-white p-8 rounded-xl shadow-sm border">
              <div className="flex justify-between items-center mb-6 border-b pb-4">
                <h2 className="text-xl font-bold text-gray-900">Generated Lesson Plan</h2>
                <button onClick={exportPDF} className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors">
                  <Download size={18} /> Export PDF
                </button>
              </div>
              <div className="prose max-w-none text-gray-800 whitespace-pre-wrap">
                {lessonPlan}
              </div>
            </div>
          ) : (
            <div className="bg-white p-8 rounded-xl shadow-sm border h-full flex flex-col items-center justify-center text-center min-h-[400px]">
              <div className="bg-blue-50 p-4 rounded-full mb-4">
                <BookOpen size={40} className="text-blue-300" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Plan Generated Yet</h3>
              <p className="text-gray-500 max-w-sm">Fill out the details on the left and click "Generate" to let AI create your lesson plan.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LessonPlanner;

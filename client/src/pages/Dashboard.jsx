import React, { useEffect, useState } from 'react';
import { Users, BookOpen, FileQuestion, Clock } from 'lucide-react';
import api from '../api';

const DashboardCard = ({ title, value, icon, color }) => (
  <div className="bg-white rounded-xl shadow-sm border p-6 flex items-center gap-4">
    <div className={`p-4 rounded-xl ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-500 font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState({ totalStudents: 0, lessonsCreated: 0, quizzesGenerated: 0, recentActivity: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/students/dashboard-stats');
        setStats(res.data);
      } catch (error) {
        console.error('Failed to fetch stats', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="p-8">Loading dashboard...</div>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <DashboardCard 
          title="Total Students" 
          value={stats.totalStudents} 
          icon={<Users size={24} className="text-blue-600" />} 
          color="bg-blue-50"
        />
        <DashboardCard 
          title="Lessons Created" 
          value={stats.lessonsCreated} 
          icon={<BookOpen size={24} className="text-green-600" />} 
          color="bg-green-50"
        />
        <DashboardCard 
          title="Quizzes Generated" 
          value={stats.quizzesGenerated} 
          icon={<FileQuestion size={24} className="text-purple-600" />} 
          color="bg-purple-50"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Clock size={20} className="text-gray-500" />
          Recent Activity
        </h2>
        
        {stats.recentActivity.length === 0 ? (
          <p className="text-gray-500">No recent activity found. Start by creating a lesson or quiz!</p>
        ) : (
          <div className="space-y-4">
            {stats.recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center gap-4 p-4 hover:bg-gray-50 rounded-lg transition-colors border">
                <div className={`p-2 rounded-lg ${activity.type === 'lesson' ? 'bg-green-50 text-green-600' : 'bg-purple-50 text-purple-600'}`}>
                  {activity.type === 'lesson' ? <BookOpen size={20} /> : <FileQuestion size={20} />}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">
                    Generated new {activity.type}: <span className="font-semibold">{activity.title}</span>
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(activity.date).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

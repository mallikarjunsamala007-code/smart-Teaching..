import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BookOpen, FileQuestion, Users, LogOut } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);

  const links = [
    { to: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { to: '/lesson-planner', icon: <BookOpen size={20} />, label: 'Lesson Planner' },
    { to: '/quiz-generator', icon: <FileQuestion size={20} />, label: 'Quiz Generator' },
    { to: '/student-tracker', icon: <Users size={20} />, label: 'Student Tracker' },
  ];

  return (
    <div className="w-64 bg-white border-r h-full flex flex-col shadow-sm">
      <div className="p-6 border-b flex items-center gap-3">
        <div className="bg-blue-600 text-white p-2 rounded-lg">
          <BookOpen size={24} />
        </div>
        <div>
          <h1 className="font-bold text-xl text-gray-900">EduFlow AI</h1>
          <p className="text-xs text-gray-500">Smart Teaching Assistant</p>
        </div>
      </div>
      
      <div className="flex-1 py-6 px-4 space-y-2">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                isActive 
                  ? 'bg-blue-50 text-blue-700 font-medium' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}
      </div>

      <div className="p-4 border-t">
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
            {user?.name?.charAt(0).toUpperCase() || 'T'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
            <p className="text-xs text-gray-500 truncate">{user?.school}</p>
          </div>
        </div>
        <button 
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 w-full rounded-xl transition-colors"
        >
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;

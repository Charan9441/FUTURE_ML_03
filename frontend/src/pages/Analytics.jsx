import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { BarChart2, Briefcase, Users, Percent } from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

export default function Analytics() {
  const [stats, setStats] = useState({
    total_jobs: 0,
    total_candidates: 0,
    average_match_score: 0.0
  });

  useEffect(() => {
    axios.get(`${API_BASE}/analytics`)
      .then(res => setStats(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64 p-8">
        <div className="flex items-center gap-3 mb-8">
          <BarChart2 size={32} className="text-purple-400" />
          <h1 className="text-3xl font-bold text-white">System Analytics</h1>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/5 border border-white/10 p-6 rounded-2xl flex items-center space-x-4">
            <div className="p-4 bg-purple-500/20 rounded-xl text-purple-400">
              <Briefcase size={24} />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Total Jobs Processed</p>
              <p className="text-2xl font-bold text-white">{stats.total_jobs}</p>
            </div>
          </div>
          
          <div className="bg-white/5 border border-white/10 p-6 rounded-2xl flex items-center space-x-4">
            <div className="p-4 bg-blue-500/20 rounded-xl text-blue-400">
              <Users size={24} />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Total Resumes Parsed</p>
              <p className="text-2xl font-bold text-white">{stats.total_candidates}</p>
            </div>
          </div>
          
          <div className="bg-white/5 border border-white/10 p-6 rounded-2xl flex items-center space-x-4">
            <div className="p-4 bg-emerald-500/20 rounded-xl text-emerald-400">
              <Percent size={24} />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Average Match Score</p>
              <p className="text-2xl font-bold text-white">{stats.average_match_score}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

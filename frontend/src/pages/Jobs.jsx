import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { Briefcase } from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    axios.get(`${API_BASE}/jobs/`)
      .then(res => setJobs(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64 p-8">
        <div className="flex items-center gap-3 mb-8">
          <Briefcase size={32} className="text-purple-400" />
          <h1 className="text-3xl font-bold text-white">Jobs Management</h1>
        </div>
        
        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-white/5 text-gray-400 text-sm">
              <tr>
                <th className="px-6 py-4">Job Title</th>
                <th className="px-6 py-4">Required Skills</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-gray-200">
              {jobs.map(job => (
                <tr key={job.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 font-medium">{job.title}</td>
                  <td className="px-6 py-4 text-sm text-gray-400">
                    {job.extracted_skills ? JSON.parse(job.extracted_skills).join(", ") : "None"}
                  </td>
                </tr>
              ))}
              {jobs.length === 0 && (
                <tr>
                  <td colSpan="2" className="px-6 py-8 text-center text-gray-500">No jobs found. Scan datasets from the Dashboard.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

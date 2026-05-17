import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { Users, Eye, Download, X } from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState([]);
  const [viewCandidate, setViewCandidate] = useState(null);

  useEffect(() => {
    axios.get(`${API_BASE}/candidates/all`)
      .then(res => setCandidates(res.data))
      .catch(err => console.error(err));
  }, []);

  const handleDownload = async (candidate) => {
    try {
      const response = await axios.get(`${API_BASE}/candidates/${candidate.id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${candidate.filename}.txt`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      console.error('Failed to download resume', err);
      alert('Failed to download resume.');
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64 p-8">
        <div className="flex items-center gap-3 mb-8">
          <Users size={32} className="text-purple-400" />
          <h1 className="text-3xl font-bold text-white">All Candidates ({candidates.length})</h1>
        </div>
        
        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-white/5 text-gray-400 text-sm">
              <tr>
                <th className="px-6 py-4">Candidate Name</th>
                <th className="px-6 py-4">Matched Job ID</th>
                <th className="px-6 py-4">Extracted Skills</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-gray-200">
              {candidates.map(candidate => (
                <tr key={candidate.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4 font-medium">{candidate.name}</td>
                  <td className="px-6 py-4 text-gray-400">Job #{candidate.job_id}</td>
                  <td className="px-6 py-4 text-sm text-gray-400">
                    <div className="flex flex-wrap gap-1 max-w-sm">
                      {candidate.extracted_skills && JSON.parse(candidate.extracted_skills).slice(0, 4).map((skill, idx) => (
                        <span key={idx} className="bg-white/10 px-2 py-1 rounded text-xs">{skill}</span>
                      ))}
                      {candidate.extracted_skills && JSON.parse(candidate.extracted_skills).length > 4 && (
                        <span className="text-xs text-gray-500 py-1">+{JSON.parse(candidate.extracted_skills).length - 4} more</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => setViewCandidate(candidate)}
                      className="p-2 text-gray-400 hover:text-purple-400 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Eye size={18} />
                    </button>
                    <button 
                      onClick={() => handleDownload(candidate)}
                      className="p-2 text-gray-400 hover:text-blue-400 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Download size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {candidates.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-gray-500">No candidates processed yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Resume Modal */}
      {viewCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-[#1e1f29] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-white/10">
              <h3 className="text-xl font-semibold text-white">{viewCandidate.name}'s Resume</h3>
              <button onClick={() => setViewCandidate(null)} className="text-gray-400 hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
              <pre className="text-sm text-gray-300 whitespace-pre-wrap font-sans">
                {viewCandidate.resume_text || "No text available."}
              </pre>
            </div>
            <div className="p-6 border-t border-white/10 flex justify-end">
              <button 
                onClick={() => handleDownload(viewCandidate)}
                className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <Download size={16} /> Download
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

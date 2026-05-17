import React from 'react';
import { Eye, Download, CheckCircle2, AlertCircle } from 'lucide-react';

export default function CandidateTable({ candidates, onSelectCandidate, onView, onDownload }) {
  
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
    if (score >= 60) return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
    return 'text-red-400 bg-red-400/10 border-red-400/20';
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl overflow-hidden">
      <div className="p-6 border-b border-white/10 flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-100">Top Ranked Candidates</h2>
        <span className="text-sm text-gray-400">Total: {candidates.length}</span>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/5 text-sm text-gray-400">
              <th className="px-6 py-4 font-medium">Candidate Name</th>
              <th className="px-6 py-4 font-medium">Match Score</th>
              <th className="px-6 py-4 font-medium">Top Skills</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {candidates.map((candidate, idx) => (
              <tr 
                key={idx} 
                className="hover:bg-white/5 transition-colors cursor-pointer group"
                onClick={() => onSelectCandidate(candidate)}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-white/10 flex items-center justify-center font-bold text-gray-300">
                      {candidate.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-200">{candidate.name}</p>
                      <p className="text-xs text-gray-500">{candidate.filename}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold border flex w-min items-center space-x-1 ${getScoreColor(candidate.score)}`}>
                    {candidate.score >= 80 ? <CheckCircle2 size={14}/> : <AlertCircle size={14}/>}
                    <span>{candidate.score}%</span>
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-2">
                    {candidate.skills.slice(0, 3).map((skill, sIdx) => (
                      <span key={sIdx} className="px-2 py-1 bg-white/5 border border-white/10 rounded-md text-xs text-gray-300">
                        {skill}
                      </span>
                    ))}
                    {candidate.skills.length > 3 && (
                      <span className="px-2 py-1 text-xs text-gray-500">+{candidate.skills.length - 3}</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={(e) => { e.stopPropagation(); onView(candidate); }}
                    className="p-2 text-gray-400 hover:text-purple-400 transition-colors opacity-0 group-hover:opacity-100"
                    title="View Full Resume"
                  >
                    <Eye size={18} />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onDownload(candidate); }}
                    className="p-2 text-gray-400 hover:text-blue-400 transition-colors opacity-0 group-hover:opacity-100"
                    title="Download Parsed Text"
                  >
                    <Download size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

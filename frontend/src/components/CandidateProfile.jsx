import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { XCircle, CheckCircle2, Award, Briefcase } from 'lucide-react';

export default function CandidateProfile({ candidate }) {
  if (!candidate) return (
    <div className="bg-white/5 border border-white/10 rounded-2xl h-full flex items-center justify-center text-gray-500">
      Select a candidate to view profile
    </div>
  );

  // Mock radar chart data
  const chartData = [
    { subject: 'Python', A: 120, fullMark: 150 },
    { subject: 'ML', A: 98, fullMark: 150 },
    { subject: 'React', A: 86, fullMark: 150 },
    { subject: 'AWS', A: 99, fullMark: 150 },
    { subject: 'SQL', A: 85, fullMark: 150 },
  ];

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 h-full flex flex-col backdrop-blur-xl">
      <div className="flex items-center space-x-4 border-b border-white/10 pb-6">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
          {candidate.name.charAt(0)}
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{candidate.name}</h2>
          <p className="text-sm text-purple-400">Match Score: {candidate.score}%</p>
        </div>
      </div>

      <div className="mt-6 flex-1 overflow-y-auto pr-2 space-y-6">
        {/* Radar Chart */}
        <div className="h-64 w-full bg-white/5 rounded-xl border border-white/5 p-4">
          <h3 className="text-sm font-semibold text-gray-400 mb-2">Skill Distribution</h3>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 12 }} />
              <Radar name="Candidate" dataKey="A" stroke="#a855f7" fill="#a855f7" fillOpacity={0.5} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Found Skills */}
        <div>
          <h3 className="text-sm font-semibold text-emerald-400 mb-3 flex items-center gap-2">
            <CheckCircle2 size={16} /> Matched Skills
          </h3>
          <div className="flex flex-wrap gap-2">
            {candidate.skills.map((skill, idx) => (
              <span key={idx} className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-lg text-sm">
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Missing Skills */}
        <div>
          <h3 className="text-sm font-semibold text-red-400 mb-3 flex items-center gap-2">
            <XCircle size={16} /> Missing Requirements
          </h3>
          <div className="flex flex-wrap gap-2">
            {candidate.missing.map((skill, idx) => (
              <span key={idx} className="px-3 py-1 bg-red-500/10 border border-red-500/20 text-red-300 rounded-lg text-sm">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

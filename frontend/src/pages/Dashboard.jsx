import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import CandidateTable from '../components/CandidateTable';
import CandidateProfile from '../components/CandidateProfile';
import { Search, Filter, Bell, RefreshCw, X, Upload } from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

export default function Dashboard() {
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [activeJobId, setActiveJobId] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // New States for Search and Modal
  const [searchQuery, setSearchQuery] = useState('');
  const [viewCandidate, setViewCandidate] = useState(null);
  const [uploading, setUploading] = useState(false);
  
  const fileInputRef = useRef(null);

  // Fetch Jobs
  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await axios.get(`${API_BASE}/jobs/`);
      setJobs(res.data);
      if (res.data.length > 0) {
        setActiveJobId(res.data[0].id);
        fetchCandidates(res.data[0].id);
      } else {
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const fetchCandidates = async (jobId) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/candidates/job/${jobId}`);
      // Parse JSON strings back to arrays
      const formatted = res.data.map(c => ({
        ...c,
        score: c.similarity_score,
        skills: JSON.parse(c.extracted_skills || '[]'),
        missing: JSON.parse(c.missing_skills || '[]')
      }));
      setCandidates(formatted);
      if (formatted.length > 0) setSelectedCandidate(formatted[0]);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleScanLocal = async () => {
    setLoading(true);
    try {
      // 1. First, tell backend to scan the job_descriptions folder and load any new CSVs/TXTs
      await axios.post(`${API_BASE}/jobs/load_local`);
      
      // 2. Fetch the updated list of jobs from the DB
      const jobsRes = await axios.get(`${API_BASE}/jobs/`);
      setJobs(jobsRes.data);
      
      if (jobsRes.data.length > 0) {
        // 3. Select the first job or keep the active one
        const targetJobId = activeJobId || jobsRes.data[0].id;
        setActiveJobId(targetJobId);
        
        // 4. Tell backend to scan the resumes folder and process candidates against this job
        await axios.post(`${API_BASE}/candidates/load_local?job_id=${targetJobId}`);
        
        // 5. Fetch the newly processed candidates
        await fetchCandidates(targetJobId);
        alert("Successfully scanned local folders and processed the data!");
      } else {
        alert("No job descriptions found. Please place a .csv or .txt file in datasets/job_descriptions/ and try again.");
      }
    } catch (err) {
      console.error("Failed to load local datasets", err);
      alert("Failed to load datasets. Make sure files are correctly placed in the datasets/ folders.");
    }
    setLoading(false);
  };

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

  const handleUploadClick = () => {
    if (!activeJobId) {
      alert("Please select or load a job description first.");
      return;
    }
    fileInputRef.current.click();
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post(`${API_BASE}/candidates/upload?job_id=${activeJobId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      // Prepend the new candidate to the list instantly
      setCandidates(prev => [res.data, ...prev]);
      alert("Resume processed successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to process uploaded resume.");
    }
    setUploading(false);
    event.target.value = null; // reset input
  };

  const filteredCandidates = candidates.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.skills.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      
      {/* Main Content Area */}
      <div className="flex-1 ml-64 p-8">
        
        {/* Top Navigation / Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white">
              {jobs.find(j => j.id === activeJobId)?.title || "No Jobs Found"}
            </h2>
            <p className="text-gray-400 text-sm mt-1">Viewing ranked candidates for Job ID: {activeJobId}</p>
          </div>
          
          <div className="flex items-center gap-4">
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              accept=".pdf,.txt" 
              className="hidden" 
            />
            <button 
              onClick={handleUploadClick}
              disabled={uploading || loading || !activeJobId}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <Upload size={18} /> {uploading ? 'Processing...' : 'Upload Resume'}
            </button>
            <button 
              onClick={handleScanLocal}
              disabled={loading}
              className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-xl transition-colors shadow-[0_0_15px_rgba(168,85,247,0.4)] flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw size={18} className={loading ? "animate-spin" : ""} /> Scan Local Datasets
            </button>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search candidates or skills..." 
                className="pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-purple-500/50 text-white w-64 placeholder-gray-500 transition-colors"
              />
            </div>
            <button className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-400 hover:text-white transition-colors">
              <Filter size={18} />
            </button>
            <button className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-400 hover:text-white transition-colors">
              <Bell size={18} />
            </button>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-140px)]">
          {/* Left Side: Table */}
          <div className="lg:col-span-2 overflow-hidden flex flex-col">
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {loading ? (
                <div className="h-full flex items-center justify-center text-gray-400">Loading intelligence...</div>
              ) : filteredCandidates.length > 0 ? (
                <CandidateTable 
                  candidates={filteredCandidates} 
                  onSelectCandidate={setSelectedCandidate} 
                  onView={setViewCandidate}
                  onDownload={handleDownload}
                />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 bg-white/5 border border-white/10 rounded-2xl">
                  <p>No candidates found for this job.</p>
                  <p className="text-sm">Click "Scan Local Datasets" to process the local folders.</p>
                </div>
              )}
            </div>
          </div>
          
          {/* Right Side: Profile */}
          <div className="lg:col-span-1 h-full">
            <CandidateProfile candidate={selectedCandidate} />
          </div>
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

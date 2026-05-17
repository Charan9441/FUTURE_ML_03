import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { Settings as SettingsIcon, Save } from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

export default function Settings() {
  const [settings, setSettings] = useState({
    strict_matching: false,
    offline_mode: true,
    auto_scan_startup: false
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    axios.get(`${API_BASE}/settings`)
      .then(res => setSettings(res.data))
      .catch(err => console.error(err));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.post(`${API_BASE}/settings`, settings);
      alert("Settings saved successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to save settings");
    }
    setSaving(false);
  };

  const toggleSetting = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64 p-8 flex flex-col items-center justify-center">
        <SettingsIcon size={48} className="text-purple-400 mb-6" />
        <h1 className="text-3xl font-bold text-white mb-4">System Settings</h1>
        <p className="text-gray-400">Configure your local ATS environment.</p>
        
        <div className="mt-8 p-6 bg-white/5 border border-white/10 rounded-2xl w-full max-w-lg space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-white/10">
            <div>
              <p className="text-gray-200 font-medium">Strict Skill Matching</p>
              <p className="text-xs text-gray-500 mt-1">Require exact terminology matches for scoring.</p>
            </div>
            <button 
              onClick={() => toggleSetting('strict_matching')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.strict_matching ? 'bg-purple-500' : 'bg-gray-600'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.strict_matching ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>

          <div className="flex justify-between items-center pb-4 border-b border-white/10">
            <div>
              <p className="text-gray-200 font-medium">Offline Mode</p>
              <p className="text-xs text-gray-500 mt-1">Force all processing to happen locally.</p>
            </div>
            <button 
              onClick={() => toggleSetting('offline_mode')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.offline_mode ? 'bg-purple-500' : 'bg-gray-600'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.offline_mode ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>

          <div className="flex justify-between items-center pb-4 border-b border-white/10">
            <div>
              <p className="text-gray-200 font-medium">Auto-Scan on Startup</p>
              <p className="text-xs text-gray-500 mt-1">Automatically scan local folders when app opens.</p>
            </div>
            <button 
              onClick={() => toggleSetting('auto_scan_startup')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.auto_scan_startup ? 'bg-purple-500' : 'bg-gray-600'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.auto_scan_startup ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>

          <div className="pt-4 flex justify-end">
            <button 
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-xl transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <Save size={18} /> {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

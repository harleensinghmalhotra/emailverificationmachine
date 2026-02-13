import React, { useState, useEffect } from 'react';
import { Save, Server, Key, Info } from 'lucide-react';
import { getConfig, saveConfig } from '../services/api';
import { AppConfig } from '../types';

const Settings: React.FC = () => {
  const [config, setConfig] = useState<AppConfig>({
    apiBaseUrl: '',
    apiKey: '',
    useMockMode: false
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setConfig(getConfig());
  }, []);

  const handleSave = () => {
    saveConfig(config);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Configure your backend connection details.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 space-y-6">
          
          <div className="flex items-start space-x-3 p-4 bg-blue-50 text-blue-800 rounded-lg text-sm border border-blue-100">
             <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
             <div>
               <p className="font-semibold mb-1">Backend Configuration</p>
               <p>
                 This frontend requires a companion backend to function correctly (forwarding requests to Reacher).
                 If you don't have the backend running yet, enable <strong>Demo/Mock Mode</strong> below to test the UI.
               </p>
             </div>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-gray-100 pb-6">
             <div>
                <h3 className="text-base font-medium text-gray-900">Demo / Mock Mode</h3>
                <p className="text-sm text-gray-500">Simulate API responses without a backend server.</p>
             </div>
             <label className="relative inline-flex items-center cursor-pointer">
                <input 
                    type="checkbox" 
                    className="sr-only peer"
                    checked={config.useMockMode}
                    onChange={(e) => setConfig({...config, useMockMode: e.target.checked})}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
             </label>
          </div>

          <div className={config.useMockMode ? 'opacity-50 pointer-events-none' : ''}>
              <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">API Base URL</label>
                    <div className="relative">
                        <Server className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
                        <input
                        type="text"
                        value={config.apiBaseUrl}
                        onChange={(e) => setConfig({ ...config, apiBaseUrl: e.target.value })}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="https://api.yourdomain.com"
                        />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">The endpoint where your Reacher proxy is running.</p>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">API Secret Key (Optional)</label>
                    <div className="relative">
                        <Key className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
                        <input
                        type="password"
                        value={config.apiKey}
                        onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="sk_..."
                        />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Sent in headers as <code>X-API-KEY</code>.</p>
                </div>
              </div>
          </div>

        </div>
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
          <button
            onClick={handleSave}
            className={`flex items-center px-4 py-2 rounded-lg text-white font-medium transition-colors ${
              saved ? 'bg-green-600' : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            <Save className="w-4 h-4 mr-2" />
            {saved ? 'Saved!' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ShieldCheck, AlertOctagon, XOctagon, Activity, Trash2 } from 'lucide-react';
import { calculateStats, clearHistory } from '../services/storage';
import { DashboardStats } from '../types';

interface ChartData {
  name: string;
  value: number;
  color: string;
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chartData, setChartData] = useState<ChartData[]>([]);

  const loadStats = () => {
    const s = calculateStats();
    setStats(s);
    setChartData([
      { name: 'Safe', value: s.safeCount, color: '#22c55e' },
      { name: 'Risky', value: s.riskyCount, color: '#eab308' },
      { name: 'Invalid', value: s.invalidCount, color: '#ef4444' },
    ]);
  };

  useEffect(() => {
    loadStats();
    
    // Listen for updates from other tabs/components
    const handleStorageUpdate = () => loadStats();
    window.addEventListener('storage-update', handleStorageUpdate);
    
    return () => window.removeEventListener('storage-update', handleStorageUpdate);
  }, []);

  const handleClearHistory = () => {
    if(confirm('Are you sure you want to clear your local verification history?')) {
        clearHistory();
    }
  };

  if (!stats) return null;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-end">
        <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-500 mt-1">Overview of your verification activities (Last 500 records).</p>
        </div>
        {stats.totalVerified > 0 && (
            <button 
                onClick={handleClearHistory}
                className="text-sm text-gray-400 hover:text-red-500 flex items-center transition-colors"
            >
                <Trash2 className="w-4 h-4 mr-1" />
                Clear History
            </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 text-sm font-medium">Total Processed</h3>
            <Activity className="w-5 h-5 text-indigo-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.totalVerified.toLocaleString()}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 text-sm font-medium">Safe Emails</h3>
            <ShieldCheck className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.safeCount.toLocaleString()}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 text-sm font-medium">Risky / Catch-all</h3>
            <AlertOctagon className="w-5 h-5 text-yellow-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.riskyCount.toLocaleString()}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 text-sm font-medium">Invalid</h3>
            <XOctagon className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.invalidCount.toLocaleString()}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-96">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Verification Distribution</h3>
        {stats.totalVerified > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={80} />
                <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} 
                    cursor={{fill: 'transparent'}}
                />
                <Bar dataKey="value" barSize={32} radius={[0, 4, 4, 0]}>
                {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
                </Bar>
            </BarChart>
            </ResponsiveContainer>
        ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <Activity className="w-12 h-12 mb-2 opacity-20" />
                <p>No verification data yet.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
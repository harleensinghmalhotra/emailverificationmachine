import React, { useState, useRef } from 'react';
import { UploadCloud, Play, Download, Trash2, FileText, Loader2, CheckCircle2 } from 'lucide-react';
import { parseCSV, downloadCSV } from '../utils/csv';
import { verifyBulkEmails } from '../services/api';
import { VerificationResult } from '../types';
import StatusBadge from '../components/StatusBadge';

const BulkVerify: React.FC = () => {
  const [inputMode, setInputMode] = useState<'paste' | 'upload'>('paste');
  const [rawText, setRawText] = useState('');
  const [emails, setEmails] = useState<string[]>([]);
  const [results, setResults] = useState<VerificationResult[]>([]);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setRawText(e.target.value);
    const parsed = parseCSV(e.target.value);
    setEmails(parsed);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      setRawText(content); // Just to show something in text area if switched
      const parsed = parseCSV(content);
      setEmails(parsed);
      setInputMode('paste'); // Switch to view the list
    };
    reader.readAsText(file);
  };

  const startVerification = async () => {
    if (emails.length === 0) return;
    setProcessing(true);
    setResults([]);
    setProgress(0);

    try {
      const data = await verifyBulkEmails(emails, (completedCount) => {
        setProgress(Math.round((completedCount / emails.length) * 100));
      });
      setResults(data);
    } catch (error) {
      console.error(error);
      alert('Error processing bulk batch');
    } finally {
      setProcessing(false);
    }
  };

  const clearAll = () => {
    setRawText('');
    setEmails([]);
    setResults([]);
    setProgress(0);
  };

  return (
    <div className="space-y-6 h-full flex flex-col animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bulk Verification</h1>
          <p className="text-gray-500">Verify multiple emails via CSV upload or direct input.</p>
        </div>
        <div className="flex space-x-2">
           {results.length > 0 && (
             <button
               onClick={() => downloadCSV(results)}
               className="flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-medium text-sm"
             >
               <Download className="w-4 h-4 mr-2" />
               Export CSV
             </button>
           )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-grow">
        {/* Input Section */}
        <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col">
          <div className="flex space-x-2 mb-4 p-1 bg-gray-100 rounded-lg">
            <button
              onClick={() => setInputMode('paste')}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${
                inputMode === 'paste' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Paste Emails
            </button>
            <button
              onClick={() => setInputMode('upload')}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${
                inputMode === 'upload' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Upload CSV
            </button>
          </div>

          {inputMode === 'paste' ? (
            <textarea
              className="flex-grow w-full p-4 bg-gray-50 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-mono"
              placeholder="Paste emails here (one per line)..."
              value={rawText}
              onChange={handleTextChange}
              disabled={processing}
            />
          ) : (
            <div 
                className="flex-grow flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".csv,.txt"
                onChange={handleFileUpload}
              />
              <UploadCloud className="w-12 h-12 text-gray-400 mb-2" />
              <p className="text-sm text-gray-600 font-medium">Click to upload CSV</p>
              <p className="text-xs text-gray-400 mt-1">Max 500 lines recommended</p>
            </div>
          )}

          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm text-gray-500">
              {emails.length} emails detected
            </span>
            <div className="flex space-x-2">
                <button
                    onClick={clearAll}
                    disabled={processing || emails.length === 0}
                    className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                    title="Clear"
                >
                    <Trash2 className="w-5 h-5" />
                </button>
                <button
                    onClick={startVerification}
                    disabled={processing || emails.length === 0}
                    className="flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm"
                >
                    {processing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                    {processing ? 'Processing...' : 'Start'}
                </button>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col overflow-hidden">
            {processing && (
                <div className="px-6 py-4 border-b border-gray-100">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Progress</span>
                        <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-indigo-600 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                    </div>
                </div>
            )}
            
            <div className="flex-grow overflow-auto custom-scrollbar">
                {results.length === 0 && !processing ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400">
                        <FileText className="w-16 h-16 mb-4 opacity-20" />
                        <p>No results yet. Import emails to begin.</p>
                    </div>
                ) : (
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600 font-medium sticky top-0 z-10">
                            <tr>
                                <th className="px-6 py-3 border-b border-gray-200">Email</th>
                                <th className="px-6 py-3 border-b border-gray-200">Reachable</th>
                                <th className="px-6 py-3 border-b border-gray-200">Attributes</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {results.map((res, idx) => (
                                <tr key={`${res.email}-${idx}`} className="hover:bg-gray-50">
                                    <td className="px-6 py-3 text-gray-900 font-medium">{res.email}</td>
                                    <td className="px-6 py-3">
                                        <StatusBadge status={res.reachable} />
                                    </td>
                                    <td className="px-6 py-3 text-gray-500 text-xs space-x-2">
                                        {res.disposable && <span className="text-red-600 bg-red-50 px-1.5 py-0.5 rounded">Disposable</span>}
                                        {res.role_account && <span className="text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">Role</span>}
                                        {res.catch_all && <span className="text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">Catch-All</span>}
                                        {!res.disposable && !res.role_account && !res.catch_all && <span className="text-gray-300">-</span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
            {results.length > 0 && (
                <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 text-xs text-gray-500 flex justify-between items-center">
                    <span>{results.length} verified</span>
                    <div className="flex space-x-4">
                        <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-green-500 mr-1"></span> {results.filter(r => r.reachable === 'safe').length} Safe</span>
                        <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-yellow-500 mr-1"></span> {results.filter(r => r.reachable === 'risky').length} Risky</span>
                        <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-red-500 mr-1"></span> {results.filter(r => r.reachable === 'invalid').length} Invalid</span>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default BulkVerify;
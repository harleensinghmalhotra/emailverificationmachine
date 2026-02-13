import React, { useState } from 'react';
import { Search, Loader2, Check, X, Shield, Mail, Server } from 'lucide-react';
import { verifySingleEmail } from '../services/api';
import { VerificationResult } from '../types';
import StatusBadge from '../components/StatusBadge';

const SingleVerify: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      // API service handles saving to history automatically now
      const data = await verifySingleEmail(email);
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Single Email Verification</h1>
        <p className="text-gray-500 mt-2">Verify a single email address instantly to check its deliverability.</p>
      </div>

      <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-200">
        <form onSubmit={handleVerify} className="relative flex items-center">
          <Search className="absolute left-4 text-gray-400 w-5 h-5" />
          <input
            type="email"
            placeholder="Enter email address (e.g. name@company.com)"
            className="w-full pl-12 pr-4 py-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-lg placeholder-gray-400"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button
            type="submit"
            disabled={loading || !email}
            className="absolute right-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Verifying...
              </>
            ) : (
              'Verify'
            )}
          </button>
        </form>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 flex items-center">
          <X className="w-5 h-5 mr-2" />
          {error}
        </div>
      )}

      {result && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <h3 className="font-semibold text-gray-900">Verification Result</h3>
            <span className="text-xs text-gray-500 font-mono">
              {new Date(result.verified_at).toLocaleString()}
            </span>
          </div>
          
          <div className="p-6">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center">
                 <div className="bg-indigo-50 p-3 rounded-full mr-4">
                    <Mail className="w-8 h-8 text-indigo-600" />
                 </div>
                 <div>
                    <div className="text-sm text-gray-500 mb-1">Email Address</div>
                    <div className="text-2xl font-bold text-gray-900 break-all">{result.email}</div>
                 </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500 mb-1">Status</div>
                <StatusBadge status={result.reachable} className="text-sm px-3 py-1" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ResultItem 
                label="Disposable Email" 
                value={result.disposable} 
                description="Is this a temporary or burner email address?"
              />
              <ResultItem 
                label="Role Account" 
                value={result.role_account} 
                description="Is this a generic address like admin@ or support@?"
              />
              <ResultItem 
                label="Catch All Domain" 
                value={result.catch_all} 
                description="Does this domain accept emails sent to any user?"
              />
              <ResultItem 
                label="MX Records" 
                value={result.mx_accepts_mail} 
                description="Does the domain have valid mail servers?"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ResultItem: React.FC<{ label: string; value: boolean; description: string }> = ({ label, value, description }) => (
  <div className="flex p-4 rounded-lg border border-gray-100 bg-gray-50/50">
    <div className={`mt-1 mr-3 ${value ? 'text-indigo-600' : 'text-gray-400'}`}>
       {value ? <Shield className="w-5 h-5" /> : <Shield className="w-5 h-5 opacity-50" />}
    </div>
    <div>
      <div className="flex items-center mb-1">
        <span className="font-medium text-gray-900 mr-2">{label}</span>
        {value ? (
           <span className="text-xs font-bold text-white bg-indigo-500 px-1.5 py-0.5 rounded">YES</span>
        ) : (
           <span className="text-xs font-medium text-gray-500 bg-gray-200 px-1.5 py-0.5 rounded">NO</span>
        )}
      </div>
      <p className="text-xs text-gray-500 leading-relaxed">{description}</p>
    </div>
  </div>
);

export default SingleVerify;
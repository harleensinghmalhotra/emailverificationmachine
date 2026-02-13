import { VerificationResult, DashboardStats } from '../types';

const STORAGE_KEY = 'verifier_history';
const MAX_HISTORY = 500;

export const getHistory = (): VerificationResult[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.error('Failed to parse history', e);
    return [];
  }
};

export const saveToHistory = (newResults: VerificationResult | VerificationResult[]) => {
  const current = getHistory();
  const incoming = Array.isArray(newResults) ? newResults : [newResults];
  
  // Add new results to the beginning
  const updated = [...incoming, ...current];
  
  // Trim to max size
  const trimmed = updated.slice(0, MAX_HISTORY);
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  
  // Dispatch event so Dashboard updates immediately if open in another tab/component
  window.dispatchEvent(new Event('storage-update'));
};

export const clearHistory = () => {
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event('storage-update'));
};

export const calculateStats = (): DashboardStats => {
  const history = getHistory();
  const totalVerified = history.length;
  
  let safeCount = 0;
  let invalidCount = 0;
  let riskyCount = 0;
  
  history.forEach(r => {
    if (r.reachable === 'safe') safeCount++;
    else if (r.reachable === 'invalid') invalidCount++;
    else riskyCount++; // risky or unknown
  });

  return {
    totalVerified,
    safeCount,
    invalidCount,
    riskyCount,
    lastBatchDate: history.length > 0 ? history[0].verified_at : null
  };
};
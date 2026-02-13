import { AppConfig, VerificationResult, BulkVerificationResponse } from '../types';
import { saveToHistory } from './storage';

const DEFAULT_CONFIG: AppConfig = {
  apiBaseUrl: 'https://api.10xspeed.in', 
  apiKey: '',
  useMockMode: true, 
};

export const getConfig = (): AppConfig => {
  const stored = localStorage.getItem('verifier_config');
  return stored ? { ...DEFAULT_CONFIG, ...JSON.parse(stored) } : DEFAULT_CONFIG;
};

export const saveConfig = (config: AppConfig) => {
  localStorage.setItem('verifier_config', JSON.stringify(config));
};

// --- MOCK LOGIC ---
const mockVerify = async (email: string): Promise<VerificationResult> => {
  await new Promise(resolve => setTimeout(resolve, 400 + Math.random() * 400)); 
  
  const rand = Math.random();
  let reachable: VerificationResult['reachable'] = 'safe';
  if (rand > 0.7) reachable = 'invalid';
  else if (rand > 0.5) reachable = 'risky';

  return {
    email,
    reachable,
    disposable: Math.random() > 0.9,
    role_account: email.startsWith('admin') || email.startsWith('support'),
    catch_all: Math.random() > 0.8,
    mx_accepts_mail: reachable !== 'invalid',
    verified_at: new Date().toISOString()
  };
};

const mockBulkVerify = async (emails: string[]): Promise<VerificationResult[]> => {
    return Promise.all(emails.map(email => mockVerify(email)));
}

// --- REAL API LOGIC ---

export const verifySingleEmail = async (email: string): Promise<VerificationResult> => {
  const config = getConfig();

  let result: VerificationResult;

  if (config.useMockMode) {
    result = await mockVerify(email);
  } else {
    try {
        const response = await fetch(`${config.apiBaseUrl}/api/verify`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...(config.apiKey ? { 'X-API-KEY': config.apiKey } : {})
        },
        body: JSON.stringify({ email })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.statusText}`);
        }

        result = await response.json();
    } catch (error: any) {
        console.error('Verification failed', error);
        result = {
            email,
            reachable: 'unknown',
            disposable: false,
            role_account: false,
            catch_all: false,
            mx_accepts_mail: false,
            verified_at: new Date().toISOString(),
            error: error.message || 'Network error'
        };
    }
  }

  // Auto-save to local history
  saveToHistory(result);
  return result;
};

export const verifyBulkEmails = async (emails: string[], onProgress?: (completed: number) => void): Promise<VerificationResult[]> => {
    const config = getConfig();
    const BATCH_SIZE = 50; // Requirement 3.2 mentions 50-200. Safe default.
    const allResults: VerificationResult[] = [];
    
    // Mock Mode
    if (config.useMockMode) {
        for (let i = 0; i < emails.length; i += 5) { // Smaller batches for mock to simulate progress
            const batch = emails.slice(i, i + 5);
            const batchRes = await mockBulkVerify(batch);
            allResults.push(...batchRes);
            if (onProgress) onProgress(allResults.length);
        }
        saveToHistory(allResults);
        return allResults;
    }

    // Real API Mode using /api/bulk
    try {
        for (let i = 0; i < emails.length; i += BATCH_SIZE) {
            const batchEmails = emails.slice(i, i + BATCH_SIZE);
            
            const response = await fetch(`${config.apiBaseUrl}/api/bulk`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(config.apiKey ? { 'X-API-KEY': config.apiKey } : {})
                },
                body: JSON.stringify({ emails: batchEmails })
            });

            if (!response.ok) throw new Error(`Bulk API Error: ${response.statusText}`);

            const data: BulkVerificationResponse = await response.json();
            
            // Allow for API returning "results" array or just array
            const batchResults = Array.isArray(data) ? data : (data.results || []);
            
            allResults.push(...batchResults);
            
            if (onProgress) {
                onProgress(allResults.length);
            }
        }
    } catch (e) {
        console.error("Bulk verify failed", e);
        throw e;
    }
    
    saveToHistory(allResults);
    return allResults;
};
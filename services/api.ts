import { AppConfig, VerificationResult } from '../types';
import { saveToHistory } from './storage';

const DEFAULT_CONFIG: AppConfig = {
  // IMPORTANT: This is now your n8n webhook base
  apiBaseUrl: 'https://app.10xspeed.in/webhook',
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
  await new Promise((resolve) => setTimeout(resolve, 400 + Math.random() * 400));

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
    verified_at: new Date().toISOString(),
  };
};

const mockBulkVerify = async (emails: string[]): Promise<VerificationResult[]> => {
  return Promise.all(emails.map((email) => mockVerify(email)));
};

// --- REAL API LOGIC ---

/**
 * This calls your n8n webhook:
 * POST {apiBaseUrl}/verify-email
 * Body: { email: "test@gmail.com" }
 */
export const verifySingleEmail = async (email: string): Promise<VerificationResult> => {
  const config = getConfig();

  let result: VerificationResult;

  // Mock Mode
  if (config.useMockMode) {
    result = await mockVerify(email);
    saveToHistory(result);
    return result;
  }

  // Real Mode
  try {
    const response = await fetch(`${config.apiBaseUrl}/verify-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(config.apiKey ? { 'X-API-KEY': config.apiKey } : {}),
      },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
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
      error: error.message || 'Network error',
    };
  }

  saveToHistory(result);
  return result;
};

/**
 * Bulk verify:
 * For now we do the simplest working approach:
 * - Loop each email
 * - Call the same n8n webhook
 *
 * This avoids needing /api/bulk endpoint.
 */
export const verifyBulkEmails = async (
  emails: string[],
  onProgress?: (completed: number) => void
): Promise<VerificationResult[]> => {
  const config = getConfig();

  const allResults: VerificationResult[] = [];

  // Mock Mode
  if (config.useMockMode) {
    for (let i = 0; i < emails.length; i += 5) {
      const batch = emails.slice(i, i + 5);
      const batchRes = await mockBulkVerify(batch);
      allResults.push(...batchRes);
      if (onProgress) onProgress(allResults.length);
    }
    saveToHistory(allResults);
    return allResults;
  }

  // Real Mode (loop single verify)
  for (let i = 0; i < emails.length; i++) {
    const email = emails[i];

    const res = await verifySingleEmail(email);
    allResults.push(res);

    if (onProgress) {
      onProgress(allResults.length);
    }

    // Small delay to avoid hammering Reacher / n8n
    await new Promise((r) => setTimeout(r, 150));
  }

  saveToHistory(allResults);
  return allResults;
};

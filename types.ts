export interface VerificationResult {
  email: string;
  reachable: 'safe' | 'risky' | 'invalid' | 'unknown';
  disposable: boolean;
  role_account: boolean;
  catch_all: boolean;
  mx_accepts_mail: boolean;
  smtp_can_connect?: boolean;
  verified_at: string;
  error?: string;
}

export interface BulkVerificationResponse {
  results: VerificationResult[];
}

export interface AppConfig {
  apiBaseUrl: string;
  apiKey: string;
  useMockMode: boolean;
}

export interface DashboardStats {
  totalVerified: number;
  safeCount: number;
  invalidCount: number;
  riskyCount: number;
  lastBatchDate: string | null;
}
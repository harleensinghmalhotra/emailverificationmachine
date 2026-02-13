import { VerificationResult } from '../types';

export const parseCSV = (content: string): string[] => {
  // Simple parser: splits by newlines, then commas, takes the first column if multiple exist
  const lines = content.split(/\r?\n/);
  const emails: string[] = [];

  for (const line of lines) {
    if (!line.trim()) continue;
    const parts = line.split(',');
    const potentialEmail = parts[0].trim();
    if (potentialEmail && potentialEmail.includes('@')) {
      emails.push(potentialEmail);
    }
  }
  return emails;
};

export const downloadCSV = (data: VerificationResult[], filename = 'verification-results.csv') => {
  if (!data.length) return;

  const headers = [
    'email',
    'reachable',
    'disposable',
    'role_account',
    'catch_all',
    'mx_accepts_mail',
    'verified_at'
  ];

  const csvContent = [
    headers.join(','),
    ...data.map(row => [
      row.email,
      row.reachable,
      row.disposable,
      row.role_account,
      row.catch_all,
      row.mx_accepts_mail,
      row.verified_at
    ].join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
import React from 'react';
import { VerificationResult } from '../types';
import { CheckCircle, AlertTriangle, XCircle, HelpCircle } from 'lucide-react';

interface Props {
  status: VerificationResult['reachable'];
  className?: string;
}

const StatusBadge: React.FC<Props> = ({ status, className = '' }) => {
  const styles = {
    safe: 'bg-green-100 text-green-800 border-green-200',
    risky: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    invalid: 'bg-red-100 text-red-800 border-red-200',
    unknown: 'bg-gray-100 text-gray-800 border-gray-200',
  };

  const icons = {
    safe: <CheckCircle className="w-3.5 h-3.5 mr-1" />,
    risky: <AlertTriangle className="w-3.5 h-3.5 mr-1" />,
    invalid: <XCircle className="w-3.5 h-3.5 mr-1" />,
    unknown: <HelpCircle className="w-3.5 h-3.5 mr-1" />,
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status]} ${className}`}>
      {icons[status]}
      {status.toUpperCase()}
    </span>
  );
};

export default StatusBadge;
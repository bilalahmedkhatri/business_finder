import React from 'react';
import { RefreshIcon } from './Icons';

interface ErrorAlertProps {
  message: string;
  onRetry?: () => void;
}

const ErrorAlert: React.FC<ErrorAlertProps> = ({ message, onRetry }) => (
  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative flex justify-between items-center" role="alert">
    <div>
      <strong className="font-bold">Error: </strong>
      <span className="block sm:inline">{message}</span>
    </div>
    {onRetry && (
      <button
        onClick={onRetry}
        className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition duration-200 ml-4"
        aria-label="Retry the last action"
      >
        <RefreshIcon className="w-4 h-4" />
        Retry
      </button>
    )}
  </div>
);

export default ErrorAlert;
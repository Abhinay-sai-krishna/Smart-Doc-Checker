
import React, { useState, useEffect } from 'react';
import { SyncIcon } from './icons';

interface ExternalMonitorProps {
  onUpdate: (documentContent: string, documentName: string) => void;
  isAnalyzing: boolean;
}

const MOCK_POLICY_PAGE_V1 = "All project submissions are due by 10 PM on the final day.";
const MOCK_POLICY_PAGE_V2 = "To accommodate student requests, all project submissions are now due by midnight (11:59 PM) on the final day.";
const MOCK_PAGE_NAME = "college-policy-page.txt";

export const ExternalMonitor: React.FC<ExternalMonitorProps> = ({ onUpdate, isAnalyzing }) => {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [updateMessage, setUpdateMessage] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
        setUpdateAvailable(true);
        setUpdateMessage(`An update to '${MOCK_PAGE_NAME}' was detected.`);
    }, 15000); // Simulate an update check after 15 seconds

    return () => clearTimeout(timer);
  }, []);

  const handleApplyUpdate = () => {
    onUpdate(MOCK_POLICY_PAGE_V2, MOCK_PAGE_NAME);
    setUpdateAvailable(false);
    setUpdateMessage(`'${MOCK_PAGE_NAME}' updated. Re-analysis is recommended.`);
  };

  return (
    <div className="p-4 bg-sky-50 dark:bg-sky-900/30 rounded-lg border border-sky-200 dark:border-sky-800">
      <h3 className="text-md font-semibold text-sky-800 dark:text-sky-200 mb-2 text-center">Pathway Live Monitor</h3>
      <div className="flex flex-col items-center justify-center text-center">
        <p className="text-sm text-sky-600 dark:text-sky-400 mb-3">Monitoring external source: '{MOCK_PAGE_NAME}'</p>
        {updateAvailable ? (
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm font-semibold text-amber-600 dark:text-amber-400">{updateMessage}</p>
            <button
              onClick={handleApplyUpdate}
              disabled={isAnalyzing}
              className="px-3 py-1 bg-amber-500 text-white text-xs font-bold rounded-md hover:bg-amber-600 disabled:bg-amber-300 transition-colors"
            >
              Apply Update & Re-analyze
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
             <SyncIcon className="w-4 h-4 animate-spin" />
             <span>{updateMessage || 'No new updates.'}</span>
          </div>
        )}
      </div>
    </div>
  );
};

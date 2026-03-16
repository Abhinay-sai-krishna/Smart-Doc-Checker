
import React from 'react';
import { FileIcon, ReportIcon } from './icons';

interface UsageCounterProps {
  docsAnalyzed: number;
  reportsGenerated: number;
}

export const UsageCounter: React.FC<UsageCounterProps> = ({ docsAnalyzed, reportsGenerated }) => {
  return (
    <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-lg">
      <h3 className="text-md font-semibold text-slate-700 dark:text-slate-200 mb-3 text-center">Flexprice Usage</h3>
      <div className="flex justify-around items-center space-x-4">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 text-slate-600 dark:text-slate-400">
            <FileIcon className="w-5 h-5" />
            <span className="text-sm font-medium">Docs Analyzed</span>
          </div>
          <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{docsAnalyzed}</p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 text-slate-600 dark:text-slate-400">
             <ReportIcon className="w-5 h-5" />
            <span className="text-sm font-medium">Reports Generated</span>
          </div>
          <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{reportsGenerated}</p>
        </div>
      </div>
    </div>
  );
};

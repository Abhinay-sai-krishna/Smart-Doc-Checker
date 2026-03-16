
import React from 'react';
import type { Conflict } from '../types';
import { AlertIcon, CheckCircleIcon } from './icons';

interface ConflictReportProps {
  conflicts: Conflict[] | null;
  isLoading: boolean;
  error: string | null;
  docsAnalyzed: number;
}

const LoadingSkeleton: React.FC = () => (
    <div className="space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded-md w-1/3"></div>
        <div className="space-y-3">
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-md w-full"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-md w-5/6"></div>
        </div>
        <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded-md w-1/4 mt-4"></div>
        <div className="space-y-3">
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-md w-full"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-md w-2/3"></div>
        </div>
    </div>
);


export const ConflictReport: React.FC<ConflictReportProps> = ({ conflicts, isLoading, error, docsAnalyzed }) => {

  const renderContent = () => {
    if (isLoading) {
      return (
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Analyzing Documents...</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6">The AI is meticulously comparing your documents. This may take a moment.</p>
            <LoadingSkeleton />
          </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center text-center p-8 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <AlertIcon className="w-12 h-12 text-red-500 mb-4" />
            <h3 className="text-lg font-semibold text-red-700 dark:text-red-300">Analysis Failed</h3>
            <p className="text-sm text-red-600 dark:text-red-400 mt-2">{error}</p>
        </div>
      );
    }
    
    if (docsAnalyzed > 0 && conflicts?.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center text-center p-8 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <CheckCircleIcon className="w-12 h-12 text-green-500 mb-4" />
                <h3 className="text-lg font-semibold text-green-700 dark:text-green-300">No Conflicts Found</h3>
                <p className="text-sm text-green-600 dark:text-green-400 mt-2">The analysis completed successfully, and your documents appear to be consistent.</p>
            </div>
        )
    }

    if (!conflicts || conflicts.length === 0) {
      return (
        <div className="text-center py-10">
            <h3 className="text-lg font-medium text-slate-600 dark:text-slate-300">Ready for Analysis</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Upload your documents and click "Analyze" to see the results here.</p>
        </div>
      );
    }

    return (
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">Analysis Complete: <span className="text-indigo-500">{conflicts.length}</span> {conflicts.length === 1 ? 'Issue' : 'Issues'} Found</h2>
        <div className="space-y-6">
          {conflicts.map((conflict, index) => (
            <div key={index} className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
              <h3 className="text-lg font-semibold text-indigo-600 dark:text-indigo-400 flex items-start gap-2">
                <span className="text-indigo-500/80">#{index + 1}</span> 
                {conflict.issue}
              </h3>
              
              <div className="mt-4">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Explanation:</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{conflict.explanation}</p>
              </div>

              <div className="mt-4">
                 <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Affected Documents:</p>
                 <div className="space-y-3">
                    {conflict.documentsInvolved.map((doc, docIndex) => (
                        <div key={docIndex} className="p-3 bg-slate-50 dark:bg-slate-700/50 border-l-4 border-slate-300 dark:border-slate-500 rounded-r-md">
                           <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">{doc.documentName}</p>
                           <blockquote className="text-sm text-slate-700 dark:text-slate-300 italic">"{doc.conflictingText}"</blockquote>
                        </div>
                    ))}
                 </div>
              </div>

               <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-md">
                <p className="text-sm font-semibold text-green-800 dark:text-green-300 mb-1">Suggested Resolution:</p>
                <p className="text-sm text-green-700 dark:text-green-400">{conflict.suggestion}</p>
              </div>

            </div>
          ))}
        </div>
      </div>
    );
  };

  return <div className="w-full">{renderContent()}</div>;
};

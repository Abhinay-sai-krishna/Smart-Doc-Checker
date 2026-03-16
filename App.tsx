
import React, { useState, useCallback } from 'react';
import { FileUpload } from './components/FileUpload';
import { ConflictReport } from './components/ConflictReport';
import { UsageCounter } from './components/UsageCounter';
import { ExternalMonitor } from './components/ExternalMonitor';
import { analyzeDocuments, generateReport } from './services/geminiService';
import type { DocumentFile, Conflict, AnalysisResult } from './types';
import { ReportIcon } from './components/icons';

const App: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [conflicts, setConflicts] = useState<Conflict[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [docsAnalyzed, setDocsAnalyzed] = useState(0);
  const [reportsGenerated, setReportsGenerated] = useState(0);
  const [generatedReport, setGeneratedReport] = useState<string | null>(null);

  const handleFilesChange = (files: DocumentFile[]) => {
    setDocuments(files);
    setConflicts(null);
    setError(null);
    setGeneratedReport(null);
  };

  const handleAnalysis = useCallback(async () => {
    if (documents.length < 2) {
      setError("Please upload at least two documents to compare.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setConflicts(null);
    setGeneratedReport(null);

    try {
      const result: AnalysisResult = await analyzeDocuments(documents);
      setConflicts(result.conflicts);
      setDocsAnalyzed(prev => prev + documents.length);
    } catch (e: any) {
      setError(e.message || "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [documents]);

  const handleGenerateReport = async () => {
    if (!conflicts) return;
    setIsLoading(true);
    setError(null);
    try {
        const reportText = await generateReport(conflicts);
        setGeneratedReport(reportText);
        setReportsGenerated(prev => prev + 1);
    } catch (e: any) {
        setError(e.message || "An unknown error occurred during report generation.");
    } finally {
        setIsLoading(false);
    }
  };

  const handleExternalUpdate = (content: string, name: string) => {
    const newDoc: DocumentFile = {
      id: `${name}-${Date.now()}`,
      file: new File([content], name, { type: 'text/plain' }),
      content: content,
    };
    
    // Replace if exists, otherwise add
    const docIndex = documents.findIndex(d => d.file.name === name);
    let updatedDocs;
    if (docIndex > -1) {
        updatedDocs = [...documents];
        updatedDocs[docIndex] = newDoc;
    } else {
        updatedDocs = [...documents, newDoc];
    }

    setDocuments(updatedDocs);

    // Automatically trigger re-analysis
    // Using a timeout to allow state to update before calling handleAnalysis
    setTimeout(() => handleAnalysis(), 100);
  };
  
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-sans">
      <main className="max-w-7xl mx-auto p-4 md:p-8">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 dark:text-slate-100">
            Smart <span className="text-indigo-500">Doc Checker</span>
          </h1>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Upload multiple documents to automatically find contradictions, get suggestions, and generate reports.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Column: Controls */}
          <div className="md:col-span-1 space-y-6">
            <div className="p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
              <h2 className="text-lg font-bold mb-4 border-b pb-2 border-slate-200 dark:border-slate-700">1. Upload Documents</h2>
              <FileUpload onFilesChange={handleFilesChange} maxFiles={3} />
            </div>
            
            <div className="p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
                <h2 className="text-lg font-bold mb-4 border-b pb-2 border-slate-200 dark:border-slate-700">2. Start Analysis</h2>
                <button
                onClick={handleAnalysis}
                disabled={isLoading || documents.length < 2}
                className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300 dark:disabled:bg-indigo-800 dark:disabled:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                {isLoading ? 'Analyzing...' : `Analyze ${documents.length} Documents`}
                </button>
            </div>

            <UsageCounter docsAnalyzed={docsAnalyzed} reportsGenerated={reportsGenerated} />
            <ExternalMonitor onUpdate={handleExternalUpdate} isAnalyzing={isLoading} />
          </div>

          {/* Right Column: Results */}
          <div className="md:col-span-2 p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 min-h-[400px]">
            <h2 className="text-xl font-bold mb-4 border-b pb-3 border-slate-200 dark:border-slate-700">3. Review Findings</h2>
            
            {generatedReport ? (
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-indigo-600 dark:text-indigo-400">Generated Report</h3>
                        <button onClick={() => setGeneratedReport(null)} className="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">&larr; Back to Findings</button>
                    </div>
                    <div className="prose prose-sm dark:prose-invert max-w-full p-4 bg-slate-50 dark:bg-slate-900/50 rounded-md whitespace-pre-wrap">{generatedReport}</div>
                </div>
            ) : (
                <>
                    <ConflictReport conflicts={conflicts} isLoading={isLoading} error={error} docsAnalyzed={docsAnalyzed} />
                    {conflicts && conflicts.length > 0 && !isLoading && (
                        <div className="mt-8 text-center border-t pt-6 border-slate-200 dark:border-slate-700">
                            <button
                                onClick={handleGenerateReport}
                                disabled={isLoading}
                                className="inline-flex items-center gap-2 bg-green-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-700 disabled:bg-green-300 transition-colors"
                            >
                                <ReportIcon className="w-5 h-5"/>
                                Generate Full Report
                            </button>
                        </div>
                    )}
                </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;

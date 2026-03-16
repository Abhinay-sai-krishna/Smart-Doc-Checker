
import React, { useState, useCallback } from 'react';
import type { DocumentFile } from '../types';
import { UploadIcon, FileIcon } from './icons';

interface FileUploadProps {
  onFilesChange: (files: DocumentFile[]) => void;
  maxFiles: number;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFilesChange, maxFiles }) => {
  const [dragIsOver, setDragIsOver] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<DocumentFile[]>([]);

  const handleFileRead = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const newFiles: DocumentFile[] = [];
    const promises: Promise<void>[] = [];

    for (let i = 0; i < Math.min(files.length, maxFiles - uploadedFiles.length); i++) {
      const file = files[i];
      const promise = new Promise<void>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          newFiles.push({
            id: `${file.name}-${file.lastModified}`,
            file,
            content: e.target?.result as string,
          });
          resolve();
        };
        reader.onerror = reject;
        reader.readAsText(file);
      });
      promises.push(promise);
    }

    await Promise.all(promises);
    const updatedFiles = [...uploadedFiles, ...newFiles];
    setUploadedFiles(updatedFiles);
    onFilesChange(updatedFiles);
  }, [maxFiles, onFilesChange, uploadedFiles]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragIsOver(false);
    handleFileRead(e.dataTransfer.files);
  }, [handleFileRead]);

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragIsOver(true);
  };
  
  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragIsOver(false);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileRead(e.target.files);
  };
  
  const removeFile = (id: string) => {
    const updatedFiles = uploadedFiles.filter(f => f.id !== id);
    setUploadedFiles(updatedFiles);
    onFilesChange(updatedFiles);
  };

  return (
    <div className="w-full">
      <label
        htmlFor="file-upload"
        className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer transition-colors
        ${dragIsOver ? 'border-indigo-500 bg-indigo-50 dark:bg-slate-800' : 'border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <UploadIcon className="w-10 h-10 mb-3 text-slate-400" />
          <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">
            <span className="font-semibold">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Upload up to {maxFiles} documents (.txt, .md, etc.)</p>
        </div>
        <input id="file-upload" type="file" className="hidden" multiple onChange={handleFileSelect} accept=".txt,.md,.json,.html,.csv" disabled={uploadedFiles.length >= maxFiles} />
      </label>

      {uploadedFiles.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Uploaded Documents:</h3>
          <ul className="space-y-2">
            {uploadedFiles.map(doc => (
              <li key={doc.id} className="flex items-center justify-between p-2 text-sm rounded-md bg-slate-100 dark:bg-slate-700">
                <div className="flex items-center gap-2 truncate">
                  <FileIcon className="w-5 h-5 text-indigo-500" />
                  <span className="truncate text-slate-700 dark:text-slate-200">{doc.file.name}</span>
                </div>
                <button
                  onClick={() => removeFile(doc.id)}
                  className="p-1 text-slate-400 hover:text-red-500 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

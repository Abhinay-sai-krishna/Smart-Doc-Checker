
export interface DocumentFile {
  id: string;
  file: File;
  content: string;
}

export interface DocumentInvolved {
  documentName: string;
  conflictingText: string;
}

export interface Conflict {
  issue: string;
  documentsInvolved: DocumentInvolved[];
  explanation: string;
  suggestion: string;
}

export interface AnalysisResult {
    conflicts: Conflict[];
}

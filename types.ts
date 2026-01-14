
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: string[];
}

export interface DocumentSource {
  id: string;
  name: string;
  url: string;
  type: 'Drive' | 'NotebookLM' | 'Manual' | 'Web';
}

export enum HSECategory {
  SAFETY = 'Safety Management',
  HEALTH = 'Occupational Health',
  ENVIRONMENT = 'Environmental Protection',
  RISK = 'Risk Assessment',
  COMPLIANCE = 'Legal Compliance'
}

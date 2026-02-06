
export enum TeamType {
  GENERAL = 'General',
  ENTERTAINMENT = 'Entertainment',
  HEALTHCARE = 'Healthcare',
  EDUCATION = 'Education',
  SECURITY = 'Security'
}

export interface AgentLog {
  agent: string;
  action: string;
  status: 'pending' | 'complete' | 'error';
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  team?: TeamType;
  timestamp: Date;
  logs?: AgentLog[];
  sources?: { title: string; uri: string }[];
  requiresConfirmation?: boolean;
}

export interface OrchestratorState {
  messages: Message[];
  activeTeam: TeamType;
  isProcessing: boolean;
}

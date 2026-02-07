export type SessionStatus = 'DRAFT' | 'BLOCKED' | 'HIDDEN';

export interface Session {
  id: number;
  image?: string;
  title: string;
  description: string;
  category: string;
  city: string;
  date: string; // ISO string
  status: SessionStatus;
}


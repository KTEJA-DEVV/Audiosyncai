// Shared types for AudioSync

export interface User {
  id: string;
  email: string;
  username: string;
  role: 'producer' | 'listener';
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Sound {
  id: string;
  producerId: string;
  title: string;
  description?: string;
  audioUrl: string;
  waveform?: number[];
  duration: number;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  id: string;
  producerId: string;
  title: string;
  description?: string;
  sounds: Sound[];
  isLive: boolean;
  currentSoundIndex: number;
  votes: Vote[];
  createdAt: string;
  updatedAt: string;
}

export interface Vote {
  id: string;
  userId: string;
  soundId: string;
  sessionId: string;
  value: number; // -1 to 1 or similar scale
  createdAt: string;
}

export interface AIInsight {
  id: string;
  sessionId: string;
  type: 'suggestion' | 'analysis' | 'transcript';
  content: string;
  timestamp?: number;
  createdAt: string;
}


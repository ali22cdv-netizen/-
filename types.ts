
export type AppLanguage = 'en' | 'ar';

export interface Voice {
  id: string;
  name: string;
  name_ar: string; // Arabic Name
  gender: 'Male' | 'Female';
  style: string;
  style_ar: string; // Arabic Style
  category: 'Marketing' | 'Narration' | 'Explainer';
}

export interface SrtSegment {
  id: number;
  startTime: string;
  endTime: string;
  text: string;
}

export interface HistoryItem {
  id: number;
  text: string;
  audioUrl: string; // Blob URL (MP3 or WAV)
  voice: string;
  date: string;
  label?: string;
  blob?: Blob; // Store the blob for sharing
}

export interface AuthState {
  isAuthenticated: boolean;
  error: string;
}

// Declaration for the external lamejs library loaded via script tag
declare global {
  var lamejs: any;
}

export enum ProcessingState {
  IDLE = 'idle',
  LOADING = 'loading',
  GENERATED = 'generated',
  ERROR = 'error',
}

export interface Scene {
  id: number;
  time: string;
  duration: number; // in seconds
  visuals: string;
  script: string;
  imageUrl?: string;
  imageState: ProcessingState;
  audioUrl?: string;
  audioState: ProcessingState;
}

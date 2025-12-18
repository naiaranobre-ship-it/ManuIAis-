
export interface ImaginaryManual {
  title: string;
  purpose: string;
  steps: string[];
  warnings: string[];
  note: string;
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  DISPLAYING = 'DISPLAYING',
  ERROR = 'ERROR'
}

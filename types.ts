export enum TimeOfDay {
  MORNING = 'Morning',
  NOON = 'Noon',
  AFTERNOON = 'Afternoon',
  EVENING = 'Evening',
  BEDTIME = 'Bedtime',
  OTHER = 'Other'
}

export interface HealthRecord {
  id: string;
  timestamp: string; // ISO String
  date: string; // YYYY-MM-DD for grouping
  timeOfDay: TimeOfDay;
  systolic: number; // mmHg
  diastolic: number; // mmHg
  pulse: number; // bpm
  bloodSugar: number; // mg/dL
  notes: string;
}

export interface ChartDataPoint {
  date: string;
  systolic: number;
  diastolic: number;
  pulse: number;
  bloodSugar: number;
}

export interface UserProfile {
  name: string;
  avatar: string; // URL or base64
  weight?: string;
  dob?: string;
}
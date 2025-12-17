export interface Volunteer {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalHours: number;
  activitiesCount: number;
  createdAt: string;
}

export interface Activity {
  id: string;
  name: string;
  description: string;
  date: string;
  location: string;
  spotsAvailable: number;
  maxSpots: number;
  organizerId?: string;
  hoursLogged?: number;
}

export interface ServiceLog {
  id: string;
  volunteerId: string;
  activityId: string;
  activityName: string;
  hours: number;
  date: string;
  notes?: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
}

export interface SubmitLogPayload {
  activityId: string;
  hours: number;
  notes?: string;
  date: string;
}

export interface UpdateProfilePayload {
  name: string;
  email: string;
  phone: string;
}

import { useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Volunteer, Activity, ServiceLog, SubmitLogPayload, UpdateProfilePayload } from "@/types";

const STORAGE_KEYS = {
  VOLUNTEER: '@volunteer_data',
  ACTIVITIES: '@activities_data',
  SERVICE_LOGS: '@service_logs_data',
  ENROLLED_ACTIVITIES: '@enrolled_activities',
};

const defaultVolunteer: Volunteer = {
  id: '1',
  name: 'Alex Johnson',
  email: 'alex.johnson@email.com',
  phone: '(555) 123-4567',
  totalHours: 28,
  activitiesCount: 5,
  createdAt: '2024-06-15T00:00:00Z',
};

const sampleActivities: Activity[] = [
  {
    id: '1',
    name: 'Community Garden Cleanup',
    description: 'Help maintain and beautify our local community garden. Tasks include weeding, planting, and general cleanup.',
    date: '2024-12-20T09:00:00Z',
    location: 'Central Community Garden, Oak Street',
    spotsAvailable: 8,
    maxSpots: 15,
  },
  {
    id: '2',
    name: 'Food Bank Distribution',
    description: 'Assist with sorting and distributing food packages to families in need at the local food bank.',
    date: '2024-12-22T10:00:00Z',
    location: 'Downtown Food Bank, 123 Main St',
    spotsAvailable: 5,
    maxSpots: 20,
  },
  {
    id: '3',
    name: 'Senior Center Visit',
    description: 'Spend time with elderly residents, help with activities, and provide companionship.',
    date: '2024-12-25T14:00:00Z',
    location: 'Sunrise Senior Center',
    spotsAvailable: 10,
    maxSpots: 12,
  },
  {
    id: '4',
    name: 'Beach Cleanup Drive',
    description: 'Join us for a morning of cleaning up the beach and protecting marine life.',
    date: '2024-12-28T08:00:00Z',
    location: 'Sunny Beach, East Entrance',
    spotsAvailable: 20,
    maxSpots: 30,
  },
  {
    id: '5',
    name: 'Youth Tutoring Program',
    description: 'Provide academic tutoring and mentorship to underprivileged youth in various subjects.',
    date: '2025-01-02T15:00:00Z',
    location: 'Community Learning Center',
    spotsAvailable: 6,
    maxSpots: 10,
  },
  {
    id: '6',
    name: 'Animal Shelter Support',
    description: 'Help care for animals at the local shelter including walking dogs and socializing cats.',
    date: '2025-01-05T11:00:00Z',
    location: 'City Animal Shelter',
    spotsAvailable: 4,
    maxSpots: 8,
  },
];

const sampleServiceLogs: ServiceLog[] = [
  {
    id: '1',
    volunteerId: '1',
    activityId: '1',
    activityName: 'Community Garden Cleanup',
    hours: 4,
    date: '2024-12-01T09:00:00Z',
    status: 'approved',
    createdAt: '2024-12-01T13:00:00Z',
  },
  {
    id: '2',
    volunteerId: '1',
    activityId: '2',
    activityName: 'Food Bank Distribution',
    hours: 3.5,
    date: '2024-12-08T10:00:00Z',
    notes: 'Helped sort donations and pack food boxes',
    status: 'approved',
    createdAt: '2024-12-08T14:00:00Z',
  },
  {
    id: '3',
    volunteerId: '1',
    activityId: '3',
    activityName: 'Senior Center Visit',
    hours: 2.5,
    date: '2024-12-10T14:00:00Z',
    status: 'pending',
    createdAt: '2024-12-10T17:00:00Z',
  },
];

export function useVolunteer() {
  const [volunteer, setVolunteer] = useState<Volunteer>(defaultVolunteer);
  const [activities, setActivities] = useState<Activity[]>(sampleActivities);
  const [serviceLogs, setServiceLogs] = useState<ServiceLog[]>(sampleServiceLogs);
  const [enrolledActivityIds, setEnrolledActivityIds] = useState<string[]>(['1', '2', '3']);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [volunteerData, activitiesData, logsData, enrolledData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.VOLUNTEER),
        AsyncStorage.getItem(STORAGE_KEYS.ACTIVITIES),
        AsyncStorage.getItem(STORAGE_KEYS.SERVICE_LOGS),
        AsyncStorage.getItem(STORAGE_KEYS.ENROLLED_ACTIVITIES),
      ]);

      if (volunteerData) setVolunteer(JSON.parse(volunteerData));
      if (activitiesData) setActivities(JSON.parse(activitiesData));
      if (logsData) setServiceLogs(JSON.parse(logsData));
      if (enrolledData) setEnrolledActivityIds(JSON.parse(enrolledData));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveVolunteer = async (data: Volunteer) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.VOLUNTEER, JSON.stringify(data));
      setVolunteer(data);
    } catch (error) {
      console.error('Error saving volunteer:', error);
    }
  };

  const enrollInActivity = async (activityId: string) => {
    if (enrolledActivityIds.includes(activityId)) return;
    
    const newEnrolled = [...enrolledActivityIds, activityId];
    setEnrolledActivityIds(newEnrolled);
    
    const updatedActivities = activities.map(activity => 
      activity.id === activityId 
        ? { ...activity, spotsAvailable: Math.max(0, activity.spotsAvailable - 1) }
        : activity
    );
    setActivities(updatedActivities);

    const updatedVolunteer = {
      ...volunteer,
      activitiesCount: volunteer.activitiesCount + 1,
    };
    setVolunteer(updatedVolunteer);

    try {
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.ENROLLED_ACTIVITIES, JSON.stringify(newEnrolled)),
        AsyncStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(updatedActivities)),
        AsyncStorage.setItem(STORAGE_KEYS.VOLUNTEER, JSON.stringify(updatedVolunteer)),
      ]);
    } catch (error) {
      console.error('Error enrolling in activity:', error);
    }
  };

  const submitServiceLog = async (payload: SubmitLogPayload): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      const activity = activities.find(a => a.id === payload.activityId);
      const newLog: ServiceLog = {
        id: Date.now().toString(),
        volunteerId: volunteer.id,
        activityId: payload.activityId,
        activityName: activity?.name || 'Unknown Activity',
        hours: payload.hours,
        date: payload.date,
        notes: payload.notes,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      const newLogs = [newLog, ...serviceLogs];
      setServiceLogs(newLogs);
      await AsyncStorage.setItem(STORAGE_KEYS.SERVICE_LOGS, JSON.stringify(newLogs));
      
      return true;
    } catch (error) {
      console.error('Error submitting service log:', error);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateProfile = async (payload: UpdateProfilePayload): Promise<boolean> => {
    setIsUpdating(true);
    try {
      const updatedVolunteer = { ...volunteer, ...payload };
      await saveVolunteer(updatedVolunteer);
      return true;
    } catch (error) {
      console.error('Error updating profile:', error);
      return false;
    } finally {
      setIsUpdating(false);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.VOLUNTEER,
        STORAGE_KEYS.ACTIVITIES,
        STORAGE_KEYS.SERVICE_LOGS,
        STORAGE_KEYS.ENROLLED_ACTIVITIES,
      ]);
      setVolunteer(defaultVolunteer);
      setActivities(sampleActivities);
      setServiceLogs(sampleServiceLogs);
      setEnrolledActivityIds(['1', '2', '3']);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const enrolledActivities = activities.filter(a => enrolledActivityIds.includes(a.id));
  const upcomingActivities = activities.filter(a => new Date(a.date) > new Date());
  const recentActivities = enrolledActivities.map(activity => ({
    ...activity,
    hoursLogged: serviceLogs
      .filter(log => log.activityId === activity.id && log.status === 'approved')
      .reduce((sum, log) => sum + log.hours, 0),
  }));
  const pendingLogs = serviceLogs.filter(log => log.status === 'pending');

  const getHoursForRange = (range: 'weekly' | 'monthly' | 'all') => {
    const now = new Date();
    
    if (range === 'weekly') {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      return days.map((day, i) => ({
        label: day,
        hours: Math.floor(Math.random() * 5),
      }));
    }
    
    if (range === 'monthly') {
      return ['Week 1', 'Week 2', 'Week 3', 'Week 4'].map((week, i) => ({
        label: week,
        hours: Math.floor(Math.random() * 10) + 2,
      }));
    }

    return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((month, i) => ({
      label: month,
      hours: Math.floor(Math.random() * 15) + 3,
    }));
  };

  return {
    volunteer,
    activities,
    serviceLogs,
    enrolledActivityIds,
    enrolledActivities,
    upcomingActivities,
    recentActivities,
    pendingLogs,
    isLoading,
    isSubmitting,
    isUpdating,
    enrollInActivity,
    submitServiceLog,
    updateProfile,
    logout,
    getHoursForRange,
  };
}

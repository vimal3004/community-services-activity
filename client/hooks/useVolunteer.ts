import { useState, useEffect } from "react";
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

const sampleServiceLogs: ServiceLog[] = [];

export function useVolunteer() {
  const [volunteer, setVolunteer] = useState<Volunteer>(defaultVolunteer);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [serviceLogs, setServiceLogs] = useState<ServiceLog[]>(sampleServiceLogs);
  const [enrolledActivityIds, setEnrolledActivityIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // ------------------------------------------------
  //  LOAD DATA
  // ------------------------------------------------
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // ------------------------------------------------
      // FETCH ACTIVITIES FROM BACKEND
      // ------------------------------------------------
      const backendActivities = await fetch("http://127.0.0.1:8000/activities")
        .then(res => res.json())
        .catch(() => []);

      if (backendActivities.length > 0) {
        setActivities(backendActivities);
        await AsyncStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(backendActivities));
      }

      // ------------------------------------------------
      // LOAD LOCAL DATA
      // ------------------------------------------------
      const [volunteerData, logsData, enrolledData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.VOLUNTEER),
        AsyncStorage.getItem(STORAGE_KEYS.SERVICE_LOGS),
        AsyncStorage.getItem(STORAGE_KEYS.ENROLLED_ACTIVITIES),
      ]);

      if (volunteerData) setVolunteer(JSON.parse(volunteerData));
      if (logsData) setServiceLogs(JSON.parse(logsData));
      if (enrolledData) setEnrolledActivityIds(JSON.parse(enrolledData));

    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // ------------------------------------------------
  // SAVE VOLUNTEER
  // ------------------------------------------------
  const saveVolunteer = async (data: Volunteer) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.VOLUNTEER, JSON.stringify(data));
      setVolunteer(data);
    } catch (error) {
      console.error('Error saving volunteer:', error);
    }
  };

  // ------------------------------------------------
  // ENROLL IN ACTIVITY WITH BACKEND
  // ------------------------------------------------
  const enrollInActivity = async (activityId: string) => {

    try {
      await fetch(`http://127.0.0.1:8000/enroll/${activityId}/1`, {
        method: "POST"
      });
    } catch (e) {
      console.log("Backend enrollment failed → using local only");
    }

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

  // ------------------------------------------------
  // SUBMIT SERVICE LOG (LOCAL ONLY FOR NOW)
  // ------------------------------------------------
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

  // ------------------------------------------------
  // UPDATE PROFILE
  // ------------------------------------------------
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

  // ------------------------------------------------
  // LOGOUT
  // ------------------------------------------------
  const logout = async () => {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.VOLUNTEER,
        STORAGE_KEYS.ACTIVITIES,
        STORAGE_KEYS.SERVICE_LOGS,
        STORAGE_KEYS.ENROLLED_ACTIVITIES,
      ]);
      setVolunteer(defaultVolunteer);
      setActivities([]);
      setServiceLogs([]);
      setEnrolledActivityIds([]);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  // ------------------------------------------------
  // COMPUTED VALUES
  // ------------------------------------------------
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
    return [];
  };

  // ------------------------------------------------
  // RETURN DATA
  // ------------------------------------------------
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

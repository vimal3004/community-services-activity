import { useState } from "react";
import { View, StyleSheet, TextInput, Pressable, Alert, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { StatusBadge } from "@/components/StatusBadge";
import { useVolunteer } from "@/hooks/useVolunteer";

export default function LogHoursScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const { enrolledActivities, serviceLogs, submitServiceLog, isSubmitting } = useVolunteer();

  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);
  const [hours, setHours] = useState("");
  const [notes, setNotes] = useState("");
  const [showActivityPicker, setShowActivityPicker] = useState(false);

  const selectedActivityData = enrolledActivities.find(a => a.id === selectedActivity);

  const handleSubmit = async () => {
    if (!selectedActivity) {
      Alert.alert("Error", "Please select an activity");
      return;
    }
    if (!hours || isNaN(parseFloat(hours)) || parseFloat(hours) <= 0) {
      Alert.alert("Error", "Please enter valid hours");
      return;
    }

    const success = await submitServiceLog({
      activityId: selectedActivity,
      hours: parseFloat(hours),
      notes: notes.trim(),
      date: new Date().toISOString(),
    });

    if (success) {
      setSelectedActivity(null);
      setHours("");
      setNotes("");
      Alert.alert("Success", "Service hours submitted for approval!");
    }
  };

  const recentLogs = serviceLogs.slice(0, 5);

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.md,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <Card elevation={1} style={styles.formCard}>
        <ThemedText type="h4" style={styles.formTitle}>Log Your Hours</ThemedText>

        <View style={styles.inputGroup}>
          <ThemedText type="small" secondary style={styles.label}>Activity</ThemedText>
          <Pressable
            style={[styles.picker, { 
              backgroundColor: theme.backgroundSecondary,
              borderColor: showActivityPicker ? Colors.light.primary : 'transparent',
              borderWidth: 1,
            }]}
            onPress={() => setShowActivityPicker(!showActivityPicker)}
          >
            <ThemedText type="body" style={!selectedActivityData ? { color: theme.textMuted } : undefined}>
              {selectedActivityData?.name || "Select an activity"}
            </ThemedText>
            <Feather 
              name={showActivityPicker ? "chevron-up" : "chevron-down"} 
              size={20} 
              color={theme.textSecondary} 
            />
          </Pressable>
          
          {showActivityPicker && (
            <View style={[styles.pickerDropdown, { backgroundColor: theme.backgroundDefault }]}>
              {enrolledActivities.length > 0 ? (
                enrolledActivities.map((activity) => (
                  <Pressable
                    key={activity.id}
                    style={[
                      styles.pickerOption,
                      selectedActivity === activity.id && { backgroundColor: Colors.light.primary + '10' }
                    ]}
                    onPress={() => {
                      setSelectedActivity(activity.id);
                      setShowActivityPicker(false);
                    }}
                  >
                    <ThemedText type="body">{activity.name}</ThemedText>
                    {selectedActivity === activity.id && (
                      <Feather name="check" size={18} color={Colors.light.primary} />
                    )}
                  </Pressable>
                ))
              ) : (
                <View style={styles.pickerEmpty}>
                  <ThemedText type="small" secondary>
                    No enrolled activities. Enroll in an activity first.
                  </ThemedText>
                </View>
              )}
            </View>
          )}
        </View>

        <View style={styles.inputGroup}>
          <ThemedText type="small" secondary style={styles.label}>Hours Worked</ThemedText>
          <TextInput
            style={[styles.input, { 
              backgroundColor: theme.backgroundSecondary,
              color: theme.text,
            }]}
            placeholder="e.g., 2.5"
            placeholderTextColor={theme.textMuted}
            keyboardType="decimal-pad"
            value={hours}
            onChangeText={setHours}
          />
          <ThemedText type="caption" muted style={styles.helperText}>
            Enter hours in decimal format (e.g., 2.5 for 2 hours 30 minutes)
          </ThemedText>
        </View>

        <View style={styles.inputGroup}>
          <ThemedText type="small" secondary style={styles.label}>Notes (Optional)</ThemedText>
          <TextInput
            style={[styles.textArea, { 
              backgroundColor: theme.backgroundSecondary,
              color: theme.text,
            }]}
            placeholder="Describe your contribution..."
            placeholderTextColor={theme.textMuted}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            value={notes}
            onChangeText={setNotes}
          />
        </View>

        <Button 
          onPress={handleSubmit} 
          disabled={isSubmitting || !selectedActivity || !hours}
          style={styles.submitButton}
        >
          {isSubmitting ? "Submitting..." : "Submit Hours"}
        </Button>
      </Card>

      <View style={styles.recentSection}>
        <ThemedText type="h4" style={styles.sectionTitle}>Recent Submissions</ThemedText>
        
        {recentLogs.length > 0 ? (
          recentLogs.map((log) => (
            <Card key={log.id} elevation={1} style={styles.logCard}>
              <View style={styles.logHeader}>
                <ThemedText type="body" style={styles.logActivity}>
                  {log.activityName}
                </ThemedText>
                <StatusBadge status={log.status} />
              </View>
              <View style={styles.logDetails}>
                <View style={styles.logDetail}>
                  <Feather name="clock" size={14} color={theme.textSecondary} />
                  <ThemedText type="small" secondary>{log.hours} hours</ThemedText>
                </View>
                <View style={styles.logDetail}>
                  <Feather name="calendar" size={14} color={theme.textSecondary} />
                  <ThemedText type="small" secondary>
                    {new Date(log.date).toLocaleDateString()}
                  </ThemedText>
                </View>
              </View>
              {log.status === 'rejected' && log.rejectionReason && (
                <View style={[styles.rejectionReason, { backgroundColor: Colors.light.error + '10' }]}>
                  <ThemedText type="caption" style={{ color: Colors.light.error }}>
                    Reason: {log.rejectionReason}
                  </ThemedText>
                </View>
              )}
            </Card>
          ))
        ) : (
          <Card elevation={1} style={styles.emptyCard}>
            <Feather name="file-text" size={40} color={theme.textMuted} />
            <ThemedText type="body" secondary style={styles.emptyText}>
              No submissions yet
            </ThemedText>
          </Card>
        )}
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  formCard: {
    padding: Spacing.lg,
  },
  formTitle: {
    marginBottom: Spacing.lg,
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  label: {
    marginBottom: Spacing.xs,
  },
  picker: {
    height: Spacing.inputHeight,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerDropdown: {
    marginTop: Spacing.xs,
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
  },
  pickerOption: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerEmpty: {
    padding: Spacing.md,
  },
  input: {
    height: Spacing.inputHeight,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    fontSize: 16,
  },
  textArea: {
    minHeight: 100,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
    fontSize: 16,
  },
  helperText: {
    marginTop: Spacing.xs,
  },
  submitButton: {
    marginTop: Spacing.md,
  },
  recentSection: {
    marginTop: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  logCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  logActivity: {
    flex: 1,
    fontWeight: '600',
    marginRight: Spacing.sm,
  },
  logDetails: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  logDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  rejectionReason: {
    marginTop: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: BorderRadius.xs,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyText: {
    marginTop: Spacing.md,
  },
});

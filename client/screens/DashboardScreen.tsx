import { ScrollView, View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";

import { useTheme } from "@/hooks/useTheme";
import { Colors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { ProgressBar } from "@/components/ProgressBar";
import { useVolunteer } from "@/hooks/useVolunteer";

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const { volunteer, activities, upcomingActivities, pendingLogs } = useVolunteer();

  const monthlyGoal = 20;
  const monthlyProgress = Math.min((volunteer.totalHours / monthlyGoal) * 100, 100);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.md,
        gap: Spacing.md,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.welcomeCard, { backgroundColor: isDark ? Colors.dark.primary : Colors.light.primary }]}>
        <ThemedText type="h3" style={styles.welcomeText}>
          Welcome back, {volunteer.name.split(' ')[0]}!
        </ThemedText>
        <ThemedText type="body" style={styles.welcomeSubtext}>
          Keep making a difference in your community
        </ThemedText>
      </View>

      <Card elevation={1} style={styles.hoursCard}>
        <View style={styles.hoursHeader}>
          <View style={styles.hoursCircle}>
            <ThemedText type="h1" style={styles.hoursNumber}>{volunteer.totalHours}</ThemedText>
            <ThemedText type="caption" secondary>Total Hours</ThemedText>
          </View>
        </View>
        <View style={styles.milestoneInfo}>
          <ThemedText type="small" secondary>
            {50 - volunteer.totalHours > 0 
              ? `${50 - volunteer.totalHours} hours to next milestone` 
              : 'Milestone achieved!'}
          </ThemedText>
        </View>
      </Card>

      <View style={styles.statsRow}>
        <Card elevation={1} style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: Colors.light.secondary + '20' }]}>
            <Feather name="calendar" size={20} color={Colors.light.secondary} />
          </View>
          <ThemedText type="h3">{volunteer.activitiesCount}</ThemedText>
          <ThemedText type="caption" secondary>Activities</ThemedText>
        </Card>
        <Card elevation={1} style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: Colors.light.accent + '20' }]}>
            <Feather name="clock" size={20} color={Colors.light.accent} />
          </View>
          <ThemedText type="h3">{pendingLogs.length}</ThemedText>
          <ThemedText type="caption" secondary>Pending</ThemedText>
        </Card>
      </View>

      <Card elevation={1}>
        <ThemedText type="h4" style={styles.sectionTitle}>Monthly Goal</ThemedText>
        <ProgressBar progress={monthlyProgress} />
        <ThemedText type="small" secondary style={styles.progressText}>
          {volunteer.totalHours} / {monthlyGoal} hours this month
        </ThemedText>
      </Card>

      <View style={styles.sectionHeader}>
        <ThemedText type="h4">Upcoming Activities</ThemedText>
        <ThemedText type="link">View All</ThemedText>
      </View>

      {upcomingActivities.length > 0 ? (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.upcomingScroll}
        >
          {upcomingActivities.slice(0, 5).map((activity) => (
            <Card key={activity.id} elevation={1} style={styles.upcomingCard}>
              <ThemedText type="body" style={styles.activityName} numberOfLines={2}>
                {activity.name}
              </ThemedText>
              <View style={styles.activityMeta}>
                <Feather name="calendar" size={12} color={theme.textSecondary} />
                <ThemedText type="caption" secondary style={styles.metaText}>
                  {new Date(activity.date).toLocaleDateString()}
                </ThemedText>
              </View>
              <View style={styles.activityMeta}>
                <Feather name="map-pin" size={12} color={theme.textSecondary} />
                <ThemedText type="caption" secondary style={styles.metaText} numberOfLines={1}>
                  {activity.location}
                </ThemedText>
              </View>
            </Card>
          ))}
        </ScrollView>
      ) : (
        <Card elevation={1} style={styles.emptyCard}>
          <Feather name="calendar" size={40} color={theme.textMuted} />
          <ThemedText type="body" secondary style={styles.emptyText}>
            No upcoming activities
          </ThemedText>
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  welcomeCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  welcomeText: {
    color: '#FFFFFF',
    marginBottom: Spacing.xs,
  },
  welcomeSubtext: {
    color: 'rgba(255,255,255,0.8)',
  },
  hoursCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  hoursHeader: {
    alignItems: 'center',
  },
  hoursCircle: {
    alignItems: 'center',
  },
  hoursNumber: {
    fontSize: 48,
    fontWeight: '700',
  },
  milestoneInfo: {
    marginTop: Spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  progressText: {
    marginTop: Spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  upcomingScroll: {
    gap: Spacing.md,
    paddingRight: Spacing.md,
  },
  upcomingCard: {
    width: 160,
    padding: Spacing.md,
  },
  activityName: {
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  activityMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  metaText: {
    flex: 1,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyText: {
    marginTop: Spacing.md,
  },
});

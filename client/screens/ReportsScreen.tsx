import { useState } from "react";
import { ScrollView, View, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";

import { useTheme } from "@/hooks/useTheme";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { ProgressBar } from "@/components/ProgressBar";
import { useVolunteer } from "@/hooks/useVolunteer";

type TimeRange = 'weekly' | 'monthly' | 'all';

export default function ReportsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const { volunteer, serviceLogs, getHoursForRange } = useVolunteer();

  const [timeRange, setTimeRange] = useState<TimeRange>('monthly');

  const hoursData = getHoursForRange(timeRange);
  
  const milestones = [
    { hours: 10, title: 'Bronze', achieved: volunteer.totalHours >= 10, icon: 'award' },
    { hours: 25, title: 'Silver', achieved: volunteer.totalHours >= 25, icon: 'award' },
    { hours: 50, title: 'Gold', achieved: volunteer.totalHours >= 50, icon: 'award' },
    { hours: 100, title: 'Platinum', achieved: volunteer.totalHours >= 100, icon: 'star' },
    { hours: 200, title: 'Diamond', achieved: volunteer.totalHours >= 200, icon: 'star' },
  ];

  const certificateEligible = volunteer.totalHours >= 50;
  const hoursToNextCertificate = Math.max(0, 50 - volunteer.totalHours);

  const activityBreakdown = [
    { type: 'Community Outreach', hours: 12, color: Colors.light.primary },
    { type: 'Environmental', hours: 8, color: Colors.light.secondary },
    { type: 'Education', hours: 5, color: Colors.light.accent },
    { type: 'Healthcare', hours: 3, color: Colors.light.success },
  ];

  const maxActivityHours = Math.max(...activityBreakdown.map(a => a.hours));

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
      <View style={styles.segmentContainer}>
        {(['weekly', 'monthly', 'all'] as TimeRange[]).map((range) => (
          <Pressable
            key={range}
            style={[
              styles.segment,
              { backgroundColor: timeRange === range ? Colors.light.primary : theme.backgroundDefault }
            ]}
            onPress={() => setTimeRange(range)}
          >
            <ThemedText 
              type="small" 
              style={{ 
                color: timeRange === range ? '#FFFFFF' : theme.text,
                fontWeight: timeRange === range ? '600' : '400',
              }}
            >
              {range === 'all' ? 'All Time' : range.charAt(0).toUpperCase() + range.slice(1)}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      <Card elevation={1} style={styles.chartCard}>
        <ThemedText type="h4" style={styles.sectionTitle}>Hours Overview</ThemedText>
        <View style={styles.chartContainer}>
          {hoursData.map((data, index) => (
            <View key={index} style={styles.barContainer}>
              <View style={styles.barWrapper}>
                <View 
                  style={[
                    styles.bar, 
                    { 
                      height: `${(data.hours / Math.max(...hoursData.map(d => d.hours || 1))) * 100}%`,
                      backgroundColor: Colors.light.primary,
                    }
                  ]} 
                />
              </View>
              <ThemedText type="caption" secondary style={styles.barLabel}>{data.label}</ThemedText>
              <ThemedText type="caption" style={styles.barValue}>{data.hours}h</ThemedText>
            </View>
          ))}
        </View>
      </Card>

      <Card elevation={1}>
        <ThemedText type="h4" style={styles.sectionTitle}>Activity Breakdown</ThemedText>
        {activityBreakdown.map((activity, index) => (
          <View key={index} style={styles.breakdownItem}>
            <View style={styles.breakdownHeader}>
              <ThemedText type="body">{activity.type}</ThemedText>
              <ThemedText type="body" style={{ fontWeight: '600' }}>{activity.hours}h</ThemedText>
            </View>
            <View style={[styles.breakdownBar, { backgroundColor: theme.backgroundSecondary }]}>
              <View 
                style={[
                  styles.breakdownFill, 
                  { 
                    width: `${(activity.hours / maxActivityHours) * 100}%`,
                    backgroundColor: activity.color,
                  }
                ]} 
              />
            </View>
          </View>
        ))}
      </Card>

      <Card elevation={1} style={{
        ...styles.certificateCard,
        backgroundColor: certificateEligible ? Colors.light.success + '10' : theme.backgroundDefault,
      }}>
        <View style={styles.certificateHeader}>
          <View style={[
            styles.certificateIcon,
            { backgroundColor: certificateEligible ? Colors.light.success + '20' : theme.backgroundSecondary }
          ]}>
            <Feather 
              name={certificateEligible ? "award" : "target"} 
              size={24} 
              color={certificateEligible ? Colors.light.success : theme.textSecondary} 
            />
          </View>
          <View style={styles.certificateInfo}>
            <ThemedText type="h4">
              {certificateEligible ? 'Certificate Eligible!' : 'Certificate Progress'}
            </ThemedText>
            <ThemedText type="small" secondary>
              {certificateEligible 
                ? 'You qualify for a volunteer certificate' 
                : `${hoursToNextCertificate} more hours needed`}
            </ThemedText>
          </View>
        </View>
        
        {!certificateEligible && (
          <View style={styles.certificateProgress}>
            <ProgressBar progress={(volunteer.totalHours / 50) * 100} />
            <ThemedText type="caption" secondary style={styles.progressLabel}>
              {volunteer.totalHours} / 50 hours
            </ThemedText>
          </View>
        )}

        {certificateEligible && (
          <Pressable style={[styles.downloadButton, { backgroundColor: Colors.light.success }]}>
            <Feather name="download" size={18} color="#FFFFFF" />
            <ThemedText type="body" style={styles.downloadText}>Download Certificate</ThemedText>
          </Pressable>
        )}
      </Card>

      <Card elevation={1}>
        <ThemedText type="h4" style={styles.sectionTitle}>Milestones</ThemedText>
        {milestones.map((milestone, index) => (
          <View 
            key={index} 
            style={[
              styles.milestoneItem,
              index !== milestones.length - 1 && styles.milestoneItemBorder
            ]}
          >
            <View style={[
              styles.milestoneIcon,
              { backgroundColor: milestone.achieved ? Colors.light.accent + '20' : theme.backgroundSecondary }
            ]}>
              <Feather 
                name={milestone.icon as any} 
                size={18} 
                color={milestone.achieved ? Colors.light.accent : theme.textMuted} 
              />
            </View>
            <View style={styles.milestoneInfo}>
              <ThemedText 
                type="body" 
                style={[
                  styles.milestoneName,
                  !milestone.achieved && { color: theme.textMuted }
                ]}
              >
                {milestone.title}
              </ThemedText>
              <ThemedText type="caption" secondary>
                {milestone.hours} hours
              </ThemedText>
            </View>
            {milestone.achieved && (
              <Feather name="check-circle" size={20} color={Colors.light.success} />
            )}
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  segmentContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  segment: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
  },
  chartCard: {
    padding: Spacing.lg,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 150,
    paddingTop: Spacing.md,
  },
  barContainer: {
    alignItems: 'center',
    flex: 1,
  },
  barWrapper: {
    height: 100,
    width: 24,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: BorderRadius.xs,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  bar: {
    width: '100%',
    borderRadius: BorderRadius.xs,
    minHeight: 4,
  },
  barLabel: {
    marginTop: Spacing.xs,
  },
  barValue: {
    fontWeight: '600',
  },
  breakdownItem: {
    marginBottom: Spacing.md,
  },
  breakdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  breakdownBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  breakdownFill: {
    height: '100%',
    borderRadius: 4,
  },
  certificateCard: {
    padding: Spacing.lg,
  },
  certificateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  certificateIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  certificateInfo: {
    flex: 1,
  },
  certificateProgress: {
    marginTop: Spacing.md,
  },
  progressLabel: {
    marginTop: Spacing.xs,
    textAlign: 'right',
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  downloadText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  milestoneItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  milestoneItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  milestoneIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneInfo: {
    flex: 1,
  },
  milestoneName: {
    fontWeight: '500',
  },
});

import { useState } from "react";
import { FlatList, View, StyleSheet, TextInput, Pressable, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

import { useTheme } from "@/hooks/useTheme";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/Button";
import { useVolunteer } from "@/hooks/useVolunteer";
import type { Activity } from "@/types";

export default function ActivitiesScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<any>();
  const { activities, enrollInActivity, enrolledActivityIds, isLoading } = useVolunteer();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [enrollingId, setEnrollingId] = useState<string | null>(null);

  const filteredActivities = activities.filter(activity =>
    activity.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    activity.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleEnroll = async (activityId: string) => {
    setEnrollingId(activityId);
    await enrollInActivity(activityId);
    setEnrollingId(null);
  };

  const getActivityStatus = (activity: Activity) => {
    if (enrolledActivityIds.includes(activity.id)) {
      return 'enrolled';
    }
    if (activity.spotsAvailable === 0) {
      return 'full';
    }
    return 'open';
  };

  const renderActivity = ({ item }: { item: Activity }) => {
    const status = getActivityStatus(item);
    const isEnrolled = status === 'enrolled';
    const isFull = status === 'full';

    return (
      <Card elevation={1} style={styles.activityCard}>
        <View style={styles.cardHeader}>
          <ThemedText type="h4" style={styles.activityName} numberOfLines={2}>
            {item.name}
          </ThemedText>
          <StatusBadge status={status} />
        </View>

        <View style={styles.metaRow}>
          <Feather name="calendar" size={14} color={theme.textSecondary} />
          <ThemedText type="small" secondary>
            {new Date(item.date).toLocaleDateString('en-US', { 
              weekday: 'short', 
              month: 'short', 
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit'
            })}
          </ThemedText>
        </View>

        <View style={styles.metaRow}>
          <Feather name="map-pin" size={14} color={theme.textSecondary} />
          <ThemedText type="small" secondary numberOfLines={1}>
            {item.location}
          </ThemedText>
        </View>

        <ThemedText type="small" secondary style={styles.description} numberOfLines={2}>
          {item.description}
        </ThemedText>

        <View style={styles.cardFooter}>
          <ThemedText type="caption" muted>
            {item.spotsAvailable} spots available
          </ThemedText>
          {!isEnrolled && !isFull ? (
            <Pressable
              style={[styles.enrollButton, { backgroundColor: Colors.light.primary }]}
              onPress={() => handleEnroll(item.id)}
              disabled={enrollingId === item.id}
            >
              {enrollingId === item.id ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <ThemedText type="small" style={styles.enrollText}>Enroll</ThemedText>
              )}
            </Pressable>
          ) : isEnrolled ? (
            <View style={[styles.enrolledBadge, { backgroundColor: Colors.light.success + '20' }]}>
              <Feather name="check" size={14} color={Colors.light.success} />
              <ThemedText type="small" style={{ color: Colors.light.success }}>Enrolled</ThemedText>
            </View>
          ) : null}
        </View>
      </Card>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.backgroundRoot }}>
      <View style={[styles.searchContainer, { 
        paddingTop: headerHeight + Spacing.md,
        backgroundColor: theme.backgroundRoot
      }]}>
        <View style={[styles.searchBar, { backgroundColor: theme.backgroundDefault }]}>
          <Feather name="search" size={18} color={theme.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search activities..."
            placeholderTextColor={theme.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery("")}>
              <Feather name="x" size={18} color={theme.textSecondary} />
            </Pressable>
          )}
        </View>
      </View>

      <FlatList
        data={filteredActivities}
        keyExtractor={(item) => item.id}
        renderItem={renderActivity}
        contentContainerStyle={{
          paddingTop: Spacing.md,
          paddingBottom: tabBarHeight + Spacing.xl,
          paddingHorizontal: Spacing.md,
          gap: Spacing.md,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="calendar" size={48} color={theme.textMuted} />
            <ThemedText type="body" secondary style={styles.emptyText}>
              {searchQuery ? "No activities match your search" : "No activities available"}
            </ThemedText>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    height: 44,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  activityCard: {
    padding: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  activityName: {
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  description: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  enrollButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    minWidth: 80,
    alignItems: 'center',
  },
  enrollText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  enrolledBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyText: {
    marginTop: Spacing.md,
    textAlign: 'center',
  },
});

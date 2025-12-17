import { useState } from "react";
import { View, StyleSheet, Pressable, Image, Alert, TextInput, Modal } from "react-native";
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
import { useVolunteer } from "@/hooks/useVolunteer";

const badges = [
  { id: 'bronze', title: 'Bronze', hours: 10, color: '#CD7F32' },
  { id: 'silver', title: 'Silver', hours: 25, color: '#C0C0C0' },
  { id: 'gold', title: 'Gold', hours: 50, color: '#FFD700' },
  { id: 'platinum', title: 'Platinum', hours: 100, color: '#E5E4E2' },
  { id: 'diamond', title: 'Diamond', hours: 200, color: '#B9F2FF' },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const { volunteer, recentActivities, updateProfile, logout, isUpdating } = useVolunteer();

  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState(volunteer.name);
  const [editEmail, setEditEmail] = useState(volunteer.email);
  const [editPhone, setEditPhone] = useState(volunteer.phone);

  const earnedBadges = badges.filter(badge => volunteer.totalHours >= badge.hours);

  const handleSaveProfile = async () => {
    const success = await updateProfile({
      name: editName,
      email: editEmail,
      phone: editPhone,
    });
    if (success) {
      setShowEditModal(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Log Out", style: "destructive", onPress: logout },
      ]
    );
  };

  const memberSince = new Date(volunteer.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <>
      <KeyboardAwareScrollViewCompat
        style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
          paddingHorizontal: Spacing.md,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
      >
        <View style={styles.profileHeader}>
          <View style={[styles.avatar, { backgroundColor: Colors.light.primary }]}>
            <ThemedText type="h1" style={styles.avatarText}>
              {volunteer.name.split(' ').map(n => n[0]).join('').toUpperCase()}
            </ThemedText>
          </View>
          <ThemedText type="h2" style={styles.name}>{volunteer.name}</ThemedText>
          <ThemedText type="body" secondary>{volunteer.email}</ThemedText>
          <ThemedText type="small" muted>{volunteer.phone}</ThemedText>
        </View>

        {earnedBadges.length > 0 && (
          <View style={styles.section}>
            <ThemedText type="h4" style={styles.sectionTitle}>Achievements</ThemedText>
            <View style={styles.badgeContainer}>
              {earnedBadges.map((badge) => (
                <Pressable key={badge.id} style={styles.badgeItem}>
                  <View style={[styles.badge, { backgroundColor: badge.color + '30' }]}>
                    <Feather name="award" size={24} color={badge.color} />
                  </View>
                  <ThemedText type="caption" secondary>{badge.title}</ThemedText>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        <Card elevation={1} style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <ThemedText type="h2">{volunteer.totalHours}</ThemedText>
              <ThemedText type="caption" secondary>Total Hours</ThemedText>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <ThemedText type="h2">{volunteer.activitiesCount}</ThemedText>
              <ThemedText type="caption" secondary>Activities</ThemedText>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <ThemedText type="small" style={styles.memberSince}>{memberSince}</ThemedText>
              <ThemedText type="caption" secondary>Member Since</ThemedText>
            </View>
          </View>
        </Card>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText type="h4">Recent Activities</ThemedText>
            <ThemedText type="link">View All</ThemedText>
          </View>
          
          {recentActivities.length > 0 ? (
            recentActivities.slice(0, 3).map((activity) => (
              <Card key={activity.id} elevation={1} style={styles.activityCard}>
                <View style={styles.activityInfo}>
                  <ThemedText type="body" style={styles.activityName}>{activity.name}</ThemedText>
                  <ThemedText type="caption" secondary>
                    {new Date(activity.date).toLocaleDateString()}
                  </ThemedText>
                </View>
                <View style={styles.activityHours}>
                  <ThemedText type="h4">{activity.hoursLogged || 0}</ThemedText>
                  <ThemedText type="caption" secondary>hours</ThemedText>
                </View>
              </Card>
            ))
          ) : (
            <Card elevation={1} style={styles.emptyCard}>
              <Feather name="activity" size={40} color={theme.textMuted} />
              <ThemedText type="body" secondary style={styles.emptyText}>
                No activities yet
              </ThemedText>
            </Card>
          )}
        </View>

        <View style={styles.section}>
          <Pressable 
            style={[styles.settingsButton, { backgroundColor: theme.backgroundDefault }]}
            onPress={() => setShowEditModal(true)}
          >
            <Feather name="edit-2" size={20} color={theme.text} />
            <ThemedText type="body" style={styles.settingsText}>Edit Profile</ThemedText>
            <Feather name="chevron-right" size={20} color={theme.textSecondary} />
          </Pressable>

          <Pressable 
            style={[styles.settingsButton, { backgroundColor: theme.backgroundDefault }]}
            onPress={handleLogout}
          >
            <Feather name="log-out" size={20} color={Colors.light.error} />
            <ThemedText type="body" style={[styles.settingsText, { color: Colors.light.error }]}>
              Log Out
            </ThemedText>
            <Feather name="chevron-right" size={20} color={theme.textSecondary} />
          </Pressable>
        </View>
      </KeyboardAwareScrollViewCompat>

      <Modal
        visible={showEditModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: theme.backgroundRoot }]}>
          <View style={styles.modalHeader}>
            <Pressable onPress={() => setShowEditModal(false)}>
              <ThemedText type="body">Cancel</ThemedText>
            </Pressable>
            <ThemedText type="h4">Edit Profile</ThemedText>
            <Pressable onPress={handleSaveProfile} disabled={isUpdating}>
              <ThemedText type="body" style={{ color: Colors.light.primary, fontWeight: '600' }}>
                {isUpdating ? "Saving..." : "Save"}
              </ThemedText>
            </Pressable>
          </View>

          <View style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <ThemedText type="small" secondary style={styles.label}>Name</ThemedText>
              <TextInput
                style={[styles.input, { backgroundColor: theme.backgroundDefault, color: theme.text }]}
                value={editName}
                onChangeText={setEditName}
                placeholder="Your name"
                placeholderTextColor={theme.textMuted}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText type="small" secondary style={styles.label}>Email</ThemedText>
              <TextInput
                style={[styles.input, { backgroundColor: theme.backgroundDefault, color: theme.text }]}
                value={editEmail}
                onChangeText={setEditEmail}
                placeholder="your@email.com"
                placeholderTextColor={theme.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText type="small" secondary style={styles.label}>Phone</ThemedText>
              <TextInput
                style={[styles.input, { backgroundColor: theme.backgroundDefault, color: theme.text }]}
                value={editPhone}
                onChangeText={setEditPhone}
                placeholder="(555) 123-4567"
                placeholderTextColor={theme.textMuted}
                keyboardType="phone-pad"
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  profileHeader: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 28,
  },
  name: {
    marginBottom: Spacing.xs,
  },
  section: {
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  badgeItem: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  badge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCard: {
    marginTop: Spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  memberSince: {
    fontWeight: '600',
    textAlign: 'center',
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  activityInfo: {
    flex: 1,
  },
  activityName: {
    fontWeight: '500',
    marginBottom: Spacing.xs,
  },
  activityHours: {
    alignItems: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyText: {
    marginTop: Spacing.md,
  },
  settingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
  },
  settingsText: {
    flex: 1,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  modalContent: {
    padding: Spacing.md,
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  label: {
    marginBottom: Spacing.xs,
  },
  input: {
    height: Spacing.inputHeight,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    fontSize: 16,
  },
});

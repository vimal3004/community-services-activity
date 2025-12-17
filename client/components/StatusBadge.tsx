import React from "react";
import { View, StyleSheet } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";

type BadgeStatus = 'pending' | 'approved' | 'rejected' | 'open' | 'full' | 'enrolled';

interface StatusBadgeProps {
  status: BadgeStatus;
}

const statusConfig: Record<BadgeStatus, { label: string; color: string; backgroundColor: string }> = {
  pending: {
    label: 'Pending',
    color: Colors.light.accent,
    backgroundColor: Colors.light.accent + '20',
  },
  approved: {
    label: 'Approved',
    color: Colors.light.success,
    backgroundColor: Colors.light.success + '20',
  },
  rejected: {
    label: 'Rejected',
    color: Colors.light.error,
    backgroundColor: Colors.light.error + '20',
  },
  open: {
    label: 'Open',
    color: Colors.light.primary,
    backgroundColor: Colors.light.primary + '20',
  },
  full: {
    label: 'Full',
    color: Colors.light.textMuted,
    backgroundColor: Colors.light.backgroundSecondary,
  },
  enrolled: {
    label: 'Enrolled',
    color: Colors.light.success,
    backgroundColor: Colors.light.success + '20',
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.pending;

  return (
    <View style={[styles.badge, { backgroundColor: config.backgroundColor }]}>
      <ThemedText
        type="caption"
        style={[styles.text, { color: config.color }]}
      >
        {config.label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  text: {
    fontWeight: '600',
  },
});

import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { radius, spacing } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";
import { Streak } from "../types";
import { formatDateLabel, formatDayLabel } from "../utils/date";
import { computeStats } from "../utils/streaks";

interface StatsScreenProps {
  streaks: Streak[];
  todayKey: string;
}

const percent = (value: number): string => `${Math.round(value * 100)}%`;

export const StatsScreen = ({ streaks, todayKey }: StatsScreenProps): React.ReactElement => {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const stats = useMemo(() => computeStats(streaks, todayKey), [streaks, todayKey]);
  const maxWeekly = Math.max(1, ...stats.weeklyActivity.map((point) => point.count));
  const maxMonthly = Math.max(1, ...stats.monthlyActivity.map((point) => point.count));

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Stats</Text>
      <Text style={styles.subtitle}>Historique, progression et records.</Text>

      <View style={styles.grid}>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{stats.activeCount}</Text>
          <Text style={styles.metricLabel}>Streaks actifs</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{stats.longestBest}</Text>
          <Text style={styles.metricLabel}>Meilleur record</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{stats.checkInsLast30}</Text>
          <Text style={styles.metricLabel}>Check-ins (30j)</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{percent(stats.completionRate30)}</Text>
          <Text style={styles.metricLabel}>Taux completion (30j)</Text>
        </View>
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.cardTitle}>Activite 7 derniers jours</Text>
        <View style={styles.chartRow}>
          {stats.weeklyActivity.map((point) => {
            const heightPercent = (point.count / maxWeekly) * 100;
            return (
              <View style={styles.chartColumn} key={`weekly-${point.dateKey}`}>
                <View style={styles.chartColumnBody}>
                  <View style={[styles.chartBar, { height: `${Math.max(6, heightPercent)}%` }]} />
                </View>
                <Text style={styles.chartCount}>{point.count}</Text>
                <Text style={styles.chartLabel}>{formatDateLabel(point.dateKey)}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Monthly chart — 30 days */}
      <View style={styles.chartCard}>
        <Text style={styles.cardTitle}>Activité 30 derniers jours</Text>
        <View style={styles.monthlyChartRow}>
          {stats.monthlyActivity.map((point) => {
            const heightPercent = (point.count / maxMonthly) * 100;
            return (
              <View style={styles.monthlyColumn} key={`monthly-${point.dateKey}`}>
                <View style={styles.monthlyColumnBody}>
                  <View
                    style={[
                      styles.monthlyBar,
                      { height: `${Math.max(4, heightPercent)}%` },
                      point.count === 0 && styles.monthlyBarEmpty
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>
        <View style={styles.monthlyLegend}>
          <Text style={styles.chartLabel}>
            {formatDayLabel(stats.monthlyActivity[0]?.dateKey ?? "")} →{" "}
            {formatDateLabel(stats.monthlyActivity[stats.monthlyActivity.length - 1]?.dateKey ?? "")}
          </Text>
          <Text style={styles.chartLabel}>
            {stats.checkInsLast30} check-ins · {Math.round(stats.completionRate30 * 100)}% complétion
          </Text>
        </View>
      </View>

      <View style={styles.recordsCard}>
        <Text style={styles.cardTitle}>Top records</Text>
        {stats.topRecords.length === 0 ? (
          <Text style={styles.empty}>Aucun record pour le moment.</Text>
        ) : (
          stats.topRecords.map((streak, index) => (
            <View key={`record-${streak.id}`} style={styles.recordRow}>
              <Text style={styles.recordRank}>#{index + 1}</Text>
              <Text style={styles.recordName}>
                {streak.icon} {streak.name}
              </Text>
              <Text style={styles.recordValue}>{streak.bestStreak}j</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
};

const makeStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background
    },
    content: {
      padding: spacing.md,
      paddingBottom: spacing.xl
    },
    title: {
      color: colors.textPrimary,
      fontSize: 28,
      fontWeight: "900"
    },
    subtitle: {
      color: colors.textSecondary,
      marginTop: 3,
      marginBottom: spacing.md
    },
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm
    },
    metricCard: {
      width: "48%",
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      backgroundColor: colors.card,
      padding: spacing.md
    },
    metricValue: {
      color: colors.primary,
      fontSize: 24,
      fontWeight: "900"
    },
    metricLabel: {
      color: colors.textSecondary,
      marginTop: spacing.xs
    },
    chartCard: {
      marginTop: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      backgroundColor: colors.card,
      padding: spacing.md
    },
    cardTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "800",
      marginBottom: spacing.sm
    },
    chartRow: {
      flexDirection: "row",
      justifyContent: "space-between"
    },
    chartColumn: {
      width: "13%",
      alignItems: "center"
    },
    chartColumnBody: {
      width: "100%",
      height: 120,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: "flex-end",
      backgroundColor: "#F3F4F6"
    },
    chartBar: {
      width: "100%",
      backgroundColor: colors.primary,
      borderRadius: radius.sm
    },
    chartCount: {
      color: colors.textPrimary,
      fontSize: 12,
      marginTop: spacing.xs,
      fontWeight: "700"
    },
    chartLabel: {
      color: colors.textSecondary,
      fontSize: 11,
      marginTop: 2
    },
    monthlyChartRow: {
      flexDirection: "row",
      alignItems: "flex-end",
      height: 80,
      gap: 2
    },
    monthlyColumn: {
      flex: 1,
      height: "100%"
    },
    monthlyColumnBody: {
      flex: 1,
      justifyContent: "flex-end"
    },
    monthlyBar: {
      width: "100%",
      backgroundColor: colors.primary,
      borderRadius: 2,
      opacity: 0.85
    },
    monthlyBarEmpty: {
      backgroundColor: colors.border,
      opacity: 1
    },
    monthlyLegend: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: spacing.sm
    },
    recordsCard: {
      marginTop: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      backgroundColor: colors.card,
      padding: spacing.md
    },
    empty: {
      color: colors.textSecondary
    },
    recordRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
      paddingVertical: spacing.xs
    },
    recordRank: {
      width: 30,
      color: colors.textSecondary,
      fontWeight: "700"
    },
    recordName: {
      flex: 1,
      color: colors.textPrimary,
      fontWeight: "700"
    },
    recordValue: {
      color: colors.primary,
      fontWeight: "800"
    }
  });

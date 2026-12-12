// src/components/CategoryDonut.js
// A donut chart of spending by category, with a legend underneath.

import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { fontSize, spacing } from "../constants/theme";
import { useTheme } from "../context/ThemeContext";
import { formatCompact, formatCurrency } from "../utils/formatters";

const SIZE = 170;
const STROKE = 28;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const CENTER = SIZE / 2;

export default function CategoryDonut({ data = [] }) {
  const { colors } = useTheme();
  const total = data.reduce((sum, item) => sum + (item.amount || 0), 0);

  if (total === 0) {
    return (
      <Text style={[styles.empty, { color: colors.textMuted }]}>
        No expenses this month yet.
      </Text>
    );
  }

  let offset = 0;

  return (
    <View>
      <View style={styles.donutWrap}>
        <Svg
          width={SIZE}
          height={SIZE}
          style={{ transform: [{ rotate: "-90deg" }] }}
        >
          <Circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            stroke={colors.border}
            strokeWidth={STROKE}
            fill="none"
          />
          {data.map((item) => {
            const length = ((item.amount || 0) / total) * CIRCUMFERENCE;
            const slice = (
              <Circle
                key={item.name}
                cx={CENTER}
                cy={CENTER}
                r={RADIUS}
                stroke={item.color}
                strokeWidth={STROKE}
                fill="none"
                strokeDasharray={`${length} ${CIRCUMFERENCE - length}`}
                strokeDashoffset={-offset}
              />
            );
            offset += length;
            return slice;
          })}
        </Svg>

        <View style={styles.donutCenter}>
          <Text style={[styles.centerLabel, { color: colors.textMuted }]}>
            Total spent
          </Text>
          <Text style={[styles.centerValue, { color: colors.text }]}>
            LKR {formatCompact(total)}
          </Text>
        </View>
      </View>

      {data.map((item) => {
        const pct =
          typeof item.percent === "number"
            ? item.percent
            : ((item.amount || 0) / total) * 100;
        return (
          <View key={item.name} style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: item.color }]} />
            <Text style={[styles.legendName, { color: colors.text }]}>
              {item.name}
            </Text>
            <Text style={[styles.legendPercent, { color: colors.textMuted }]}>
              {Math.round(pct)}%
            </Text>
            <Text style={[styles.legendAmount, { color: colors.text }]}>
              {formatCurrency(item.amount)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    textAlign: "center",
    paddingVertical: spacing.xl,
  },
  donutWrap: {
    alignSelf: "center",
    width: SIZE,
    height: SIZE,
    marginBottom: spacing.lg,
  },
  donutCenter: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  centerLabel: { fontSize: fontSize.small },
  centerValue: {
    fontSize: fontSize.subtitle,
    fontWeight: "700",
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.xs,
  },
  dot: { width: 12, height: 12, borderRadius: 6, marginRight: spacing.sm },
  legendName: { flex: 1, fontSize: fontSize.body },
  legendPercent: {
    width: 44,
    textAlign: "right",
    fontSize: fontSize.body,
  },
  legendAmount: {
    width: 120,
    textAlign: "right",
    fontSize: fontSize.body,
    fontWeight: "600",
  },
});

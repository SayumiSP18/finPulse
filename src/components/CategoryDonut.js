// src/components/CategoryDonut.js
// A donut chart of spending by category, with a legend underneath.
// data = [{ name, amount, percent, color }, ...]
//
// How the donut works: each slice is a Circle with a dashed outline.
// The dash length = the slice's share of the circle's length (circumference).

import { StyleSheet, Text, View } from "react-native";
// import Svg, { Circle, G } from "react-native-svg";
import Svg, { Circle } from "react-native-svg";
import { colors, fontSize, spacing } from "../constants/theme";
import { formatCompact, formatCurrency } from "../utils/formatters";

const SIZE = 170;
const STROKE = 28;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const CENTER = SIZE / 2;

export default function CategoryDonut({ data }) {
  const total = data.reduce((sum, item) => sum + item.amount, 0);

  if (total === 0) {
    return <Text style={styles.empty}>No expenses this month yet.</Text>;
  }

  let offset = 0; // where the next slice starts

  return (
    <View>
      <View style={styles.donutWrap}>
        <Svg
          width={SIZE}
          height={SIZE}
          style={{ transform: [{ rotate: "-90deg" }] }}
        >
          {/* Grey background ring */}
          <Circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            stroke={colors.border}
            strokeWidth={STROKE}
            fill="none"
          />
          {data.map((item) => {
            const length = (item.amount / total) * CIRCUMFERENCE;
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

        {/* Text in the middle of the donut */}
        <View style={styles.center}>
          <Text style={styles.centerLabel}>Total spent</Text>
          <Text style={styles.centerValue}>LKR {formatCompact(total)}</Text>
        </View>
      </View>

      {/* Legend */}
      {data.map((item) => (
        <View key={item.name} style={styles.legendRow}>
          <View style={[styles.dot, { backgroundColor: item.color }]} />
          <Text style={styles.legendName}>{item.name}</Text>
          <Text style={styles.legendPercent}>{Math.round(item.percent)}%</Text>
          <Text style={styles.legendAmount}>{formatCurrency(item.amount)}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    color: colors.textMuted,
    textAlign: "center",
    paddingVertical: spacing.xl,
  },
  donutWrap: {
    alignSelf: "center",
    width: SIZE,
    height: SIZE,
    marginBottom: spacing.lg,
  },
  center: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  centerLabel: { fontSize: fontSize.small, color: colors.textMuted },
  centerValue: {
    fontSize: fontSize.subtitle,
    fontWeight: "700",
    color: colors.text,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.xs,
  },
  dot: { width: 12, height: 12, borderRadius: 6, marginRight: spacing.sm },
  legendName: { flex: 1, fontSize: fontSize.body, color: colors.text },
  legendPercent: {
    width: 44,
    textAlign: "right",
    fontSize: fontSize.body,
    color: colors.textMuted,
  },
  legendAmount: {
    width: 120,
    textAlign: "right",
    fontSize: fontSize.body,
    fontWeight: "600",
    color: colors.text,
  },
});

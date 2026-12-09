// // src/components/ScreenPlaceholder.js
// // A temporary screen. We replace each one with the real screen in a later phase.

// import { Ionicons } from "@expo/vector-icons";
// import { StyleSheet, Text, View } from "react-native";
// import { colors, fontSize, spacing } from "../constants/theme";

// export default function ScreenPlaceholder({ title, icon, phase }) {
//   return (
//     <View style={styles.container}>
//       <Ionicons name={icon} size={56} color={colors.primary} />
//       <Text style={styles.title}>{title}</Text>
//       <Text style={styles.text}>Coming in Phase {phase}</Text>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: colors.background,
//     padding: spacing.xl,
//   },
//   title: {
//     fontSize: fontSize.title,
//     fontWeight: "700",
//     color: colors.text,
//     marginTop: spacing.lg,
//   },
//   text: {
//     fontSize: fontSize.body,
//     color: colors.textMuted,
//     marginTop: spacing.xs,
//   },
// });

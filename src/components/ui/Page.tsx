import type { ReactNode } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { theme } from "@/src/constants/theme";

interface PageProps {
  title: string;
  subtitle: string;
  action?: ReactNode;
  children: ReactNode;
}

export function Page({ title, subtitle, action, children }: PageProps) {
  const { width } = useWindowDimensions();
  const wide = width >= 960;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
      >
        <View style={[styles.inner, wide && styles.innerWide]}>
          <View style={[styles.header, wide && styles.headerWide]}>
            <View style={styles.headerText}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>
            {action ? <View style={styles.action}>{action}</View> : null}
          </View>
          {children}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scroll: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
    paddingBottom: 120,
  },
  inner: {
    width: "100%",
    alignSelf: "center",
    maxWidth: 1140,
    gap: theme.spacing.md,
  },
  innerWide: {
    gap: theme.spacing.lg,
  },
  header: {
    gap: theme.spacing.sm,
  },
  headerWide: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  headerText: {
    gap: 4,
    maxWidth: 720,
  },
  title: {
    fontSize: 30,
    lineHeight: 34,
    color: theme.colors.text,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: theme.colors.textMuted,
  },
  action: {
    minWidth: 180,
  },
});

import React from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Constants from "expo-constants";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTranslation } from "@/i18n";
import { colors, spacing } from "@/theme";

const APP_VERSION =
  Constants.expoConfig?.version ??
  Constants.nativeAppVersion ??
  "1.0.0";

/** Fixed medium sizes so cold start and resume never jump between tiny and huge. */
const LOADING_LOGO_WIDTH = 186;
const LOADING_LOGO_HEIGHT = 80;

type Props = {
  onReady?: () => void;
};

export function AppLoadingScreen({ onReady }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root} onLayout={onReady}>
      <View style={styles.centerBlock}>
        <Image
          source={require("../../assets/logo.png")}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel={t("common.brandName")}
        />
        <Text style={styles.welcome} allowFontScaling={false}>
          {t("common.welcomeLoading")}
        </Text>
      </View>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.xl) }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.version} allowFontScaling={false}>
          {t("common.version", { version: APP_VERSION })}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  centerBlock: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  logo: {
    width: LOADING_LOGO_WIDTH,
    height: LOADING_LOGO_HEIGHT,
    marginBottom: spacing.lg,
  },
  welcome: {
    fontSize: 22,
    lineHeight: 32,
    fontWeight: "600",
    color: "#000000",
    textAlign: "center",
    maxWidth: 300,
  },
  footer: {
    alignItems: "center",
    gap: spacing.lg,
    paddingBottom: spacing.xl,
  },
  version: {
    fontSize: 13,
    color: colors.inkMuted,
    letterSpacing: 0.2,
  },
});

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
} from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors, spacing } from "@/theme";

type KeyboardScrollContextValue = {
  scrollInputIntoView: (nodeHandle: number | null) => void;
};

const KeyboardScrollContext = createContext<KeyboardScrollContextValue>({
  scrollInputIntoView: () => undefined,
});

export function useKeyboardScroll(): KeyboardScrollContextValue {
  return useContext(KeyboardScrollContext);
}

type Props = {
  children?: React.ReactNode;
  header?: React.ReactNode;
  scroll?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: ScrollViewProps["contentContainerStyle"];
  edges?: ("top" | "right" | "bottom" | "left")[];
};

export function Screen({
  children,
  header,
  scroll,
  loading,
  style,
  contentContainerStyle,
  edges = ["top", "left", "right"],
}: Props) {
  const scrollRef = useRef<ScrollView>(null);

  const scrollInputIntoView = useCallback((nodeHandle: number | null) => {
    if (nodeHandle == null) return;
    scrollRef.current?.scrollResponderScrollNativeHandleToKeyboard(
      nodeHandle,
      120,
      true
    );
  }, []);

  const keyboardScroll = useMemo(
    () => ({ scrollInputIntoView }),
    [scrollInputIntoView]
  );

  if (loading) {
    return (
      <SafeAreaView edges={edges} style={[styles.safe, style]}>
        {header}
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.flex}>
      <SafeAreaView edges={edges} style={[styles.safe, style]}>
        {header}
        <KeyboardScrollContext.Provider value={keyboardScroll}>
          {scroll ? (
            <ScrollView
              ref={scrollRef}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
            >
              {children}
            </ScrollView>
          ) : (
            <View style={[styles.body, contentContainerStyle as ViewStyle]}>
              {children}
            </View>
          )}
        </KeyboardScrollContext.Provider>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safe: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  body: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xxxl,
    flexGrow: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});

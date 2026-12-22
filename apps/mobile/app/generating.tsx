import { useEffect } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useProgress } from "../src/state/ProgressContext";
import { createProgress } from "../src/state/progressStore";

/**
 * Generation-progress screen. Today this just builds the embedded seed
 * course; once w2-api lands, this is where a real create-course /
 * generate-next-lesson call (seeded, template or ollama) would run, with
 * the same spinner shown while it's in flight.
 */
export default function Generating() {
  const { subject } = useLocalSearchParams<{ subject: string }>();
  const { setProgress } = useProgress();

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (cancelled) return;
      await setProgress(createProgress(subject ?? "your subject"));
      if (!cancelled) router.replace("/roadmap");
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [subject, setProgress]);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 16 }}>
      <ActivityIndicator size="large" />
      <Text>Building your course on {subject}…</Text>
    </View>
  );
}

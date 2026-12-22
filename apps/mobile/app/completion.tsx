import { Button, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";

export default function Completion() {
  const { score } = useLocalSearchParams<{ lessonId: string; score: string }>();
  const pct = Math.round(Number(score ?? "0") * 100);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 24, gap: 16 }}>
      <Text style={{ fontSize: 28, fontWeight: "700" }}>Lesson complete!</Text>
      <Text style={{ fontSize: 18 }}>Score: {pct}%</Text>
      <Button title="Back to roadmap" onPress={() => router.replace("/roadmap")} />
    </View>
  );
}

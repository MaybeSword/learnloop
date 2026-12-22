import { useState } from "react";
import { Button, Text, TextInput, View } from "react-native";
import { Redirect, router } from "expo-router";
import { useProgress } from "../src/state/ProgressContext";

export default function Onboarding() {
  const { progress, loading } = useProgress();
  const [subject, setSubject] = useState("");

  if (loading) return null;
  // Relaunch persistence: if there's progress already, skip onboarding.
  if (progress) return <Redirect href="/roadmap" />;

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 24, gap: 16 }}>
      <Text style={{ fontSize: 28, fontWeight: "700" }}>Plinth</Text>
      <Text style={{ fontSize: 16, color: "#555" }}>What do you want to learn?</Text>
      <TextInput
        testID="subject-input"
        value={subject}
        onChangeText={setSubject}
        placeholder="e.g. Fractions"
        style={{ borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12 }}
      />
      <Button
        title="Start"
        disabled={subject.trim().length === 0}
        onPress={() => router.push({ pathname: "/generating", params: { subject: subject.trim() } })}
      />
    </View>
  );
}

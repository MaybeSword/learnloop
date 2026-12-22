import { FlatList, Pressable, Text, View } from "react-native";
import { Redirect, router } from "expo-router";
import { useProgress } from "../src/state/ProgressContext";
import { allLessonRefs, nextRecommendation } from "../src/state/progressStore";

/** Roadmap doubles as the app's home screen once a course exists. */
export default function Roadmap() {
  const { progress, loading } = useProgress();

  if (loading) return null;
  if (!progress) return <Redirect href="/" />;

  const lessons = allLessonRefs();
  const recommendation = nextRecommendation(progress);

  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Text style={{ fontSize: 24, fontWeight: "700" }}>{progress.subject}</Text>
      <Text style={{ color: "#555" }}>
        {recommendation?.kind === "review"
          ? "You have a concept due for review."
          : recommendation?.kind === "learn"
            ? "Next up: a new concept."
            : "All caught up."}
      </Text>
      <FlatList
        data={lessons}
        keyExtractor={(lesson) => lesson.id}
        renderItem={({ item }) => {
          const done = progress.completedLessonIds.includes(item.id);
          return (
            <Pressable
              onPress={() => router.push({ pathname: "/lesson/[lessonId]", params: { lessonId: item.id } })}
              style={{
                padding: 16,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: done ? "#4caf50" : "#ccc",
                marginBottom: 8,
              }}
            >
              <Text>
                {done ? "✓ " : ""}
                {item.title}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

import { useMemo, useState } from "react";
import { Button, Pressable, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import type { Exercise, LessonSection } from "@learnloop/schema";
import { useProgress } from "../../src/state/ProgressContext";
import { loadSeedLesson } from "../../src/content/seedCourse";
import { recordLessonCompleted } from "../../src/state/progressStore";
import { isStubSupported } from "../../src/lesson/LessonRenderer";

function ExerciseBlock({
  exercise,
  onAnswer,
}: {
  exercise: Exercise;
  onAnswer: (correct: boolean) => void;
}) {
  const [answered, setAnswered] = useState(false);

  if (!isStubSupported(exercise)) {
    // Falls back to a no-op pass for exercise types the lesson-engine
    // branch (packages/ui/lesson) will eventually render.
    if (!answered) {
      setAnswered(true);
      onAnswer(true);
    }
    return <Text style={{ fontStyle: "italic", color: "#888" }}>{exercise.prompt} (unsupported in stub)</Text>;
  }

  if (exercise.type === "mcq") {
    return (
      <View style={{ gap: 8 }}>
        <Text style={{ fontWeight: "600" }}>{exercise.prompt}</Text>
        {exercise.options.map((option) => (
          <Pressable
            key={option.id}
            disabled={answered}
            onPress={() => {
              setAnswered(true);
              onAnswer(option.id === exercise.correctOptionId);
            }}
            style={{ padding: 10, borderWidth: 1, borderColor: "#ccc", borderRadius: 6 }}
          >
            <Text>{option.text}</Text>
          </Pressable>
        ))}
      </View>
    );
  }

  if (exercise.type !== "true_false") return null;

  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontWeight: "600" }}>{exercise.prompt}</Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        {[true, false].map((value) => (
          <Pressable
            key={String(value)}
            disabled={answered}
            onPress={() => {
              setAnswered(true);
              onAnswer(value === exercise.correctAnswer);
            }}
            style={{ padding: 10, borderWidth: 1, borderColor: "#ccc", borderRadius: 6, flex: 1 }}
          >
            <Text style={{ textAlign: "center" }}>{value ? "True" : "False"}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function LessonScreen() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const { progress, setProgress } = useProgress();
  const lesson = useMemo(() => loadSeedLesson(lessonId ?? ""), [lessonId]);
  const [sectionIndex, setSectionIndex] = useState(0);
  const [testResults, setTestResults] = useState<boolean[]>([]);

  const section: LessonSection | undefined = lesson.sections[sectionIndex];
  const isLast = sectionIndex === lesson.sections.length - 1;

  async function finishLesson() {
    if (!progress) return;
    const score = testResults.length === 0 ? 1 : testResults.filter(Boolean).length / testResults.length;
    const updated = recordLessonCompleted(progress, lesson.id, lesson.conceptId, score);
    await setProgress(updated);
    router.replace({ pathname: "/completion", params: { lessonId: lesson.id, score: String(score) } });
  }

  function goNext() {
    if (isLast) {
      void finishLesson();
    } else {
      setSectionIndex((i) => i + 1);
    }
  }

  if (!section) return null;

  return (
    <View style={{ flex: 1, padding: 24, gap: 16 }}>
      <Text style={{ fontSize: 12, color: "#888", textTransform: "uppercase" }}>{section.type}</Text>
      {"content" in section && <Text style={{ fontSize: 16 }}>{section.content}</Text>}
      {"exercises" in section && section.exercises && (
        <View style={{ gap: 16 }}>
          {section.exercises.map((exercise) => (
            <ExerciseBlock
              key={exercise.id}
              exercise={exercise}
              onAnswer={(correct) => {
                if (section.type === "test") setTestResults((r) => [...r, correct]);
              }}
            />
          ))}
        </View>
      )}
      <Button title={isLast ? "Finish lesson" : "Continue"} onPress={goNext} />
    </View>
  );
}

# Make a course with your AI chatbot

Copy everything in the box below into ChatGPT, Claude, Gemini or any other chatbot. Replace the topic line, then send. When it answers with a block of code, copy the whole block and paste it into LearnLoop's "Add a course" box.

```
I want you to make a course for a free learning app. Output ONLY one JSON object in a code block, with no other text before or after it.

Topic: [WRITE YOUR TOPIC HERE, e.g. "Basic photosynthesis for high school"]
Level: [beginner / intermediate / advanced]

Use exactly this shape:

{
  "course": {
    "id": "course-short-kebab-name",
    "title": "Course title",
    "description": "One or two sentences about what the learner will be able to do.",
    "source": "seeded",
    "units": [
      {
        "id": "unit-kebab-name",
        "title": "Unit title",
        "concepts": [
          { "id": "concept-kebab-name", "title": "Concept title", "summary": "One sentence." }
        ],
        "lessons": [
          { "id": "lesson-kebab-name", "title": "Lesson title", "conceptIds": ["concept-kebab-name"] }
        ]
      }
    ]
  },
  "lessons": [
    {
      "id": "lesson-kebab-name",
      "conceptId": "concept-kebab-name",
      "title": "Lesson title",
      "sections": [
        { "id": "s1", "type": "intro", "content": "2 to 4 sentences introducing the idea." },
        { "id": "s2", "type": "why_it_matters", "content": "Why a learner should care." },
        { "id": "s3", "type": "example", "content": "One worked example, step by step." },
        { "id": "s4", "type": "guided_practice", "exercises": [ EXERCISE, EXERCISE ] },
        { "id": "s5", "type": "test", "exercises": [ EXERCISE, EXERCISE, EXERCISE ] },
        { "id": "s6", "type": "feedback", "content": "A short closing note on what to remember." },
        { "id": "s7", "type": "application", "content": "A real-life task to try, with no answer given." }
      ]
    }
  ]
}

RULES
1. Make 3 units with 2 lessons each, so 6 lessons in total. Every lesson in "course" must have a matching object in "lessons" with the same id.
2. Every lesson must have these sections in this exact order: intro, why_it_matters, example, guided_practice, test, feedback, application. Never put "test" before the teaching sections.
3. Every id must be unique. Use lowercase letters, numbers and hyphens only. Section ids can be s1 to s7 in each lesson.
4. Use only these exercise types, written exactly like this:

   Multiple choice:
   { "id": "e1", "type": "mcq", "prompt": "Question?", "options": [ {"id":"a","text":"..."}, {"id":"b","text":"..."}, {"id":"c","text":"..."} ], "correctOptionId": "b", "explanation": "Why b is right." }

   True or false:
   { "id": "e2", "type": "true_false", "prompt": "Check this statement.", "statement": "A statement that is true or false.", "correctAnswer": true, "explanation": "Why." }

   Fill in the blank (each blank lists accepted answers):
   { "id": "e3", "type": "cloze", "prompt": "Fill in the blanks.", "text": "The sun is a ___.", "blanks": [ {"id":"b1","answers":["star"]} ], "explanation": "Why." }

   Matching:
   { "id": "e4", "type": "matching", "prompt": "Match each term to its meaning.", "pairs": [ {"id":"p1","left":"Term","right":"Meaning"}, {"id":"p2","left":"Term 2","right":"Meaning 2"} ] }

   Ordering:
   { "id": "e5", "type": "ordering", "prompt": "Put these in order.", "items": [ {"id":"i1","text":"First"}, {"id":"i2","text":"Second"} ], "correctOrder": ["i1","i2"] }

   Short answer:
   { "id": "e6", "type": "short_answer", "prompt": "What is ...?", "acceptedAnswers": ["answer", "another accepted wording"], "caseSensitive": false }

   Flashcard:
   { "id": "e7", "type": "flashcard", "prompt": "Recall this.", "front": "Term", "back": "Definition" }

5. Use a mix of exercise types across the test sections. Do not use types not listed above.
6. Facts must be accurate and standard. Do not invent statistics, quotes or sources.
7. Keep language simple and friendly. No marketing words.
8. The JSON must be valid: double quotes, no comments, no trailing commas.
```

## Notes for whoever runs the app

- The chatbot answer is a single JSON object with two keys: `course` and `lessons`.
- Check the answer with the "Add a course" box before saving. It tells you what to fix in plain words.

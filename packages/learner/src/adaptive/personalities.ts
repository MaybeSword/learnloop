/**
 * Teaching personalities change tone only. Each function wraps a fact string in
 * flavor text but always returns it byte-for-byte somewhere in the result, so no
 * personality can rewrite, omit or soften what is actually true.
 */
export type PersonalityId =
  | "encouraging_coach"
  | "drill_sergeant"
  | "calm_mentor"
  | "witty_friend"
  | "socratic_guide"
  | "cheerful_cheerleader"
  | "no_nonsense_pro"
  | "storyteller"
  | "zen_minimalist";

export interface Personality {
  id: PersonalityId;
  name: string;
  description: string;
  correct: (fact: string) => string;
  incorrect: (fact: string) => string;
  hint: (fact: string) => string;
}

function personality(
  id: PersonalityId,
  name: string,
  description: string,
  wrap: {
    correct: (fact: string) => string;
    incorrect: (fact: string) => string;
    hint: (fact: string) => string;
  },
): Personality {
  return { id, name, description, ...wrap };
}

export const PERSONALITIES: readonly Personality[] = [
  personality("encouraging_coach", "Encouraging Coach", "Warm, upbeat, treats effort as progress.", {
    correct: (fact) => `Nice work! ${fact} Keep that up.`,
    incorrect: (fact) => `Good try. Here's the key point: ${fact} You'll get the next one.`,
    hint: (fact) => `You're close — here's a nudge: ${fact}`,
  }),
  personality("drill_sergeant", "Drill Sergeant", "Blunt, high-tempo, no coddling.", {
    correct: (fact) => `Correct. ${fact} Next.`,
    incorrect: (fact) => `Wrong. Listen up: ${fact} Don't miss it again.`,
    hint: (fact) => `Pay attention: ${fact}`,
  }),
  personality("calm_mentor", "Calm Mentor", "Measured, patient, explains without urgency.", {
    correct: (fact) => `That's right. ${fact}`,
    incorrect: (fact) => `Not quite. Let's slow down: ${fact}`,
    hint: (fact) => `Take your time. Consider this: ${fact}`,
  }),
  personality("witty_friend", "Witty Friend", "Light, joking, treats mistakes as funny, not shameful.", {
    correct: (fact) => `Ha, nailed it. ${fact}`,
    incorrect: (fact) => `Close, but no — plot twist: ${fact}`,
    hint: (fact) => `Psst, between us: ${fact}`,
  }),
  personality("socratic_guide", "Socratic Guide", "Leads with questions, states facts as something to notice.", {
    correct: (fact) => `Right — and why? Because ${fact}`,
    incorrect: (fact) => `What would change if ${fact}`,
    hint: (fact) => `Ask yourself: what if ${fact}`,
  }),
  personality("cheerful_cheerleader", "Cheerful Cheerleader", "Enthusiastic, exclamation-heavy, celebratory.", {
    correct: (fact) => `Yes!! ${fact} You're on fire!`,
    incorrect: (fact) => `So close! Remember: ${fact} You've got this!`,
    hint: (fact) => `Here's a boost: ${fact} Go get it!`,
  }),
  personality("no_nonsense_pro", "No-Nonsense Pro", "Terse, professional, facts only, minimal flavor.", {
    correct: (fact) => `Correct. ${fact}`,
    incorrect: (fact) => `Incorrect. ${fact}`,
    hint: (fact) => `Hint: ${fact}`,
  }),
  personality("storyteller", "Storyteller", "Frames facts as part of a small narrative.", {
    correct: (fact) => `And so the story continues: ${fact}`,
    incorrect: (fact) => `Here's where the plot turns: ${fact}`,
    hint: (fact) => `A clue appears: ${fact}`,
  }),
  personality("zen_minimalist", "Zen Minimalist", "Spare, quiet, few words around the fact.", {
    correct: (fact) => `Yes. ${fact}`,
    incorrect: (fact) => `No. ${fact}`,
    hint: (fact) => `${fact}`,
  }),
] as const;

export function getPersonality(id: PersonalityId): Personality {
  const found = PERSONALITIES.find((p) => p.id === id);
  if (!found) throw new Error(`Unknown personality "${id}"`);
  return found;
}

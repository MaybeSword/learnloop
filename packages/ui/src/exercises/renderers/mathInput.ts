import type { Exercise } from "@learnloop/schema";
import type { Feedback, Renderer } from "../../lesson/types.js";

type MathInputExercise = Extract<Exercise, { type: "math_input" }>;

/** The learner's mathematical expression string, e.g. "4x" or "2(x + 1)". */
export type MathInputAnswer = string;

const MAX_INPUT_LENGTH = 500;
const MAX_PARSE_DEPTH = 64;
const FLOAT_EPSILON = 1e-9;

const CONSTANTS: Readonly<Record<string, number>> = {
  pi: Math.PI,
  e: Math.E,
};

const FUNCTIONS: Readonly<Record<string, (x: number) => number>> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  sqrt: Math.sqrt,
  abs: Math.abs,
  ln: Math.log,
  log: Math.log10,
};

const SAMPLE_VALUES = [
  2.37, 3.19, 4.13, 5.27, 1.37, 0.57, 6.41, -0.83, -1.73, -2.61, 0.29, 7.83,
] as const;

type Token =
  | { kind: "number"; value: number }
  | { kind: "const"; name: string }
  | { kind: "var"; name: string }
  | { kind: "func"; name: string }
  | { kind: "op"; value: "+" | "-" | "*" | "/" | "^" }
  | { kind: "lparen" }
  | { kind: "rparen" };

type ExprNode =
  | { kind: "number"; value: number }
  | { kind: "var"; name: string }
  | { kind: "unary"; op: "+" | "-"; operand: ExprNode }
  | { kind: "binary"; op: "+" | "-" | "*" | "/" | "^"; left: ExprNode; right: ExprNode }
  | { kind: "call"; name: string; arg: ExprNode };

function canEndFactor(token: Token): boolean {
  return (
    token.kind === "number" ||
    token.kind === "const" ||
    token.kind === "var" ||
    token.kind === "rparen"
  );
}

function canStartFactor(token: Token): boolean {
  return (
    token.kind === "number" ||
    token.kind === "const" ||
    token.kind === "var" ||
    token.kind === "func" ||
    token.kind === "lparen"
  );
}

function tokenize(input: string): Token[] | null {
  if (input.length > MAX_INPUT_LENGTH) return null;
  const normalized = input
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, "pi");

  const raw: Token[] = [];
  let i = 0;

  while (i < normalized.length) {
    const ch = normalized[i]!;
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      const match = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(normalized.slice(i));
      if (!match) return null;
      const value = Number(match[0]);
      if (!Number.isFinite(value)) return null;
      raw.push({ kind: "number", value });
      i += match[0].length;
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      const match = /^[a-zA-Z]+/.exec(normalized.slice(i));
      if (!match) return null;
      const word = match[0].toLowerCase();
      i += match[0].length;

      let lookahead = i;
      while (lookahead < normalized.length && /\s/.test(normalized[lookahead]!)) {
        lookahead += 1;
      }

      if (word in FUNCTIONS && normalized[lookahead] === "(") {
        raw.push({ kind: "func", name: word });
      } else if (word in CONSTANTS) {
        raw.push({ kind: "const", name: word });
      } else {
        // Split unknown multi-letter identifiers into single-letter variables so
        // `xy` and `y*x` compare equal via implicit multiplication.
        for (const letter of word) {
          if (letter in CONSTANTS) {
            raw.push({ kind: "const", name: letter });
          } else {
            raw.push({ kind: "var", name: letter });
          }
        }
      }
      continue;
    }

    if (ch === "*" && normalized[i + 1] === "*") {
      raw.push({ kind: "op", value: "^" });
      i += 2;
      continue;
    }

    if (ch === "+" || ch === "-" || ch === "*" || ch === "/" || ch === "^") {
      raw.push({ kind: "op", value: ch });
      i += 1;
      continue;
    }

    if (ch === "(") {
      raw.push({ kind: "lparen" });
      i += 1;
      continue;
    }

    if (ch === ")") {
      raw.push({ kind: "rparen" });
      i += 1;
      continue;
    }

    return null;
  }

  if (raw.length === 0) return null;

  const tokens: Token[] = [];
  for (const token of raw) {
    const prev = tokens[tokens.length - 1];
    if (
      prev !== undefined &&
      canEndFactor(prev) &&
      canStartFactor(token) &&
      !(prev.kind === "number" && token.kind === "number")
    ) {
      tokens.push({ kind: "op", value: "*" });
    }
    tokens.push(token);
  }

  return tokens;
}

function parseExpression(input: string): ExprNode | null {
  const tokens = tokenize(input);
  if (!tokens) return null;

  let pos = 0;

  function peek(): Token | undefined {
    return tokens![pos];
  }

  function consume(): Token | undefined {
    const token = tokens![pos];
    pos += 1;
    return token;
  }

  function parseExpr(depth: number): ExprNode | null {
    if (depth > MAX_PARSE_DEPTH) return null;
    let left = parseTerm(depth + 1);
    if (!left) return null;

    while (true) {
      const token = peek();
      if (token?.kind === "op" && (token.value === "+" || token.value === "-")) {
        consume();
        const right = parseTerm(depth + 1);
        if (!right) return null;
        left = { kind: "binary", op: token.value, left, right };
      } else {
        break;
      }
    }

    return left;
  }

  function parseTerm(depth: number): ExprNode | null {
    if (depth > MAX_PARSE_DEPTH) return null;
    let left = parseUnary(depth + 1);
    if (!left) return null;

    while (true) {
      const token = peek();
      if (token?.kind === "op" && (token.value === "*" || token.value === "/")) {
        consume();
        const right = parseUnary(depth + 1);
        if (!right) return null;
        left = { kind: "binary", op: token.value, left, right };
      } else {
        break;
      }
    }

    return left;
  }

  function parseUnary(depth: number): ExprNode | null {
    if (depth > MAX_PARSE_DEPTH) return null;
    const token = peek();
    if (token?.kind === "op" && (token.value === "+" || token.value === "-")) {
      consume();
      const operand = parseUnary(depth + 1);
      if (!operand) return null;
      return { kind: "unary", op: token.value, operand };
    }
    return parsePower(depth + 1);
  }

  function parsePower(depth: number): ExprNode | null {
    if (depth > MAX_PARSE_DEPTH) return null;
    const base = parsePrimary(depth + 1);
    if (!base) return null;

    const token = peek();
    if (token?.kind === "op" && token.value === "^") {
      consume();
      const exponent = parseUnary(depth + 1);
      if (!exponent) return null;
      return { kind: "binary", op: "^", left: base, right: exponent };
    }

    return base;
  }

  function parsePrimary(depth: number): ExprNode | null {
    if (depth > MAX_PARSE_DEPTH) return null;
    const token = consume();
    if (!token) return null;

    if (token.kind === "number") {
      return { kind: "number", value: token.value };
    }
    if (token.kind === "const") {
      const value = CONSTANTS[token.name];
      return value !== undefined ? { kind: "number", value } : null;
    }
    if (token.kind === "var") {
      return { kind: "var", name: token.name };
    }
    if (token.kind === "func") {
      if (consume()?.kind !== "lparen") return null;
      const arg = parseExpr(depth + 1);
      if (!arg || consume()?.kind !== "rparen") return null;
      return { kind: "call", name: token.name, arg };
    }
    if (token.kind === "lparen") {
      const inner = parseExpr(depth + 1);
      if (!inner || consume()?.kind !== "rparen") return null;
      return inner;
    }

    return null;
  }

  const ast = parseExpr(0);
  if (!ast || pos !== tokens.length) return null;
  return ast;
}

function collectVariables(node: ExprNode, out: Set<string>): void {
  switch (node.kind) {
    case "number":
      return;
    case "var":
      out.add(node.name);
      return;
    case "unary":
      collectVariables(node.operand, out);
      return;
    case "binary":
      collectVariables(node.left, out);
      collectVariables(node.right, out);
      return;
    case "call":
      collectVariables(node.arg, out);
      return;
  }
}

function evaluate(node: ExprNode, env: Readonly<Record<string, number>>): number {
  switch (node.kind) {
    case "number":
      return node.value;
    case "var":
      return env[node.name] ?? Number.NaN;
    case "unary": {
      const val = evaluate(node.operand, env);
      return node.op === "-" ? -val : val;
    }
    case "binary": {
      const left = evaluate(node.left, env);
      const right = evaluate(node.right, env);
      switch (node.op) {
        case "+":
          return left + right;
        case "-":
          return left - right;
        case "*":
          return left * right;
        case "/":
          return left / right;
        case "^":
          return Math.pow(left, right);
      }
    }
    case "call": {
      const fn = FUNCTIONS[node.name];
      if (!fn) return Number.NaN;
      return fn(evaluate(node.arg, env));
    }
  }
}

function normalizeRaw(value: string): string {
  return value.replace(/\s+/g, "").toLowerCase();
}

function withinTolerance(a: number, b: number, tolerance: number): boolean {
  const diff = Math.abs(a - b);
  if (tolerance > 0) {
    return diff <= tolerance;
  }
  return diff <= FLOAT_EPSILON * Math.max(1, Math.abs(a), Math.abs(b));
}

function expressionsEquivalent(
  submittedAst: ExprNode,
  expectedAst: ExprNode,
  submittedRaw: string,
  expectedRaw: string,
  tolerance: number,
): boolean {
  const varsSet = new Set<string>();
  collectVariables(submittedAst, varsSet);
  collectVariables(expectedAst, varsSet);
  const vars = Array.from(varsSet).sort();

  const trials = vars.length === 0 ? 1 : SAMPLE_VALUES.length;
  let validPoints = 0;

  for (let t = 0; t < trials; t += 1) {
    const env: Record<string, number> = {};
    for (let i = 0; i < vars.length; i += 1) {
      env[vars[i]!] = SAMPLE_VALUES[(t * 7 + i) % SAMPLE_VALUES.length]!;
    }

    const submittedVal = evaluate(submittedAst, env);
    const expectedVal = evaluate(expectedAst, env);

    if (!Number.isFinite(expectedVal)) {
      continue;
    }

    if (!Number.isFinite(submittedVal)) {
      return false;
    }

    validPoints += 1;
    if (!withinTolerance(submittedVal, expectedVal, tolerance)) {
      return false;
    }
  }

  if (validPoints === 0) {
    return normalizeRaw(submittedRaw) === normalizeRaw(expectedRaw);
  }

  return true;
}

export const mathInputRenderer: Renderer<MathInputExercise, MathInputAnswer> = {
  type: "math_input",
  grade(exercise, answer) {
    const trimmed = answer.trim();
    if (trimmed.length === 0) {
      const feedback: Feedback = {
        correct: false,
        message: "Please enter an expression before checking.",
      };
      if (exercise.explanation !== undefined) feedback.explanation = exercise.explanation;
      return feedback;
    }

    const submittedAst = parseExpression(trimmed);
    if (!submittedAst) {
      const feedback: Feedback = {
        correct: false,
        message: "Could not parse that expression — check your syntax.",
      };
      if (exercise.explanation !== undefined) feedback.explanation = exercise.explanation;
      return feedback;
    }

    const expectedAst = parseExpression(exercise.expectedExpression);
    const correct = expectedAst
      ? expressionsEquivalent(
          submittedAst,
          expectedAst,
          trimmed,
          exercise.expectedExpression,
          exercise.tolerance,
        )
      : normalizeRaw(trimmed) === normalizeRaw(exercise.expectedExpression);

    const feedback: Feedback = {
      correct,
      message: correct ? "Correct!" : "Not quite — check your expression and try again.",
    };
    if (exercise.explanation !== undefined) feedback.explanation = exercise.explanation;
    return feedback;
  },
  getHint(exercise) {
    return exercise.hint;
  },
};

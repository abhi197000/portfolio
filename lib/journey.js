// AI Engineer Journey assessments: progress kept in this browser (localStorage),
// level unlocking, and output grading. Pure functions, tested by scripts/ai-journey/check.mjs.

export const LEVELS = [
  ["beginner", "Beginner"],
  ["intermediate", "Intermediate"],
  ["advanced", "Advanced"],
];

export const SOLUTION_AFTER_FAILS = 3;
const STORAGE_KEY = "ai-journey-progress-v1";

export const questionKey = (concept, question) => `${concept.id}:${question.title}`;

const isPassed = (progress, concept, question) => Boolean(progress[questionKey(concept, question)]?.passed);

// A level opens once every question in the level before it is passed.
export function isLevelUnlocked(concept, level, progress) {
  const i = LEVELS.findIndex(([key]) => key === level);
  return i <= 0 || concept.practice[LEVELS[i - 1][0]].every((q) => isPassed(progress, concept, q));
}

export function conceptStats(concept, progress) {
  const stats = { passed: 0, total: 0, byLevel: {} };
  if (!concept.practice) return stats;
  for (const [level] of LEVELS) {
    const set = concept.practice[level];
    const passed = set.filter((q) => isPassed(progress, concept, q)).length;
    stats.byLevel[level] = { passed, total: set.length };
    stats.passed += passed;
    stats.total += set.length;
  }
  return stats;
}

// The first question not yet passed, in curriculum order (always in an unlocked level).
export function nextQuestion(concepts, progress) {
  for (const concept of concepts) {
    if (!concept.practice) continue;
    for (const [level] of LEVELS) {
      const question = concept.practice[level].find((q) => !isPassed(progress, concept, q));
      if (question) return { concept, level, question };
    }
  }
  return null;
}

export function recordCheck(progress, concept, question, passed) {
  const key = questionKey(concept, question);
  const prev = progress[key] || { passed: false, attempts: 0 };
  return { ...progress, [key]: { passed: prev.passed || passed, attempts: prev.attempts + 1 } };
}

export function canSeeSolution(progress, concept, question) {
  const entry = progress[questionKey(concept, question)];
  return Boolean(entry && (entry.passed || entry.attempts >= SOLUTION_AFTER_FAILS));
}

export function resetConcept(progress, concept) {
  const prefix = `${concept.id}:`;
  return Object.fromEntries(Object.entries(progress).filter(([key]) => !key.startsWith(prefix)));
}

const normalize = (text) => text.replace(/\r/g, "").split("\n").map((line) => line.trimEnd()).join("\n").trim();

// Compares printed output line by line, ignoring trailing spaces and blank lines at the ends.
export function compareOutput(expected, actual) {
  if (!normalize(actual)) return { pass: false, message: "Your code printed nothing. Did you print() the result?" };
  const want = normalize(expected).split("\n");
  const got = normalize(actual).split("\n");
  const i = want.findIndex((line, n) => line !== got[n]);
  if (i < 0 && got.length === want.length) return { pass: true, message: "Output matches." };
  if (i < 0) return { pass: false, message: `Expected ${want.length} line(s) of output, got ${got.length}.` };
  return { pass: false, message: `Line ${i + 1}: expected "${want[i]}", got "${got[i] ?? "(nothing)"}".` };
}

export function loadJourneyProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {}; // storage blocked or corrupted: start fresh rather than crash
  }
}

export function saveJourneyProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // storage full or blocked: progress lasts for this visit only
  }
}

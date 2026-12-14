// Run with: npm run journey:check
//
// Checks the AI Engineer Journey curriculum shape after each day's additions
// (unique ids and titles, every practice topic has 3 levels x 3 complete
// questions) and the assessment logic in lib/journey.js. Solutions and their
// tests need Python, so they're run in the browser, where Pyodide lives.
import assert from "node:assert/strict";
import { SECTIONS, LOG } from "../../data/aiJourney.js";
import {
  canSeeSolution,
  compareOutput,
  conceptStats,
  isLevelUnlocked,
  nextQuestion,
  recordCheck,
  resetConcept,
} from "../../lib/journey.js";

const ids = new Set();
const concepts = [];
let questions = 0;

for (const section of SECTIONS) {
  assert.ok(section.id && section.title && section.concepts.length, `section ${section.id} is incomplete`);
  for (const c of section.concepts) {
    assert.ok(!ids.has(c.id), `duplicate concept id: ${c.id}`);
    ids.add(c.id);
    assert.ok(c.title && c.points?.length, `${c.id}: needs a title and points`);
    concepts.push(c);
    if (!c.practice) continue;
    const titles = new Set();
    for (const level of ["beginner", "intermediate", "advanced"]) {
      const set = c.practice[level];
      assert.equal(set?.length, 3, `${c.id}/${level}: expected 3 questions`);
      for (const q of set) {
        const where = `${c.id}/${level}/${q.title}`;
        assert.ok(!titles.has(q.title), `${where}: duplicate title (titles are progress keys)`);
        titles.add(q.title);
        for (const field of ["title", "prompt", "starter", "solution"]) {
          assert.equal(typeof q[field], "string", `${where}: missing ${field}`);
        }
        assert.ok(q.solution.trim(), `${where}: empty solution`);
        assert.ok(!q.solution.includes("\t"), `${where}: tabs in solution`);
        assert.ok(!q.open || q.test, `${where}: an open question needs a test`);
        questions++;
      }
    }
  }
}
assert.ok(LOG.every((e) => /^\d{4}-\d{2}-\d{2}$/.test(e.date) && e.text), "LOG entries need a YYYY-MM-DD date and text");

// --- assessment logic ---
assert.equal(compareOutput("a\nb\n", "a  \nb").pass, true, "trailing spaces and newlines are ignored");
assert.match(compareOutput("a\nb", "a\nc").message, /Line 2: expected "b", got "c"/);
assert.match(compareOutput("a\nb", "a").message, /Line 2: expected "b", got "\(nothing\)"/);
assert.match(compareOutput("a", "a\nb").message, /Expected 1 line/);
assert.match(compareOutput("a", "  \n").message, /printed nothing/);

const topic = concepts.find((c) => c.practice);
const [b1, b2, b3] = topic.practice.beginner;
let progress = {};
assert.equal(isLevelUnlocked(topic, "beginner", progress), true);
assert.equal(isLevelUnlocked(topic, "intermediate", progress), false);
assert.equal(nextQuestion(concepts, progress).question, b1);

progress = recordCheck(progress, topic, b1, false);
progress = recordCheck(progress, topic, b1, false);
assert.equal(canSeeSolution(progress, topic, b1), false, "solution stays hidden after 2 fails");
progress = recordCheck(progress, topic, b1, false);
assert.equal(canSeeSolution(progress, topic, b1), true, "solution opens after 3 fails");

for (const q of [b1, b2, b3]) progress = recordCheck(progress, topic, q, true);
progress = recordCheck(progress, topic, b1, false);
assert.equal(conceptStats(topic, progress).byLevel.beginner.passed, 3, "a later fail never un-passes");
assert.equal(isLevelUnlocked(topic, "intermediate", progress), true);
assert.equal(isLevelUnlocked(topic, "advanced", progress), false);
assert.equal(nextQuestion(concepts, progress).level, "intermediate");

progress = resetConcept(progress, topic);
assert.deepEqual(conceptStats(topic, progress).passed, 0);
assert.equal(nextQuestion(concepts, progress).question, b1);

console.log(`✓ ${SECTIONS.length} sections, ${concepts.length} topics, ${questions} questions; assessment logic OK`);

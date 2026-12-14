// Run with: npm run journey:check
//
// Checks the AI Engineer Journey curriculum shape after each day's additions:
// unique ids, and every practice topic has 3 levels x 3 complete questions.
// (Solutions are run in the browser playground, which is where Python lives.)
import assert from "node:assert/strict";
import { SECTIONS, LOG } from "../../data/aiJourney.js";

const ids = new Set();
let topics = 0;
let questions = 0;

for (const section of SECTIONS) {
  assert.ok(section.id && section.title && section.concepts.length, `section ${section.id} is incomplete`);
  for (const c of section.concepts) {
    assert.ok(!ids.has(c.id), `duplicate concept id: ${c.id}`);
    ids.add(c.id);
    assert.ok(c.title && c.points?.length, `${c.id}: needs a title and points`);
    topics++;
    if (!c.practice) continue;
    for (const level of ["beginner", "intermediate", "advanced"]) {
      const set = c.practice[level];
      assert.equal(set?.length, 3, `${c.id}/${level}: expected 3 questions`);
      for (const q of set) {
        for (const field of ["title", "prompt", "starter", "solution"]) {
          assert.equal(typeof q[field], "string", `${c.id}/${level}/${q.title}: missing ${field}`);
        }
        assert.ok(q.solution.trim(), `${c.id}/${level}/${q.title}: empty solution`);
        assert.ok(!q.solution.includes("\t"), `${c.id}/${level}/${q.title}: tabs in solution`);
        questions++;
      }
    }
  }
}
assert.ok(LOG.every((e) => /^\d{4}-\d{2}-\d{2}$/.test(e.date)), "LOG dates must be YYYY-MM-DD");

console.log(`✓ ${SECTIONS.length} sections, ${topics} topics, ${questions} questions`);

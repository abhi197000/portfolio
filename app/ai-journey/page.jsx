"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { COURSES, LOG, SECTIONS } from "../../data/aiJourney";
import { runPythonScript } from "../../lib/pyRunner";
import {
  LEVELS,
  SOLUTION_AFTER_FAILS,
  canSeeSolution,
  compareOutput,
  conceptStats,
  isLevelUnlocked,
  loadJourneyProgress,
  nextQuestion,
  questionKey,
  recordCheck,
  resetConcept,
  saveJourneyProgress,
} from "../../lib/journey";
import "./journey.css";

const SCRATCHPAD_CODE = '# Try anything here, then press Run (or Ctrl+Enter)\nprint("Hello from Python in your browser!")';

const CONCEPTS = SECTIONS.flatMap((s) => s.concepts.map((c) => ({ ...c, section: s.title })));
const PRACTICE = CONCEPTS.filter((c) => c.practice);
const TOTAL_QUESTIONS = PRACTICE.reduce((n, c) => n + conceptStats(c, {}).total, 0);
// Lists of sections show the course's name above its first section.
const COURSE_STARTING_AT = new Map(COURSES.map((course) => [course.sections[0].id, course]));

// Backtick-quoted spans in curriculum text render as inline code.
function Rich({ text }) {
  return text.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part));
}

function Bar({ passed, total }) {
  return (
    <span className="aj-bar" aria-hidden="true">
      <span style={{ width: `${total ? (passed / total) * 100 : 0}%` }} />
    </span>
  );
}

export default function AIJourneyPage() {
  const [progress, setProgress] = useState({});
  const [view, setView] = useState("dashboard"); // "dashboard" or a concept id
  const [level, setLevel] = useState("beginner");
  const [active, setActive] = useState(null); // { concept, question } in the editor; null = scratchpad
  const [code, setCode] = useState(SCRATCHPAD_CODE);
  const [result, setResult] = useState(null);
  const [verdict, setVerdict] = useState(null);
  const [running, setRunning] = useState("");
  const mainRef = useRef(null);
  const playgroundRef = useRef(null);
  const editorRef = useRef(null);
  const scrollToEditor = useRef(false);

  useEffect(() => setProgress(loadJourneyProgress()), []);

  // The URL hash holds the open topic, so the browser's back button returns to the dashboard.
  useEffect(() => {
    const sync = () => {
      const id = location.hash.slice(1);
      setView(CONCEPTS.some((c) => c.id === id) ? id : "dashboard");
    };
    sync();
    addEventListener("hashchange", sync);
    return () => removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    if (!scrollToEditor.current || !playgroundRef.current) return;
    scrollToEditor.current = false;
    playgroundRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    editorRef.current?.focus({ preventScroll: true });
  });

  const concept = CONCEPTS.find((c) => c.id === view);
  const overall = PRACTICE.reduce(
    (acc, c) => {
      const s = conceptStats(c, progress);
      acc.passed += s.passed;
      for (const [key] of LEVELS) {
        acc.byLevel[key].passed += s.byLevel[key].passed;
        acc.byLevel[key].total += s.byLevel[key].total;
      }
      return acc;
    },
    { passed: 0, byLevel: Object.fromEntries(LEVELS.map(([key]) => [key, { passed: 0, total: 0 }])) }
  );
  const upNext = nextQuestion(PRACTICE, progress);

  function persist(next) {
    setProgress(next);
    saveJourneyProgress(next);
  }

  function openTopic(id, startLevel) {
    const target = CONCEPTS.find((c) => c.id === id);
    setLevel(startLevel || (target.practice && nextQuestion([target], progress)?.level) || "beginner");
    if (location.hash !== `#${id}`) location.hash = id;
    setView(id);
    mainRef.current?.scrollIntoView({ block: "start" });
  }

  function openDashboard() {
    history.pushState(null, "", location.pathname);
    setView("dashboard");
  }

  function openInEditor(target) {
    setActive(target);
    setCode(target ? target.question.starter : SCRATCHPAD_CODE);
    setResult(null);
    setVerdict(null);
    scrollToEditor.current = true;
  }

  function goTo(next) {
    openTopic(next.concept.id, next.level);
    openInEditor(next);
  }

  async function run() {
    if (running) return;
    setRunning("Starting Python…");
    setVerdict(null);
    try {
      setResult(await runPythonScript({ code, onStatus: setRunning }));
    } catch (err) {
      setResult({ output: "", error: `Couldn't start Python: ${err.message || err}` });
    } finally {
      setRunning("");
    }
  }

  async function check() {
    if (running || !active) return;
    const { concept: c, question } = active;
    setRunning("Checking…");
    setVerdict(null);
    try {
      const mine = await runPythonScript({ code, test: question.test, onStatus: setRunning });
      setResult(mine);
      let outcome;
      if (mine.error) {
        outcome = { pass: false, message: "Your code raised an error. Fix it, then check again." };
      } else if (question.open) {
        outcome = mine.testError ? { pass: false, message: mine.testError } : { pass: true, message: "All checks passed." };
      } else {
        const expected = await runPythonScript({ code: question.solution });
        outcome = { ...compareOutput(expected.output, mine.output), expected: expected.output };
        if (outcome.pass && mine.testError) outcome = { pass: false, message: mine.testError };
      }
      persist(recordCheck(progress, c, question, outcome.pass));
      setVerdict(outcome);
    } catch (err) {
      setResult({ output: "", error: `Couldn't start Python: ${err.message || err}` });
    } finally {
      setRunning("");
    }
  }

  function resetTopic(c) {
    if (!confirm(`Reset your progress on "${c.title}"? Passed questions and attempt counts are cleared.`)) return;
    persist(resetConcept(progress, c));
    setLevel("beginner");
    if (active?.concept.id === c.id) setVerdict(null);
  }

  function resetAll() {
    if (!confirm("Reset all your AI Engineer Journey progress? Every passed question and attempt count is cleared.")) return;
    persist({});
    setVerdict(null);
  }

  function onEditorKeyDown(e) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      active ? check() : run();
    } else if (e.key === "Tab" && !e.shiftKey) {
      // Python needs indentation; Shift+Tab still moves focus out of the editor.
      e.preventDefault();
      e.target.setRangeText("    ", e.target.selectionStart, e.target.selectionEnd, "end");
      setCode(e.target.value);
    }
  }

  const activeEntry = active && progress[questionKey(active.concept, active.question)];
  const nextAfterPass = active && (nextQuestion([active.concept], progress) || upNext);

  return (
    <div className="aj-page">
      <header className="aj-hero">
        <div className="aj-wrap aj-hero-grid">
          <div>
            <Link href="/" className="aj-back">← Back to portfolio</Link>
            <p className="aj-eyebrow">Learning in public</p>
            <h1>AI Engineer <span>Journey</span></h1>
            <p className="aj-lede">
              The core concepts of AI engineering, one day at a time. Every topic has beginner, intermediate
              and advanced assessments, graded in a real Python environment right here in your browser.
            </p>
            <dl className="aj-stats">
              <div><dt>Sections covered</dt><dd>{SECTIONS.length}</dd></div>
              <div><dt>Topics</dt><dd>{CONCEPTS.length}</dd></div>
              <div><dt>Assessments passed</dt><dd>{overall.passed}<small>/{TOTAL_QUESTIONS}</small></dd></div>
            </dl>
          </div>
          <aside className="aj-card aj-now">
            <p className="aj-eyebrow">Now studying</p>
            {COURSES.map((course) => (
              <div key={course.id}>
                <h2>{course.title}</h2>
                <p className="aj-muted">
                  by {course.provider} · <a href={course.url} target="_blank" rel="noreferrer">course ↗</a>
                </p>
                <ol className="aj-roadmap" aria-label={`${course.title} roadmap`}>
                  {course.sections.map((s) => <li key={s.id} className="is-done">{s.title}</li>)}
                  {course.upcoming.map((title) => <li key={title}>{title}</li>)}
                </ol>
              </div>
            ))}
            <p className="aj-eyebrow">Journey log</p>
            <ul className="aj-log">
              {LOG.map((entry) => (
                <li key={entry.text}><time dateTime={entry.date}>{entry.date}</time> {entry.text}</li>
              ))}
            </ul>
          </aside>
        </div>
      </header>

      {!concept ? (
        <main ref={mainRef} className="aj-wrap aj-dash">
          <section className="aj-card aj-overview" aria-labelledby="aj-overview-title">
            <div className="aj-overview-main">
              <p className="aj-eyebrow" id="aj-overview-title">Your dashboard</p>
              <p className="aj-big">
                {overall.passed} <span>of {TOTAL_QUESTIONS} assessments passed</span>
              </p>
              <Bar passed={overall.passed} total={TOTAL_QUESTIONS} />
              <dl className="aj-level-stats">
                {LEVELS.map(([key, label]) => (
                  <div key={key} className={`aj-level-stat aj-level-${key}`}>
                    <dt>{label}</dt>
                    <dd>{overall.byLevel[key].passed}/{overall.byLevel[key].total}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="aj-overview-actions">
              {upNext ? (
                <button type="button" className="btn btn-primary" onClick={() => goTo(upNext)}>
                  {overall.passed ? "Continue" : "Start"}: {upNext.question.title} ▸
                </button>
              ) : (
                <p className="aj-done">Every assessment passed. 🎉</p>
              )}
              {upNext && <p className="aj-muted aj-small">{upNext.concept.title} · {upNext.level}</p>}
              <button type="button" className="aj-link" onClick={resetAll} disabled={!Object.keys(progress).length}>
                Reset all progress
              </button>
            </div>
          </section>

          {SECTIONS.map((section) => {
            const practice = section.concepts.filter((c) => c.practice);
            const passed = practice.reduce((n, c) => n + conceptStats(c, progress).passed, 0);
            const total = practice.reduce((n, c) => n + conceptStats(c, {}).total, 0);
            return (
              <section key={section.id} className="aj-dash-section" aria-labelledby={`aj-sec-${section.id}`}>
                {COURSE_STARTING_AT.has(section.id) && (
                  <p className="aj-eyebrow aj-course-label">{COURSE_STARTING_AT.get(section.id).title}</p>
                )}
                <div className="aj-dash-head">
                  <h2 id={`aj-sec-${section.id}`}>{section.title}</h2>
                  <span className="aj-muted">{total ? `${passed}/${total} passed` : "Reading"}</span>
                </div>
                <div className="aj-topic-grid">
                  {section.concepts.map((c) => {
                    const s = conceptStats(c, progress);
                    const done = c.practice && s.passed === s.total;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        className={`aj-topic${c.practice ? "" : " is-reading"}${done ? " is-done" : ""}`}
                        onClick={() => openTopic(c.id)}
                      >
                        <span className="aj-topic-title">{c.title}{done && " ✓"}</span>
                        {c.practice ? (
                          <>
                            <Bar passed={s.passed} total={s.total} />
                            <span className="aj-topic-levels">
                              {LEVELS.map(([key, label]) => {
                                const open = isLevelUnlocked(c, key, progress);
                                return (
                                  <span key={key} className={`aj-chip${open ? "" : " is-locked"}`}>
                                    {open ? "" : "🔒 "}{label} {s.byLevel[key].passed}/{s.byLevel[key].total}
                                  </span>
                                );
                              })}
                            </span>
                          </>
                        ) : (
                          <span className="aj-muted aj-small">Reading</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </main>
      ) : (
        <main ref={mainRef} className="aj-wrap aj-layout">
          <nav className="aj-nav" aria-label="Topics">
            <button type="button" className="aj-link aj-nav-back" onClick={openDashboard}>← Dashboard</button>
            {SECTIONS.map((s) => (
              <div key={s.id}>
                {COURSE_STARTING_AT.has(s.id) && <p className="aj-eyebrow">{COURSE_STARTING_AT.get(s.id).title}</p>}
                <p className="aj-nav-section">{s.title}</p>
                <ul>
                  {s.concepts.map((c) => {
                    const st = conceptStats(c, progress);
                    return (
                      <li key={c.id}>
                        <button
                          type="button"
                          className="aj-nav-item"
                          aria-current={c.id === concept.id ? "true" : undefined}
                          onClick={() => openTopic(c.id)}
                        >
                          <span>{c.title}</span>
                          {c.practice
                            ? <span className={`aj-pill${st.passed === st.total ? " is-done" : ""}`}>{st.passed}/{st.total}</span>
                            : <span className="aj-pill aj-pill-muted">read</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <section className="aj-card aj-concept" aria-labelledby="aj-concept-title">
            <div className="aj-concept-head">
              <p className="aj-eyebrow">{concept.section}</p>
              {Object.keys(progress).some((key) => key.startsWith(`${concept.id}:`)) && (
                <button type="button" className="aj-link" onClick={() => resetTopic(concept)}>Reset topic</button>
              )}
            </div>
            <h2 id="aj-concept-title">{concept.title}</h2>
            <ul className="aj-points">
              {concept.points.map((p) => <li key={p}><Rich text={p} /></li>)}
            </ul>

            {concept.practice ? (
              <>
                <div className="aj-levels" role="tablist" aria-label="Difficulty">
                  {LEVELS.map(([key, label]) => {
                    const st = conceptStats(concept, progress).byLevel[key];
                    const open = isLevelUnlocked(concept, key, progress);
                    return (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={level === key}
                        className={`aj-level aj-level-${key}`}
                        onClick={() => setLevel(key)}
                      >
                        {open ? "" : "🔒 "}{label} <span className="aj-muted">{st.passed}/{st.total}</span>
                      </button>
                    );
                  })}
                </div>
                <div role="tabpanel">
                  {isLevelUnlocked(concept, level, progress) ? (
                    <ol className="aj-questions">
                      {concept.practice[level].map((q, i) => {
                        const entry = progress[questionKey(concept, q)];
                        const inEditor = active?.question === q;
                        return (
                          <li key={q.title} className={`aj-question${inEditor ? " is-active" : ""}${entry?.passed ? " is-passed" : ""}`}>
                            <div className="aj-question-head">
                              <h3>{i + 1}. {q.title}</h3>
                              <span className={`aj-status${entry?.passed ? " is-passed" : ""}`}>
                                {entry?.passed ? "✓ Passed" : entry ? `${entry.attempts} check${entry.attempts === 1 ? "" : "s"}` : "New"}
                              </span>
                            </div>
                            <p><Rich text={q.prompt} /></p>
                            <button type="button" className="btn btn-primary aj-btn-sm" onClick={() => openInEditor({ concept, question: q })}>
                              {inEditor ? "In the editor ✓" : entry?.passed ? "Practise again ▸" : "Start assessment ▸"}
                            </button>
                            {canSeeSolution(progress, concept, q) ? (
                              <details className="aj-solution">
                                <summary>Show solution</summary>
                                <pre className="aj-code">{q.solution}</pre>
                              </details>
                            ) : (
                              <p className="aj-muted aj-small aj-solution">
                                Solution unlocks when you pass, or after {SOLUTION_AFTER_FAILS} checks ({entry?.attempts || 0}/{SOLUTION_AFTER_FAILS}).
                              </p>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  ) : (
                    <p className="aj-note">
                      🔒 Pass all 3 {LEVELS[LEVELS.findIndex(([key]) => key === level) - 1][1]} questions to unlock this level.
                    </p>
                  )}
                </div>
              </>
            ) : (
              <p className="aj-note">Reading lesson: nothing to code here. Pick a topic with assessments to practise.</p>
            )}
          </section>

          <section ref={playgroundRef} className="aj-card aj-playground" aria-labelledby="aj-play-title">
            <div className="aj-play-head">
              <div>
                <p className="aj-eyebrow">{active ? `${active.concept.title} · assessment` : "Python 3.12 · runs in your browser"}</p>
                <h2 id="aj-play-title">{active ? active.question.title : "Scratchpad"}</h2>
              </div>
              {active && (
                <button type="button" className="aj-link" onClick={() => openInEditor(null)}>Scratchpad</button>
              )}
            </div>
            {active && <p className="aj-play-prompt"><Rich text={active.question.prompt} /></p>}
            <textarea
              ref={editorRef}
              className="aj-editor"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={onEditorKeyDown}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              rows={14}
              aria-label="Python code editor"
            />
            <div className="aj-play-actions">
              {active && (
                <button type="button" className="btn btn-primary" onClick={check} disabled={!!running}>
                  {running || "Check answer ✓"}
                </button>
              )}
              <button type="button" className={`btn ${active ? "btn-outline" : "btn-primary"}`} onClick={run} disabled={!!running}>
                {!active && running ? running : "Run ▸"}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => { setCode(active ? active.question.starter : SCRATCHPAD_CODE); setResult(null); setVerdict(null); }}
              >
                Reset code
              </button>
              <span className="aj-hint">
                Ctrl+Enter {active ? "checks" : "runs"} · Tab indents · Shift+Tab leaves the editor
              </span>
            </div>

            <div aria-live="polite">
              {verdict && (
                <div className={`aj-verdict${verdict.pass ? " is-pass" : " is-fail"}`}>
                  <p>
                    <strong>{verdict.pass ? "✓ Passed." : "✗ Not yet."}</strong> {verdict.message}
                  </p>
                  {verdict.pass && nextAfterPass && (
                    <button type="button" className="btn btn-primary aj-btn-sm" onClick={() => goTo(nextAfterPass)}>
                      Next: {nextAfterPass.question.title} ▸
                    </button>
                  )}
                  {!verdict.pass && verdict.expected && (
                    <>
                      <p className="aj-eyebrow">Expected output</p>
                      <pre className="aj-code">{verdict.expected}</pre>
                    </>
                  )}
                  {!verdict.pass && activeEntry && !activeEntry.passed && activeEntry.attempts >= SOLUTION_AFTER_FAILS && (
                    <p className="aj-small">The solution is now unlocked under this question.</p>
                  )}
                </div>
              )}
            </div>

            <div className="aj-output" aria-live="polite">
              <p className="aj-eyebrow">Output</p>
              {result ? (
                <pre>
                  {result.output}
                  {result.error && <span className="aj-error">{result.error}</span>}
                  {!result.output && !result.error && <span className="aj-muted">(no output: did you print() it?)</span>}
                </pre>
              ) : (
                <pre className="aj-muted">Run your code to see its output. The first run downloads Python (a few MB, cached after).</pre>
              )}
            </div>
          </section>
        </main>
      )}
    </div>
  );
}

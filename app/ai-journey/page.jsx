"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { COURSE, LOG, SECTIONS, UPCOMING } from "../../data/aiJourney";
import { runPythonScript } from "../../lib/pyRunner";
import "./journey.css";

const LEVELS = [
  ["beginner", "Beginner"],
  ["intermediate", "Intermediate"],
  ["advanced", "Advanced"],
];

const SCRATCHPAD = {
  title: "Scratchpad",
  starter: '# Try anything here, then press Run (or Ctrl+Enter)\nprint("Hello from Python in your browser!")',
};

const CONCEPTS = SECTIONS.flatMap((s) => s.concepts.map((c) => ({ ...c, section: s.title })));
const questionCount = (c) => (c.practice ? LEVELS.reduce((n, [key]) => n + c.practice[key].length, 0) : 0);
const TOTAL_QUESTIONS = CONCEPTS.reduce((n, c) => n + questionCount(c), 0);

// Backtick-quoted spans in curriculum text render as inline code.
function Rich({ text }) {
  return text.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part));
}

export default function AIJourneyPage() {
  const [conceptId, setConceptId] = useState(CONCEPTS.find((c) => c.practice).id);
  const [level, setLevel] = useState("beginner");
  const [active, setActive] = useState(SCRATCHPAD);
  const [code, setCode] = useState(SCRATCHPAD.starter);
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState("");
  const playgroundRef = useRef(null);
  const editorRef = useRef(null);

  const concept = CONCEPTS.find((c) => c.id === conceptId);

  function openInEditor(question) {
    setActive(question);
    setCode(question.starter);
    setResult(null);
    playgroundRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    editorRef.current?.focus({ preventScroll: true });
  }

  async function run() {
    if (running) return;
    setRunning("Starting Python…");
    try {
      setResult(await runPythonScript({ code, onStatus: setRunning }));
    } catch (err) {
      setResult({ output: "", error: `Couldn't start Python: ${err.message || err}` });
    } finally {
      setRunning("");
    }
  }

  function onEditorKeyDown(e) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      run();
    } else if (e.key === "Tab" && !e.shiftKey) {
      // Python needs indentation; Shift+Tab still moves focus out of the editor.
      e.preventDefault();
      e.target.setRangeText("    ", e.target.selectionStart, e.target.selectionEnd, "end");
      setCode(e.target.value);
    }
  }

  return (
    <div className="aj-page">
      <header className="aj-hero">
        <div className="aj-wrap aj-hero-grid">
          <div>
            <Link href="/" className="aj-back">← Back to portfolio</Link>
            <p className="aj-eyebrow">Learning in public</p>
            <h1>AI Engineer <span>Journey</span></h1>
            <p className="aj-lede">
              The core concepts of AI engineering, one day at a time. Every topic gets beginner,
              intermediate and advanced practice that runs in a real Python environment, right here
              in your browser.
            </p>
            <dl className="aj-stats">
              <div><dt>Sections covered</dt><dd>{SECTIONS.length}</dd></div>
              <div><dt>Topics</dt><dd>{CONCEPTS.length}</dd></div>
              <div><dt>Practice questions</dt><dd>{TOTAL_QUESTIONS}</dd></div>
            </dl>
          </div>
          <aside className="aj-card aj-now">
            <p className="aj-eyebrow">Now studying</p>
            <h2>{COURSE.title}</h2>
            <p className="aj-muted">
              by {COURSE.provider} · <a href={COURSE.url} target="_blank" rel="noreferrer">course site ↗</a>
            </p>
            <ol className="aj-roadmap" aria-label="Course roadmap">
              {SECTIONS.map((s) => <li key={s.id} className="is-done">{s.title}</li>)}
              {UPCOMING.map((title) => <li key={title}>{title}</li>)}
            </ol>
            <p className="aj-eyebrow">Journey log</p>
            <ul className="aj-log">
              {LOG.map((entry) => (
                <li key={entry.date}><time dateTime={entry.date}>{entry.date}</time> {entry.text}</li>
              ))}
            </ul>
          </aside>
        </div>
      </header>

      <main className="aj-wrap aj-layout">
        <nav className="aj-nav" aria-label="Topics">
          {SECTIONS.map((s) => (
            <div key={s.id}>
              <p className="aj-nav-section">{s.title}</p>
              <ul>
                {s.concepts.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      className="aj-nav-item"
                      aria-current={c.id === conceptId ? "true" : undefined}
                      onClick={() => { setConceptId(c.id); setLevel("beginner"); }}
                    >
                      <span>{c.title}</span>
                      {c.practice
                        ? <span className="aj-pill">{questionCount(c)} Q</span>
                        : <span className="aj-pill aj-pill-muted">read</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <section className="aj-card aj-concept" aria-labelledby="aj-concept-title">
          <p className="aj-eyebrow">{concept.section}</p>
          <h2 id="aj-concept-title">{concept.title}</h2>
          <ul className="aj-points">
            {concept.points.map((p) => <li key={p}><Rich text={p} /></li>)}
          </ul>

          {concept.practice ? (
            <>
              <div className="aj-levels" role="tablist" aria-label="Difficulty">
                {LEVELS.map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={level === key}
                    className={`aj-level aj-level-${key}`}
                    onClick={() => setLevel(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <ol className="aj-questions" role="tabpanel">
                {concept.practice[level].map((q, i) => (
                  <li key={q.title} className={`aj-question ${active === q ? "is-active" : ""}`}>
                    <h3>{i + 1}. {q.title}</h3>
                    <p><Rich text={q.prompt} /></p>
                    <button type="button" className="btn btn-primary aj-btn-sm" onClick={() => openInEditor(q)}>
                      {active === q ? "In the editor ✓" : "Practice in Python ▸"}
                    </button>
                    <details className="aj-solution">
                      <summary>Show solution</summary>
                      <pre className="aj-code">{q.solution}</pre>
                    </details>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <p className="aj-note">
              Reading lesson: nothing to code here. Pick a topic marked <strong>Q</strong> to practise.
            </p>
          )}
        </section>

        <section ref={playgroundRef} className="aj-card aj-playground" aria-labelledby="aj-play-title">
          <div className="aj-play-head">
            <div>
              <p className="aj-eyebrow">Python 3.12 · runs in your browser</p>
              <h2 id="aj-play-title">{active.title}</h2>
            </div>
            {active !== SCRATCHPAD && (
              <button type="button" className="aj-link" onClick={() => openInEditor(SCRATCHPAD)}>Scratchpad</button>
            )}
          </div>
          {active.prompt && <p className="aj-play-prompt"><Rich text={active.prompt} /></p>}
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
            <button type="button" className="btn btn-primary" onClick={run} disabled={!!running}>
              {running || "Run ▸"}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => { setCode(active.starter); setResult(null); }}>
              Reset
            </button>
            <span className="aj-hint">Ctrl+Enter runs · Tab indents · Shift+Tab leaves the editor</span>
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
    </div>
  );
}

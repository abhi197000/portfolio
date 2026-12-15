const PYODIDE_VERSION = "0.26.4";
const PYODIDE_CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

let pyodidePromise = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

async function getPyodide(onStatus) {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      onStatus?.("Loading Python runtime…");
      await loadScript(`${PYODIDE_CDN}pyodide.js`);
      const pyodide = await window.loadPyodide({ indexURL: PYODIDE_CDN });
      onStatus?.("Loading pandas…");
      await pyodide.loadPackage(["pandas", "numpy"]);
      return pyodide;
    })();
  }
  return pyodidePromise;
}

const RUN_TIMEOUT_MS = 5000;
let worker = null;
let workerReady = null;

function startWorker() {
  worker = new Worker("/py-worker.js");
  workerReady = new Promise((resolve, reject) => {
    worker.onmessage = ({ data }) => (data.ready ? resolve() : reject(new Error(data.loadError)));
    worker.onerror = (e) => reject(new Error(e.message || "The Python runtime failed to start"));
  });
}

function stopWorker() {
  worker?.terminate();
  worker = null;
}

/**
 * Runs a Python script in a Web Worker and returns what it printed:
 * { output, error, testError }. Each run gets a fresh namespace and an empty
 * working folder; packages like pandas download the first time they're imported.
 * `test` (optional) runs afterwards in the same namespace, with __output__ and
 * __source__ set and __rerun__(name=value) available; a failing assert becomes
 * testError. A run longer than 5s is killed and the next run starts a new worker.
 */
export async function runPythonScript({ code, test, onStatus }) {
  if (!worker) {
    onStatus?.("Loading Python runtime…");
    startWorker();
  }
  try {
    await workerReady;
  } catch (err) {
    stopWorker();
    throw err;
  }
  onStatus?.("Running…");
  return new Promise((resolve) => {
    let timer;
    worker.onmessage = ({ data }) => {
      if (data.status) return onStatus?.(data.status); // e.g. "Loading pandas, numpy…"
      if (data.started) {
        // Package downloads happen before "started", so only the code itself is timed.
        timer = setTimeout(() => {
          stopWorker();
          resolve({ output: "", error: `Stopped after ${RUN_TIMEOUT_MS / 1000} seconds. Is there a loop that never ends?`, testError: null });
        }, RUN_TIMEOUT_MS);
        return;
      }
      clearTimeout(timer);
      resolve(data);
    };
    worker.postMessage({ code, test });
  });
}

/**
 * Runs a user's Python/pandas snippet against DataFrames built from the
 * question's seed_data. Executes entirely client-side via Pyodide (WASM) —
 * nothing reaches a server. The snippet must assign its answer to `result`
 * (a DataFrame or something json_normalize-able).
 */
export async function runPythonCode({ seedData, code, onStatus }) {
  const pyodide = await getPyodide(onStatus);

  pyodide.globals.set("__seed_data__", pyodide.toPy(seedData || {}));

  const preamble = `
import pandas as pd
import numpy as np
import json as __json

for __name, __rows in __seed_data__.items():
    globals()[__name] = pd.DataFrame(__rows)
`;

  await pyodide.runPythonAsync(preamble);
  await pyodide.runPythonAsync(code);

  // pandas' own to_json (not Python's json.dumps) is used for DataFrame/Series
  // results because it correctly serializes NaN/NaT as JSON null — plain
  // json.dumps emits a literal NaN token, which is invalid JSON and breaks
  // JSON.parse on the JS side (matters for any left-join-with-missing-values
  // question, e.g. reorder-trigger-date).
  const extractor = `
import pandas as __pd
if isinstance(result, __pd.DataFrame):
    __json_str = result.to_json(orient="records", date_format="iso")
elif isinstance(result, __pd.Series):
    __json_str = result.reset_index().to_json(orient="records", date_format="iso")
elif result is None:
    __json_str = "[]"
else:
    __json_str = __json.dumps(result, default=str)
__json_str
`;
  const jsonStr = await pyodide.runPythonAsync(extractor);
  return JSON.parse(jsonStr);
}

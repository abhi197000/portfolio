const PYODIDE_VERSION = "0.26.4";
const PYODIDE_CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

let pyodidePromise = null;
let pandasPromise = null;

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
      return window.loadPyodide({ indexURL: PYODIDE_CDN });
    })();
  }
  return pyodidePromise;
}

// pandas is a large download, so only the DataFrame runner pays for it.
async function getPandasPyodide(onStatus) {
  const pyodide = await getPyodide(onStatus);
  if (!pandasPromise) {
    onStatus?.("Loading pandas…");
    pandasPromise = pyodide.loadPackage(["pandas", "numpy"]);
  }
  await pandasPromise;
  return pyodide;
}

// Pyodide puts its own frames on top of the traceback; start at the learner's code.
function cleanTraceback(message) {
  const lines = message.split("\n");
  const start = lines.findIndex((line) => line.includes('File "<exec>"'));
  return start < 0 ? message : ["Traceback (most recent call last):", ...lines.slice(start)].join("\n");
}

/**
 * Runs a plain Python script (no pandas) and returns everything it printed.
 * Each run gets a fresh namespace, so variables never leak between runs.
 * shortcut: runs on the main thread, so an infinite loop freezes the tab;
 * move to a Web Worker with an interrupt buffer once loops are practised.
 */
export async function runPythonScript({ code, onStatus }) {
  const pyodide = await getPyodide(onStatus);
  onStatus?.("Running…");
  const decoder = new TextDecoder();
  let output = "";
  const write = (bytes) => {
    output += decoder.decode(bytes, { stream: true });
    return bytes.length;
  };
  pyodide.setStdout({ write });
  pyodide.setStderr({ write });
  const scope = pyodide.globals.get("dict")();
  scope.set("__name__", "__main__");
  try {
    await pyodide.runPythonAsync(code, { globals: scope });
    return { output, error: null };
  } catch (err) {
    return { output, error: cleanTraceback(String(err.message || err)) };
  } finally {
    scope.destroy();
    pyodide.setStdout();
    pyodide.setStderr();
  }
}

/**
 * Runs a user's Python/pandas snippet against DataFrames built from the
 * question's seed_data. Executes entirely client-side via Pyodide (WASM) —
 * nothing reaches a server. The snippet must assign its answer to `result`
 * (a DataFrame or something json_normalize-able).
 */
export async function runPythonCode({ seedData, code, onStatus }) {
  const pyodide = await getPandasPyodide(onStatus);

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

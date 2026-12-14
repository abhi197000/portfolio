// Runs AI Engineer Journey code off the main thread, so a loop that never ends
// can be stopped: the page terminates this worker on timeout (lib/pyRunner.js).
const PYODIDE_CDN = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
importScripts(`${PYODIDE_CDN}pyodide.js`);

const ready = loadPyodide({ indexURL: PYODIDE_CDN });
ready.then(
  () => self.postMessage({ ready: true }),
  (err) => self.postMessage({ loadError: `Couldn't load Python: ${err.message || err}` })
);

// Available to assessment tests: re-run the learner's code with other starting
// values, e.g. __rerun__(age=15), and get back what it printed.
const TEST_HELPERS = `
def __rerun__(**values):
    import contextlib, io, re
    source = __source__
    for name, value in values.items():
        source, found = re.subn(rf"^{name}\\s*=.*$", f"{name} = {value!r}", source, count=1, flags=re.M)
        assert found, f"Keep the line that sets {name}"
    printed = io.StringIO()
    with contextlib.redirect_stdout(printed):
        exec(source, {"__name__": "__main__"})
    return printed.getvalue().strip()
`;

// Pyodide puts its own frames on top of the traceback; start at the learner's code.
function cleanTraceback(message) {
  const lines = message.split("\n");
  const start = lines.findIndex((line) => line.includes('File "<exec>"'));
  return start < 0 ? message : ["Traceback (most recent call last):", ...lines.slice(start)].join("\n");
}

self.onmessage = async ({ data: { code, test } }) => {
  const py = await ready;
  const decoder = new TextDecoder();
  let output = "";
  const write = (bytes) => {
    output += decoder.decode(bytes, { stream: true });
    return bytes.length;
  };
  py.setStdout({ write });
  py.setStderr({ write });
  py.setStdin({ error: true }); // no keyboard in a worker: input() raises instead of hanging
  const scope = py.globals.get("dict")();
  scope.set("__name__", "__main__");
  const result = { output: "", error: null, testError: null };
  try {
    await py.runPythonAsync(code, { globals: scope });
  } catch (err) {
    result.error = cleanTraceback(String(err.message || err));
  }
  result.output = output;
  if (test && !result.error) {
    scope.set("__output__", output);
    scope.set("__source__", code);
    try {
      await py.runPythonAsync(TEST_HELPERS + test, { globals: scope });
    } catch (err) {
      const last = String(err.message || err).trim().split("\n").pop();
      result.testError = last.replace(/^AssertionError:\s*/, "") || "A check failed.";
    }
  }
  scope.destroy();
  self.postMessage(result);
};

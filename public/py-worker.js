// Runs AI Engineer Journey code off the main thread, so a loop that never ends
// can be stopped: the page terminates this worker on timeout (lib/pyRunner.js).
const PYODIDE_CDN = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
importScripts(`${PYODIDE_CDN}pyodide.js`);

const ready = loadPyodide({ indexURL: PYODIDE_CDN }).then((py) => {
  py.runPython("import sys\n__start_path__ = list(sys.path)");
  return py;
});
ready.then(
  () => self.postMessage({ ready: true }),
  (err) => self.postMessage({ loadError: `Couldn't load Python: ${err.message || err}` })
);

// Available to assessment tests: re-run the learner's code with other starting
// values, e.g. __rerun__(age=15), and get back what it printed; or call one of
// their functions, e.g. __printed__(greet, "Zoe"), and get back what it printed.
const TEST_HELPERS = `
def __printed__(function, *args, **kwargs):
    import contextlib, io
    printed = io.StringIO()
    with contextlib.redirect_stdout(printed):
        function(*args, **kwargs)
    return printed.getvalue().strip()

def __rerun__(**values):
    import contextlib, io, re
    source = __source__
    for name, value in values.items():
        # A function replacement, so backslashes in the value aren't read as regex escapes.
        source, found = re.subn(rf"^{name}\\s*=.*$", lambda _: f"{name} = {value!r}", source, count=1, flags=re.M)
        assert found, f"Keep the line that sets {name}"
    printed = io.StringIO()
    with contextlib.redirect_stdout(printed):
        exec(source, {"__name__": "__main__"})
    return printed.getvalue().strip()
`;

// Each run starts in an empty folder, like a fresh project, and forgets modules
// and sys.path entries from earlier runs, so file and import questions can't pass
// on leftovers. The folder is also on sys.path, as a script's own folder is.
const FRESH_RUN = `
import importlib, os, sys, tempfile
for _name, _module in list(sys.modules.items()):
    try:  # __path__ covers package folders without an __init__.py
        _paths = [getattr(_module, "__file__", None) or ""] + list(getattr(_module, "__path__", None) or [])
    except Exception:
        continue
    if any(str(_path).startswith("/tmp/") for _path in _paths):
        del sys.modules[_name]
os.chdir(tempfile.mkdtemp())
sys.path[:] = [os.getcwd()] + __start_path__
sys.path_importer_cache.clear()
importlib.invalidate_caches()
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
    // Downloads packages such as pandas the first time code imports them.
    await py.loadPackagesFromImports(code, { messageCallback: (status) => self.postMessage({ status }) });
    // pandas and scikit-learn take seconds to import the first time, so import them
    // before the time limit starts. pandas warns about pyarrow only on that first
    // import, which would make the learner's output differ from the solution's.
    const slow = [...new Set(code.match(/\b(?:pandas|sklearn(?:\.\w+)*)\b/g))];
    if (slow.length) {
      py.runPython(`import warnings\nwarnings.filterwarnings("ignore", message=r"\\s*Pyarrow")\nimport ${slow.join(", ")}`);
    }
  } catch {
    // Unparseable code or a failed download: running it reports the real error.
  }
  self.postMessage({ started: true }); // the page's time limit starts now
  try {
    py.runPython(FRESH_RUN);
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
      result.testError = last.replace(/^AssertionError:?\s*/, "") || "A check failed.";
    }
  }
  scope.destroy();
  self.postMessage(result);
};

// AI Engineer Journey: what has been studied so far, plus practice sets.
// To add a day: append to LOG, add/extend a section in its course's sections
// (COURSES, at the end), and move the topic out of that course's `upcoming`.
// A concept without `practice` is shown as reading only.
// Each practice level holds 3 questions: { title, prompt, starter, solution, test?, open? }.
// A question passes when the learner's code runs, prints the same output as the
// solution (skipped when `open`), and its `test` asserts hold. Tests run after the
// learner's code with __source__ (their code), __output__ (what it printed),
// __rerun__(name=value) (re-run their code with another starting value) and
// __printed__(function, *args) (what calling one of their functions prints).
// Each run starts in an empty folder, so file exercises create what they need;
// pandas and scikit-learn work (they download on first import). There is no network.
// Titles are progress keys: don't rename one that learners may have passed.
// Backticks inside prompt/points render as inline code. Run `npm run journey:check`.

// Python source is written with String.raw so "\n" stays a Python escape.
const py = (strings, ...values) => String.raw(strings, ...values).replace(/^\n/, "");
const all = (...tests) => tests.join("\n");

// Checks shared by several questions.
const CHECK = {
  comment: py`assert "#" in __source__, "Add a # comment that explains it"`,
  noSemicolons: py`assert ";" not in __source__, "One statement per line: remove the semicolons"`,
  shortLines: py`assert max(len(line) for line in __source__.splitlines()) <= 79, "Keep every line at most 79 characters"`,
  fourSpaces: py`
assert "\t" not in __source__, "Indent with spaces, not tabs"
assert all((len(l) - len(l.lstrip(" "))) % 4 == 0 for l in __source__.splitlines()), "Indent each level with exactly 4 spaces"`,
  spacing: py`
import re
assert not re.search(r"\w[=+*/-]\w", __source__), "Put spaces around operators like = + - * /"
assert not re.search(r",\S", __source__), "Put a space after each comma"`,
  uses: (snippet, hint) => `assert ${JSON.stringify(snippet)} in __source__, ${JSON.stringify(hint)}`,
  avoids: (snippet, hint) => `assert ${JSON.stringify(snippet)} not in __source__, ${JSON.stringify(hint)}`,
  defines: (name) => `assert callable(globals().get(${JSON.stringify(name)})), ${JSON.stringify(`Define ${name}`)}`,
  model: (name, type) =>
    `assert type(globals().get(${JSON.stringify(name)})).__name__ == ${JSON.stringify(type)}, ${JSON.stringify(`Store your ${type} in ${name}`)}`,
};

// Setup code shared by Building Programs exercises. A "$" before "{" is written
// ${"$"} so JavaScript doesn't read it as a template placeholder.
const SALES_SETUP = py`
import os

# Setup: the course's sales data in data/sales.csv (leave this part as is)
os.makedirs("data", exist_ok=True)
with open("data/sales.csv", "w") as f:
    f.write("""date,product,quantity,price
2024-01-01,Laptop,2,999.99
2024-01-01,Mouse,5,29.99
2024-01-02,Keyboard,3,79.99
2024-01-02,Monitor,1,299.99
2024-01-03,Laptop,1,999.99
2024-01-03,Mouse,10,29.99
2024-01-04,Keyboard,2,79.99
2024-01-05,Monitor,2,299.99
""")
`;

const HELPERS_SETUP = py`
# Setup: helpers.py next to this script (leave this part as is)
with open("helpers.py", "w") as f:
    f.write('''def calculate_total(quantity, price):
    """Calculate total for a single item"""
    return quantity * price


def format_currency(amount):
    """Format number as currency"""
    return f"${"$"}{amount:,.2f}"
''')
`;

const WEATHER_DAILY = py`
import pandas as pd

# Daily weather from the API, already parsed (leave this part as is)
daily = {
    "time": ["2024-01-08", "2024-01-09", "2024-01-10", "2024-01-11", "2024-01-12"],
    "temperature_2m_max": [12.3, 11.8, 13.5, 9.6, 10.4],
    "temperature_2m_min": [5.1, 4.2, 6.0, 3.5, 2.9],
}
`;

const WEATHER_DF = py`${WEATHER_DAILY}df = pd.DataFrame({
    "date": daily["time"],
    "max_temp": daily["temperature_2m_max"],
    "min_temp": daily["temperature_2m_min"],
})
`;

// Setup code for Machine Learning for Everybody: small, seeded stand-ins for the
// course's three UCI datasets (MAGIC telescope, Seoul bikes, wheat seeds), so every
// run sees the same rows. The course downloads the real files; there's no network here.
const MAGIC_SETUP = py`
import numpy as np
import pandas as pd

# Setup: 300 telescope events shaped like the course's MAGIC data (leave as is)
rng = np.random.default_rng(42)
gamma = rng.random(300) < 0.65
df = pd.DataFrame({
    "fLength": np.where(gamma, rng.normal(35, 12, 300), rng.normal(60, 30, 300)),
    "fWidth": np.where(gamma, rng.normal(14, 5, 300), rng.normal(24, 12, 300)),
    "fSize": np.where(gamma, rng.normal(2.7, 0.4, 300), rng.normal(2.9, 0.5, 300)),
    "fAlpha": np.where(gamma, rng.exponential(15, 300), rng.uniform(0, 90, 300)),
    "fDist": np.where(gamma, rng.normal(180, 60, 300), rng.normal(210, 80, 300)),
}).clip(lower=0).round(2)
df["class"] = np.where(gamma, "g", "h")
`;

const MAGIC_SPLIT = py`${MAGIC_SETUP}
# Setup: gammas as 1, shuffle and split 60/20/20 (leave as is)
df["class"] = (df["class"] == "g").astype(int)
df = df.sample(frac=1, random_state=0)
train, valid, test = df.iloc[:180], df.iloc[180:240], df.iloc[240:]
`;

// Where the course's Preparing data ends: scaled features, ready for a model.
const MAGIC_READY = py`${MAGIC_SPLIT}
# Setup: scale the features, learning the scale from train (leave as is)
from sklearn.preprocessing import StandardScaler

scaler = StandardScaler().fit(train.iloc[:, :-1])
X_train, y_train = scaler.transform(train.iloc[:, :-1]), train["class"].values
X_valid, y_valid = scaler.transform(valid.iloc[:, :-1]), valid["class"].values
X_test, y_test = scaler.transform(test.iloc[:, :-1]), test["class"].values
`;

const BIKES_SETUP = py`
import numpy as np
import pandas as pd

# Setup: 600 hourly bike rentals shaped like the course's Seoul data (leave as is)
rng = np.random.default_rng(7)
temp = rng.uniform(-10, 35, 600)
humidity = rng.uniform(20, 95, 600)
radiation = rng.uniform(0, 3, 600)
rain = np.where(rng.random(600) < 0.15, rng.exponential(3, 600), 0)
functional = np.where(rng.random(600) < 0.95, "Yes", "No")
bikes = 400 + 30 * temp - 4 * humidity + 150 * radiation - 80 * rain
bikes = bikes + rng.normal(0, 150, 600)
df = pd.DataFrame({
    "bike_count": np.where(functional == "Yes", bikes.clip(0), 0).round(),
    "hour": np.tile([8, 12, 18], 200),
    "temp": temp,
    "humidity": humidity,
    "wind": rng.uniform(0, 5, 600),
    "visibility": rng.uniform(300, 2000, 600),
    "dew_pt_temp": temp - (100 - humidity) / 5,
    "radiation": radiation,
    "rain": rain,
    "snow": np.where(temp < 0, rng.uniform(0, 2, 600), 0),
    "functional": functional,
}).round(1)
`;

const BIKES_READY = py`${BIKES_SETUP}
# Setup: noon only, drop weak columns, shuffle, split 60/20/20 (leave as is)
df = df[df["hour"] == 12].drop(columns=["hour", "wind", "visibility", "functional"])
df = df.sample(frac=1, random_state=0)
train, valid, test = df.iloc[:120], df.iloc[120:160], df.iloc[160:]
`;

const BIKES_SCALED = py`${BIKES_READY}
# Setup: scaled features for gradient-based models (leave as is)
from sklearn.preprocessing import StandardScaler

features = [c for c in df.columns if c != "bike_count"]
scaler = StandardScaler().fit(train[features])
X_train, y_train = scaler.transform(train[features]), train["bike_count"].values
X_valid, y_valid = scaler.transform(valid[features]), valid["bike_count"].values
X_test, y_test = scaler.transform(test[features]), test["bike_count"].values
`;

const SEEDS_SETUP = py`
import numpy as np
import pandas as pd

# Setup: 210 wheat kernels shaped like the course's seeds data (leave as is)
rng = np.random.default_rng(3)
cols = ["area", "perimeter", "compactness", "length", "width",
        "asymmetry", "groove"]
means = [
    [14.3, 14.3, 0.880, 5.51, 3.24, 2.67, 5.09],  # class 1: Kama
    [18.3, 16.1, 0.884, 6.15, 3.68, 3.64, 6.02],  # class 2: Rosa
    [11.9, 13.2, 0.849, 5.23, 2.85, 4.79, 5.12],  # class 3: Canadian
]
spread = [1.2, 0.6, 0.02, 0.23, 0.18, 1.2, 0.25]
rows = np.vstack([rng.normal(m, spread, (70, 7)) for m in means])
df = pd.DataFrame(rows, columns=cols).round(3)
df["class"] = np.repeat([1, 2, 3], 70)
`;

export const LOG = [
  {
    date: "2026-12-14",
    text: "Started Python for AI (Datalumina): Introduction, Getting Started and Python Basics.",
  },
  {
    date: "2026-12-14",
    text: "Added Control Flow (if statements, loops) and Data Structures (lists, dictionaries, tuples, sets). Every question is now a graded assessment.",
  },
  {
    date: "2026-12-14",
    text: "Added Building Programs: Functions, External tools & APIs, Practical Python, Error handling and Classes. The editor now runs pandas and works with files.",
  },
  {
    date: "2026-12-15",
    text: "Started Machine Learning for Everybody (freeCodeCamp): ML foundations, classification (KNN, naive Bayes, logistic regression, SVM, neural networks), regression, k-means and PCA. The editor now runs scikit-learn.",
  },
];

const PYTHON_SECTIONS = [
  {
    id: "introduction",
    title: "Introduction",
    concepts: [
      {
        id: "course-welcome",
        title: "Course welcome",
        points: [
          "A beginner course for AI development that pairs a YouTube series with a written handbook.",
          "The path: VS Code and Git, then Python fundamentals, APIs, and finally building AI agents.",
          "No prior programming experience is assumed.",
        ],
      },
      {
        id: "is-this-for-you",
        title: "Is this for you?",
        points: [
          "Check that the course's end goal (building AI applications) matches yours before investing the hours.",
          "Built for complete beginners heading towards AI engineering.",
        ],
      },
      {
        id: "how-to-follow",
        title: "How to follow this course",
        points: [
          "Every lesson follows the same rhythm: What is it? → See it in action → Try it yourself → Common mistakes.",
          "Type every example yourself instead of copy-pasting. The practice sets on this page extend the Try it yourself step.",
        ],
      },
      {
        id: "why-python",
        title: "Why Python",
        points: [
          "Readable, beginner-friendly syntax.",
          "The default language of AI and data: model SDKs and data libraries ship for Python first.",
          "A huge package ecosystem, one `pip install` away.",
        ],
      },
      {
        id: "ai-assistants",
        title: "AI assistants",
        points: [
          "Use AI tools to explain concepts and errors. Paste the full error message, not a paraphrase.",
          "Ask why something works, not just for the fix, so the concept sticks.",
        ],
      },
    ],
  },
  {
    id: "getting-started",
    title: "Getting Started",
    concepts: [
      {
        id: "what-is-python",
        title: "What is Python",
        points: [
          "A general-purpose, interpreted language: you write a `.py` file and the Python interpreter runs it top to bottom.",
        ],
      },
      {
        id: "installing-python",
        title: "Installing Python (Windows · macOS · Linux)",
        points: [
          "Install a current Python 3 release. On Windows, tick Add python.exe to PATH in the installer.",
          "Check it worked with `python --version` (`python3 --version` on macOS/Linux).",
        ],
      },
      {
        id: "vs-code",
        title: "Why & how to install VS Code",
        points: [
          "A free editor with a first-class Python extension: run, debug, lint and format in one place.",
          "Install VS Code, then the Python extension from the Extensions panel.",
        ],
      },
      {
        id: "creating-projects",
        title: "Creating projects",
        points: [
          "One folder per project. Open the folder in VS Code (File → Open Folder).",
          "Keep the code, data and virtual environment for that project together inside it.",
        ],
      },
      {
        id: "course-resources",
        title: "Course resources",
        points: ["Templates, files and cheat sheets that accompany the lessons."],
      },
      {
        id: "first-program",
        title: "First Python file & Interactive Python",
        points: [
          "`print()` writes text to the screen. Run a file with `python main.py`.",
          "Interactive Python (Shift+Enter in VS Code) runs one piece at a time and echoes the value of the last expression.",
          "A script only shows what you explicitly `print()`.",
        ],
        practice: {
          beginner: [
            {
              title: "Hello, AI Engineer",
              prompt: "Write a program that prints exactly: `Hello, AI Engineer!`",
              starter: py`
# Print the greeting below
`,
              solution: py`
print("Hello, AI Engineer!")`,
            },
            {
              title: "Three lines about you",
              prompt: "Print three lines (your name, what you are learning, and your goal) using three `print()` calls.",
              starter: py`
# One print() per line
`,
              solution: py`
print("Name: Ada")
print("Learning: Python for AI")
print("Goal: become an AI engineer")`,
              open: true,
              test: py`
assert len(__output__.strip().splitlines()) == 3, "Print exactly three lines"
assert __source__.count("print(") == 3, "Use three print() calls"`,
            },
            {
              title: "print() takes many values",
              prompt: "`print(\"Python\", \"for\", \"AI\")` separates the values with spaces. Use the `sep` argument so it prints `Python-for-AI`.",
              starter: py`
print("Python", "for", "AI")`,
              solution: py`
print("Python", "for", "AI", sep="-")`,
              test: CHECK.uses("sep=", "Use the sep argument of print()"),
            },
          ],
          intermediate: [
            {
              title: "Stay on the same line",
              prompt: "Two `print()` calls normally give two lines. Use the `end` argument so the output is `Loading... done!` on one line.",
              starter: py`
print("Loading...")
print("done!")`,
              solution: py`
print("Loading...", end=" ")
print("done!")`,
              test: CHECK.uses("end=", "Use the end argument of print()"),
            },
            {
              title: "One print, many lines",
              prompt: "Print a 3-line banner (`=====`, `AI Lab`, `=====`) using a single `print()` call and the `\\n` newline escape.",
              starter: py`
# One print() call only
`,
              solution: py`
print("=====\nAI Lab\n=====")`,
              test: py`assert __source__.count("print(") == 1, "Use a single print() call"`,
            },
            {
              title: "Python as a calculator",
              prompt: "In Interactive Python, typing `2 + 2` shows 4. In a script you must print. Print the results of `(17 + 25) * 3` and `2 ** 10`, each with a label like `(17 + 25) * 3 = 126`.",
              starter: py`
(17 + 25) * 3
2 ** 10`,
              solution: py`
print("(17 + 25) * 3 =", (17 + 25) * 3)
print("2 ** 10 =", 2 ** 10)`,
            },
          ],
          advanced: [
            {
              title: "Why didn't anything print?",
              prompt: "This script runs without errors but prints nothing, even though the same lines show values in Interactive Python. Make it show both values and add a comment explaining the difference.",
              starter: py`
2 + 2
"ai engineer".upper()`,
              solution: py`
# Interactive mode echoes the last expression; a script only shows what you print.
print(2 + 2)
print("ai engineer".upper())`,
              test: CHECK.comment,
            },
            {
              title: "A tiny aligned receipt",
              prompt: "Print a receipt with two aligned columns (item names padded to 10 characters, prices right-aligned in 8) using the string methods `.ljust()` and `.rjust()`. Items: Coffee 3.50, Bagel 2.25.",
              starter: py`
print("Item", "Price")
print("Coffee", "3.50")
print("Bagel", "2.25")`,
              solution: py`
print("Item".ljust(10), "Price".rjust(8))
print("Coffee".ljust(10), "3.50".rjust(8))
print("Bagel".ljust(10), "2.25".rjust(8))`,
              test: CHECK.uses(".ljust(", "Pad the names with .ljust()"),
            },
            {
              title: "Who is running this file?",
              prompt: "Every file has a built-in variable `__name__`. Print it, then add an `if __name__ == \"__main__\":` block that prints `Running as a script`. (When a file is imported instead of run, `__name__` is the module name and the block is skipped.)",
              starter: py`
# Print __name__ here
`,
              solution: py`
print(__name__)

if __name__ == "__main__":
    print("Running as a script")`,
              test: CHECK.uses("if __name__", 'Add an if __name__ == "__main__": block'),
            },
          ],
        },
      },
      {
        id: "packages",
        title: "Virtual environments, Packages & pip",
        points: [
          "`python -m venv .venv` creates an isolated environment per project. Activate it before installing anything.",
          "`pip install requests` downloads a package from PyPI into the active environment. `pip freeze > requirements.txt` records exact versions.",
          "`import module`, `from module import name` and `import module as alias` bring code in. The standard library (math, random, json, sys…) needs no install.",
          "This playground runs Pyodide (Python compiled to WebAssembly), so there is no terminal or pip here. Practise the import side here and the venv/pip commands in your own terminal.",
        ],
        practice: {
          beginner: [
            {
              title: "Your first import",
              prompt: "Import `math` and print the square root of 144 and the value of pi.",
              starter: py`
# import math, then use math.sqrt and math.pi
`,
              solution: py`
import math

print(math.sqrt(144))
print(math.pi)`,
            },
            {
              title: "Repeatable randomness",
              prompt: "Import `random`, call `random.seed(42)`, then print a random integer between 1 and 10 with `random.randint`. Run it a few times. Why does the number never change?",
              starter: py`
import random
`,
              solution: py`
import random

random.seed(42)
print(random.randint(1, 10))
# Same seed -> same sequence of numbers, which makes experiments reproducible.`,
              test: CHECK.uses("random.seed(42)", "Call random.seed(42) before randint"),
            },
            {
              title: "Which Python am I running?",
              prompt: "Import `sys` and print `sys.version` and `sys.platform`. (In this browser it says `emscripten`; on your laptop it would say `win32`, `darwin` or `linux`.)",
              starter: py`
import sys
`,
              solution: py`
import sys

print(sys.version)
print(sys.platform)`,
            },
          ],
          intermediate: [
            {
              title: "from … import …",
              prompt: "Import only `floor` and `ceil` from `math` and print `floor(7.8)` and `ceil(7.2)` without writing `math.` in front.",
              starter: py`
import math

print(math.floor(7.8))
print(math.ceil(7.2))`,
              solution: py`
from math import ceil, floor

print(floor(7.8))
print(ceil(7.2))`,
              test: all(
                CHECK.uses("from math import", "Use from math import ..."),
                CHECK.avoids("math.", "Call floor() and ceil() without the math. prefix"),
              ),
            },
            {
              title: "Import with an alias",
              prompt: "Import `statistics` as `stats` and print the mean and median of the scores `[3, 7, 7, 19]`.",
              starter: py`
scores = [3, 7, 7, 19]
`,
              solution: py`
import statistics as stats

scores = [3, 7, 7, 19]
print(stats.mean(scores))
print(stats.median(scores))`,
              test: CHECK.uses("import statistics as stats", "Import statistics as stats"),
            },
            {
              title: "Am I in a virtual environment?",
              prompt: "Inside a venv, `sys.prefix` points at the venv folder while `sys.base_prefix` points at the base install. Print both, then print `True`/`False` for whether you are inside a venv.",
              starter: py`
import sys
`,
              solution: py`
import sys

print("prefix:", sys.prefix)
print("base prefix:", sys.base_prefix)
print("In a virtual environment?", sys.prefix != sys.base_prefix)`,
            },
          ],
          advanced: [
            {
              title: "Where do imports come from?",
              prompt: "Python looks for modules in the folders listed in `sys.path`. Print `sys.path`, then import `json` and print `json.__file__` to see where a standard-library module lives. (In a venv, pip packages land in `.venv/.../site-packages`.)",
              starter: py`
import sys
`,
              solution: py`
import json
import sys

print(sys.path)
print(json.__file__)`,
            },
            {
              title: "Read a pip freeze line",
              prompt: "`pip freeze` prints lines like `pandas==2.2.3`. Given that line, print the package name and the version separately.",
              starter: py`
line = "pandas==2.2.3"
`,
              solution: py`
line = "pandas==2.2.3"
name, version = line.split("==")
print("package:", name)
print("version:", version)`,
            },
            {
              title: "Is a package installed?",
              prompt: "Use `find_spec` from `importlib.util` to print whether `json` and `requests` can be imported here (`find_spec(name) is not None`), then print the pip command you would run if one is missing.",
              starter: py`
from importlib.util import find_spec
`,
              solution: py`
from importlib.util import find_spec

print("json installed?", find_spec("json") is not None)
print("requests installed?", find_spec("requests") is not None)
print("Missing? Run: pip install requests")`,
            },
          ],
        },
      },
    ],
  },
  {
    id: "python-basics",
    title: "Python Basics",
    concepts: [
      {
        id: "intro-to-programming",
        title: "What is programming?",
        points: [
          "A program is a list of precise instructions the computer runs from top to bottom.",
          "The computer does exactly what you wrote, so small details such as spelling and indentation matter.",
        ],
      },
      {
        id: "python-syntax",
        title: "Python syntax",
        points: [
          "Indentation (4 spaces) defines blocks. Python has no curly braces.",
          "A colon `:` ends the line that opens a block, as in `if age > 18:`.",
          "Python is case-sensitive: `print` and `Print` are different names.",
          "PEP8 style: `snake_case` names and lines of at most 79 characters. Mixed indentation is the #1 beginner mistake.",
        ],
        practice: {
          beginner: [
            {
              title: "Indent the block",
              prompt: "This crashes with `IndentationError`. Fix it so it prints `Adult`.",
              starter: py`
age = 20
if age > 18:
print("Adult")`,
              solution: py`
age = 20
if age > 18:
    print("Adult")`,
            },
            {
              title: "Case matters",
              prompt: "Run it, read the `NameError`, and fix it.",
              starter: py`
Print("Python is case-sensitive")`,
              solution: py`
print("Python is case-sensitive")`,
            },
            {
              title: "Missing colon",
              prompt: "Fix the `SyntaxError` so the message prints.",
              starter: py`
is_ready = True
if is_ready
    print("Let's go!")`,
              solution: py`
is_ready = True
if is_ready:
    print("Let's go!")`,
            },
          ],
          intermediate: [
            {
              title: "Consistent nesting",
              prompt: "This nested code mixes 2- and 4-space indents and crashes. Re-indent it with 4 spaces per level so it prints `Adult`, `Can vote` and `Done`.",
              starter: py`
age = 20
has_id = True
if age >= 18:
  print("Adult")
  if has_id:
        print("Can vote")
    print("Done")`,
              solution: py`
age = 20
has_id = True
if age >= 18:
    print("Adult")
    if has_id:
        print("Can vote")
    print("Done")`,
            },
            {
              title: "snake_case names",
              prompt: "Rename the variables to PEP8 `snake_case` without changing the output.",
              starter: py`
UserName = "Ada"
totalScore = 95
IsActive = True
print(UserName, totalScore, IsActive)`,
              solution: py`
user_name = "Ada"
total_score = 95
is_active = True
print(user_name, total_score, is_active)`,
              test: py`
for old in ("UserName", "totalScore", "IsActive"):
    assert old not in __source__, f"Rename {old} to snake_case"`,
            },
            {
              title: "Keep lines under 79 characters",
              prompt: "The first line is far longer than 79 characters. Split the text across several lines inside parentheses (Python joins neighbouring string literals) without changing the output.",
              starter: py`
message = "Python uses indentation to define blocks, colons to open them, and it is case-sensitive everywhere."
print(message)`,
              solution: py`
message = (
    "Python uses indentation to define blocks, colons to open them, "
    "and it is case-sensitive everywhere."
)
print(message)`,
              test: CHECK.shortLines,
            },
          ],
          advanced: [
            {
              title: "Predict, then run",
              prompt: "Before running, write down which lines will print. Then run it and check. Add a comment with the output and why.",
              starter: py`
temperature = 15
if temperature > 25:
    print("Hot")
    print("Wear shorts")
print("Check the forecast")
if temperature < 20:
    print("Bring a jacket")`,
              solution: py`
# Output: "Check the forecast" then "Bring a jacket".
# Both indented prints belong to the first if, which is False; the unindented
# line always runs.
temperature = 15
if temperature > 25:
    print("Hot")
    print("Wear shorts")
print("Check the forecast")
if temperature < 20:
    print("Bring a jacket")`,
              test: CHECK.comment,
            },
            {
              title: "One statement per line",
              prompt: "Python allows `;` to cram statements together, but PEP8 says don't. Rewrite this as clean, one-statement-per-line code with the same output.",
              starter: py`
x = 5; y = 10; total = x + y; print(total)
if total > 10: print("Big"); print("Number")`,
              solution: py`
x = 5
y = 10
total = x + y
print(total)
if total > 10:
    print("Big")
    print("Number")`,
              test: all(
                CHECK.noSemicolons,
                py`assert all(l.rstrip().endswith(":") for l in __source__.splitlines() if l.strip().startswith("if ")), "Put the if body on its own indented lines"`,
              ),
            },
            {
              title: "Reserved words",
              prompt: "Keywords like `class` and `if` can't be variable names. Use the `keyword` module to print how many keywords Python has, and whether `class`, `klass` and `print` are keywords. Explain the `print` result in a comment.",
              starter: py`
import keyword
`,
              solution: py`
import keyword

print(len(keyword.kwlist))
print(keyword.iskeyword("class"))
print(keyword.iskeyword("klass"))
print(keyword.iskeyword("print"))  # False: print is a built-in function, not a keyword`,
              test: CHECK.comment,
            },
          ],
        },
      },
      {
        id: "python-errors",
        title: "Python errors",
        points: [
          "Read a traceback from the bottom up: the last line names the error type and its message.",
          "The file, line number and `^` caret show where Python noticed the problem.",
          "A `SyntaxError` stops the file before anything runs. Other errors happen when their line runs.",
          "Stuck? Paste the whole error into an AI assistant and ask why it happened.",
        ],
        practice: {
          beginner: [
            {
              title: "Unterminated string",
              prompt: "Run it, read `SyntaxError: unterminated string literal`, and fix it.",
              starter: py`
print("Hello World)`,
              solution: py`
print("Hello World")`,
            },
            {
              title: "Typo in a name",
              prompt: "Fix the `NameError` so the score prints.",
              starter: py`
score = 42
print(scroe)`,
              solution: py`
score = 42
print(score)`,
            },
            {
              title: "Mixing text and numbers",
              prompt: "Fix the `TypeError` so it prints `Age: 25`.",
              starter: py`
age = 25
print("Age: " + age)`,
              solution: py`
age = 25
print("Age: " + str(age))`,
            },
          ],
          intermediate: [
            {
              title: "Follow the line number",
              prompt: "The traceback points at line 4, but the real cause is earlier. Fix it so the average prints as `5.0`.",
              starter: py`
total = 20
items = 4
count = 0  # should hold how many items there are
print("Average:", total / count)`,
              solution: py`
total = 20
items = 4
count = items
print("Average:", total / count)`,
            },
            {
              title: "Text that isn't an integer",
              prompt: "`int(\"3.5\")` raises `ValueError`. Convert the text correctly and print the price doubled (`7.0`).",
              starter: py`
price_text = "3.5"
price = int(price_text)
print(price * 2)`,
              solution: py`
price_text = "3.5"
price = float(price_text)
print(price * 2)`,
            },
            {
              title: "Three bugs, one at a time",
              prompt: "This has three different errors. Fix them one run at a time, reading each message. Expected output: `Ada scored 95 points`.",
              starter: py`
name = "Ada
score = 95
print(nme + " scored " + score + " points")`,
              solution: py`
name = "Ada"
score = 95
print(name + " scored " + str(score) + " points")`,
            },
          ],
          advanced: [
            {
              title: "No error, still wrong",
              prompt: "This runs fine but prints the wrong average (it should be `20.0`). Logic bugs raise no error. Find and fix it.",
              starter: py`
a = 10
b = 20
c = 30
average = a + b + c / 3
print(average)`,
              solution: py`
a = 10
b = 20
c = 30
average = (a + b + c) / 3
print(average)`,
            },
            {
              title: "When does Python complain?",
              prompt: "Run it: two lines print before the `NameError`. Now uncomment the last line (a `SyntaxError`) and run again: nothing prints at all. Explain why in a comment, then fix both bugs.",
              starter: py`
print("Step 1")
print("Step 2")
print(step_three)
# print("Step 4"`,
              solution: py`
# Python reads the whole file before running it, so a SyntaxError means nothing
# runs; a NameError only stops the program when that line is reached.
print("Step 1")
print("Step 2")
step_three = "Step 3"
print(step_three)
print("Step 4")`,
            },
            {
              title: "Did you mean…?",
              prompt: "Modern Python suggests fixes. Run it, read the hint at the end of the `AttributeError`, and fix the code.",
              starter: py`
model = "gpt"
print(model.uper())`,
              solution: py`
model = "gpt"
print(model.upper())`,
            },
          ],
        },
      },
      {
        id: "code-formatting",
        title: "Code formatting",
        points: [
          "4 spaces per indentation level, never tabs.",
          "Spaces around operators (`=`, `+`, `==`) and after commas.",
          "Blank lines separate logical sections. Keep lines short (PEP8 says 79 characters).",
          "A formatter such as Ruff can do all of this automatically (covered later in the course).",
        ],
        practice: {
          beginner: [
            {
              title: "Breathing room",
              prompt: "Add spaces around operators and after commas. The output must not change.",
              starter: py`
x=5+3*2
y=x-1
print(x,y,x*y)`,
              solution: py`
x = 5 + 3 * 2
y = x - 1
print(x, y, x * y)`,
              test: CHECK.spacing,
            },
            {
              title: "Four spaces",
              prompt: "This block uses 2-space indentation. Re-indent it to PEP8's 4 spaces.",
              starter: py`
is_raining = True
if is_raining:
  print("Take an umbrella")
  print("Wear boots")`,
              solution: py`
is_raining = True
if is_raining:
    print("Take an umbrella")
    print("Wear boots")`,
              test: CHECK.fourSpaces,
            },
            {
              title: "Names that explain themselves",
              prompt: "Rename the single-letter variables so a reader knows what they hold (it computes a speed from distance and time).",
              starter: py`
a = 120
b = 3
c = a / b
print(c)`,
              solution: py`
distance_km = 120
hours = 3
speed_kmh = distance_km / hours
print(speed_kmh)`,
              test: py`
import re
assert not re.search(r"^[abc]\s*=", __source__, re.M), "Give a, b and c descriptive names"`,
            },
          ],
          intermediate: [
            {
              title: "Wrap a long call",
              prompt: "The `print` line is far over 79 characters. Wrap its arguments over several lines inside the parentheses. Same output.",
              starter: py`
print("Revenue:", 1250, "Cost:", 830, "Profit:", 1250 - 830, "Margin:", (1250 - 830) / 1250)`,
              solution: py`
print(
    "Revenue:", 1250,
    "Cost:", 830,
    "Profit:", 1250 - 830,
    "Margin:", (1250 - 830) / 1250,
)`,
              test: CHECK.shortLines,
            },
            {
              title: "Unpack the one-liner",
              prompt: "Rewrite it in PEP8 style: one statement per line, spaces around operators and after commas.",
              starter: py`
a=1;b=2;c=a+b;print("Sum:",c)`,
              solution: py`
a = 1
b = 2
c = a + b
print("Sum:", c)`,
              test: all(CHECK.noSemicolons, CHECK.spacing),
            },
            {
              title: "Constants in CAPS",
              prompt: "PEP8 writes values that never change in `UPPER_CASE`. Rename the two settings as constants, put them at the top, and separate them from the logic with a blank line.",
              starter: py`
price = 200
taxrate = 0.18
maxitems = 50
print(price * taxrate, maxitems)`,
              solution: py`
TAX_RATE = 0.18
MAX_ITEMS = 50

price = 200
print(price * TAX_RATE, MAX_ITEMS)`,
              test: all(
                CHECK.uses("TAX_RATE", "Rename taxrate to the constant TAX_RATE"),
                CHECK.uses("MAX_ITEMS", "Rename maxitems to the constant MAX_ITEMS"),
              ),
            },
          ],
          advanced: [
            {
              title: "Mini linter",
              prompt: "Linters read code as text. For the snippet in `source`, print: the number of lines, whether it contains a tab (`\"\\t\" in source`), and how many `=` signs are missing surrounding spaces (all `=` minus `\" = \"`).",
              starter: py`
source = "x=1\nif x:\n\tprint(x)\ny = 2"
`,
              solution: py`
source = "x=1\nif x:\n\tprint(x)\ny = 2"

print("lines:", source.count("\n") + 1)
print("uses tabs:", "\t" in source)
print("tight = signs:", source.count("=") - source.count(" = "))`,
            },
            {
              title: "Organize the script",
              prompt: "Reorder it PEP8-style: imports first, then constants, then the logic, with a blank line between groups. Same output.",
              starter: py`
price = 19.99
import math
DISCOUNT = 0.1
final = price * (1 - DISCOUNT)
print(math.floor(final))`,
              solution: py`
import math

DISCOUNT = 0.1

price = 19.99
final = price * (1 - DISCOUNT)
print(math.floor(final))`,
              test: py`assert __source__.lstrip().startswith("import"), "Put the import on the first line"`,
            },
            {
              title: "Full clean-up",
              prompt: "Fix everything: indentation, spacing, names, line length and one statement per line. The output must stay exactly the same.",
              starter: py`
ItemPrice=250;Qty=3
if Qty>2:
  Total=ItemPrice*Qty*0.9;print("Bulk discount applied, your final total after the ten percent discount is",Total)`,
              solution: py`
item_price = 250
qty = 3
if qty > 2:
    total = item_price * qty * 0.9
    print(
        "Bulk discount applied, your final total after the ten percent "
        "discount is",
        total,
    )`,
              test: all(
                CHECK.noSemicolons,
                CHECK.shortLines,
                CHECK.fourSpaces,
                CHECK.spacing,
                py`
for old in ("ItemPrice", "Qty", "Total"):
    assert old not in __source__, f"Rename {old} to snake_case"`,
              ),
            },
          ],
        },
      },
      {
        id: "variables",
        title: "Variables",
        points: [
          "`=` stores a value under a name: `name = \"Alice\"`, `age = 25`, `is_student = True`.",
          "Reassign any time: `score = score + 5`.",
          "Names can't start with a digit or contain hyphens or spaces, and can't be keywords like `class`. Use `snake_case`.",
          "Common mistakes: using a variable before it exists, and confusing `=` (assign) with `==` (compare).",
        ],
        practice: {
          beginner: [
            {
              title: "Your first variables",
              prompt: "Create `name`, `age` and `is_student` variables and print all three on one line.",
              starter: py`
# Create three variables, then print them
`,
              solution: py`
name = "Alice"
age = 25
is_student = True
print(name, age, is_student)`,
              open: true,
              test: py`
assert isinstance(name, str), "name should hold text"
assert isinstance(age, int) and not isinstance(age, bool), "age should hold a whole number"
assert isinstance(is_student, bool), "is_student should be True or False"
assert len(__output__.strip().splitlines()) == 1, "Print all three on one line"`,
            },
            {
              title: "Update a score",
              prompt: "Start `score` at 10, add 5 by reassigning (`score = score + 5`), then print it. Expected: `15`.",
              starter: py`
score = 10
`,
              solution: py`
score = 10
score = score + 5
print(score)`,
            },
            {
              title: "Illegal names",
              prompt: "Both names are invalid and cause a `SyntaxError`. Rename them so the code runs.",
              starter: py`
2nd_place = "Bob"
first-name = "Ada"
print(2nd_place, first-name)`,
              solution: py`
second_place = "Bob"
first_name = "Ada"
print(second_place, first_name)`,
            },
          ],
          intermediate: [
            {
              title: "Swap two values",
              prompt: "Swap `a` and `b` in one line, without a third variable. Expected: `a = 2 b = 1`.",
              starter: py`
a = 1
b = 2
# swap here
print("a =", a, "b =", b)`,
              solution: py`
a = 1
b = 2
a, b = b, a
print("a =", a, "b =", b)`,
              test: CHECK.uses("a, b = b, a", "Swap in one line with a, b = b, a"),
            },
            {
              title: "Assign many at once",
              prompt: "Set `x, y, z` to 1, 2, 3 in one line, then set `wins` and `losses` both to 0 with one chained assignment. Print all five.",
              starter: py`
# Two lines of assignments, then print
`,
              solution: py`
x, y, z = 1, 2, 3
wins = losses = 0
print(x, y, z, wins, losses)`,
              test: py`
import re
assert re.search(r"x\s*,\s*y\s*,\s*z\s*=", __source__), "Assign x, y, z in one line"
assert re.search(r"\w+\s*=\s*\w+\s*=\s*0", __source__), "Set wins and losses with one chained assignment"`,
            },
            {
              title: "Running total",
              prompt: "A cart starts at 0. Add a 40 item, then a 25 item, then apply 10% off. Reassign `cart` at each step and print it after each step. Final value: `58.5`.",
              starter: py`
cart = 0
`,
              solution: py`
cart = 0
cart = cart + 40
print(cart)
cart = cart + 25
print(cart)
cart = cart * 0.9
print(cart)`,
            },
          ],
          advanced: [
            {
              title: "Labels, not boxes",
              prompt: "Predict the output, run it, then explain in a comment why `y` didn't change when `x` did.",
              starter: py`
x = 10
y = x
x = x + 1
print("x:", x)
print("y:", y)
print(id(x) == id(y))`,
              solution: py`
# A variable is a label pointing at a value. y = x makes y point at 10 too.
# x = x + 1 makes x point at a new value (11); y still points at 10,
# so their ids differ and the last line prints False.
x = 10
y = x
x = x + 1
print("x:", x)
print("y:", y)
print(id(x) == id(y))`,
              test: CHECK.comment,
            },
            {
              title: "Dynamic typing",
              prompt: "Reassign one variable to an int, then a str, then a float, printing `type(value)` after each. The name stays, the type changes.",
              starter: py`
value = 42
`,
              solution: py`
value = 42
print(type(value))
value = "42"
print(type(value))
value = 42.0
print(type(value))`,
            },
            {
              title: "= versus ==",
              prompt: "This crashes with a confusing `TypeError`. Fix it so it prints whether `score` equals 100.",
              starter: py`
score = 100
print(score = 100)`,
              solution: py`
score = 100
print(score == 100)`,
            },
          ],
        },
      },
      {
        id: "comments",
        title: "Comments",
        points: [
          "`#` starts a comment and Python ignores the rest of the line.",
          "Triple-quoted strings document functions (docstrings). They are strings, not real comments.",
          "Comment the why, not the what. Use `#` to switch a line off temporarily.",
        ],
      },
      {
        id: "data-types",
        title: "Data types",
        points: [
          "Numbers (`int` 42, `float` 3.14), text (`str` \"AI\") and true/false values (`bool` True). Check with `type()`.",
          "Convert between them with `int()`, `float()`, `str()` and `bool()`.",
          "Floats are approximations: `0.1 + 0.2` is not exactly `0.3`.",
        ],
        practice: {
          beginner: [
            {
              title: "Name the type",
              prompt: "Print the `type()` of `42`, `3.14`, `\"AI\"` and `True`.",
              starter: py`
print(type(42))
`,
              solution: py`
print(type(42))
print(type(3.14))
print(type("AI"))
print(type(True))`,
            },
            {
              title: "Convert before you add",
              prompt: "Fix the `TypeError` so it prints `30`.",
              starter: py`
age_text = "25"
print(age_text + 5)`,
              solution: py`
age_text = "25"
print(int(age_text) + 5)`,
            },
            {
              title: "Truthy and falsy",
              prompt: "Predict, then print, `bool()` of `0`, `7`, `\"\"` and `\"hi\"`. What rule do you see?",
              starter: py`
print(bool(0))
`,
              solution: py`
print(bool(0))
print(bool(7))
print(bool(""))
print(bool("hi"))
# Zero and empty values are False; everything else is True.`,
            },
          ],
          intermediate: [
            {
              title: "Floating-point surprise",
              prompt: "Print `0.1 + 0.2`, then `0.1 + 0.2 == 0.3`, then `round(0.1 + 0.2, 2) == 0.3`. Why is the middle one False?",
              starter: py`
print(0.1 + 0.2)
`,
              solution: py`
print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3)
print(round(0.1 + 0.2, 2) == 0.3)
# Floats are stored in binary, so 0.1 and 0.2 are tiny approximations.`,
            },
            {
              title: "Rounding rules",
              prompt: "Predict and print `int(9.99)`, `round(9.99)`, `round(2.5)` and `round(3.5)`. Explain in a comment why `round(2.5)` is 2.",
              starter: py`
print(int(9.99))
`,
              solution: py`
print(int(9.99))   # 9: int() cuts off the decimals
print(round(9.99))  # 10
print(round(2.5))   # 2: ties round to the nearest even number
print(round(3.5))   # 4`,
            },
            {
              title: "Index a string",
              prompt: "For `word = \"Python\"`, print the first letter (`word[0]`), the last letter (`word[-1]`) and its length with `len()`.",
              starter: py`
word = "Python"
`,
              solution: py`
word = "Python"
print(word[0])
print(word[-1])
print(len(word))`,
            },
          ],
          advanced: [
            {
              title: "When int and float disagree",
              prompt: "Print `2 ** 100`, `10 ** 20 == 1e20` and `10 ** 23 == 1e23`. Explain in a comment why the last one is False.",
              starter: py`
print(2 ** 100)
`,
              solution: py`
print(2 ** 100)          # ints have no size limit
print(10 ** 20 == 1e20)  # True: 1e20 fits exactly in a float
print(10 ** 23 == 1e23)  # False: 1e23 can't be stored exactly, it's slightly off`,
            },
            {
              title: "Booleans are numbers",
              prompt: "Print `isinstance(True, int)` and `True + True`. Then count how many tests passed in `results = [True, False, True]` with `sum(results)`.",
              starter: py`
results = [True, False, True]
`,
              solution: py`
print(isinstance(True, int))
print(True + True)
results = [True, False, True]
print("passed:", sum(results))`,
            },
            {
              title: "Is this text a whole number?",
              prompt: "Print `.isdigit()` for `\"42\"`, `\"-5\"` and `\"3.5\"`. Then convert `\"42\"` with `int()` and `\"3.5\"` with `float()` and print both. Why is `\"-5\".isdigit()` False?",
              starter: py`
print("42".isdigit())
`,
              solution: py`
print("42".isdigit())
print("-5".isdigit())   # False: "-" is not a digit
print("3.5".isdigit())  # False: "." is not a digit
print(int("42"))
print(float("3.5"))`,
            },
          ],
        },
      },
      {
        id: "operators",
        title: "Operators",
        points: [
          "Arithmetic: `+ - * / // % **`. `/` always returns a float; `//` is floor division and `%` the remainder.",
          "Comparison: `== != > < >= <=` give True or False.",
          "Logical: `and`, `or`, `not`. Augmented assignment: `+=`, `-=`, `*=`.",
          "Order of operations follows PEMDAS, with `**` binding tightest.",
        ],
        practice: {
          beginner: [
            {
              title: "All seven arithmetic operators",
              prompt: "With `a = 17` and `b = 5`, print the result of every arithmetic operator: `+ - * / // % **`, each with a label.",
              starter: py`
a = 17
b = 5
print("a + b =", a + b)
`,
              solution: py`
a = 17
b = 5
print("a + b =", a + b)
print("a - b =", a - b)
print("a * b =", a * b)
print("a / b =", a / b)
print("a // b =", a // b)
print("a % b =", a % b)
print("a ** b =", a ** b)`,
            },
            {
              title: "Compare values",
              prompt: "Print `10 > 3`, `5 == 5.0`, `\"a\" != \"A\"` and `7 <= 7`. Predict each first.",
              starter: py`
print(10 > 3)
`,
              solution: py`
print(10 > 3)
print(5 == 5.0)
print("a" != "A")
print(7 <= 7)`,
            },
            {
              title: "Step counter",
              prompt: "Start `steps` at 0 and add 1000 three times using `+=`. Print the final count.",
              starter: py`
steps = 0
`,
              solution: py`
steps = 0
steps += 1000
steps += 1000
steps += 1000
print(steps)`,
              test: CHECK.uses("+=", "Add to steps with +="),
            },
          ],
          intermediate: [
            {
              title: "Minutes to hours",
              prompt: "Convert `total_minutes = 137` into `2 h 17 min` using `//` and `%`.",
              starter: py`
total_minutes = 137
`,
              solution: py`
total_minutes = 137
hours = total_minutes // 60
minutes = total_minutes % 60
print(hours, "h", minutes, "min")`,
              test: all(CHECK.uses("//", "Use // for the hours"), CHECK.uses("%", "Use % for the minutes")),
            },
            {
              title: "Can they enter?",
              prompt: "A guest can enter if they are 18+, have a ticket, and are not banned. Build `can_enter` with `and` and `not`, then print it.",
              starter: py`
age = 20
has_ticket = True
is_banned = False
`,
              solution: py`
age = 20
has_ticket = True
is_banned = False
can_enter = age >= 18 and has_ticket and not is_banned
print(can_enter)`,
              test: py`
assert "not" in __source__ and "and" in __source__, "Combine the conditions with and / not"
assert __rerun__(is_banned=True) == "False", "A banned guest must not get in"
assert __rerun__(age=16) == "False", "A 16-year-old must not get in"`,
            },
            {
              title: "Precedence puzzle",
              prompt: "Predict, then print, `2 + 3 * 4 ** 2`, `(2 + 3) * 4`, `-2 ** 2` and `(-2) ** 2`. Which one surprised you?",
              starter: py`
print(2 + 3 * 4 ** 2)
`,
              solution: py`
print(2 + 3 * 4 ** 2)  # 50: ** first, then *, then +
print((2 + 3) * 4)     # 20
print(-2 ** 2)         # -4: ** binds tighter than the minus sign
print((-2) ** 2)       # 4`,
            },
          ],
          advanced: [
            {
              title: "Leap year in one expression",
              prompt: "A year is a leap year if it is divisible by 4 but not by 100, unless it is divisible by 400. Store one boolean expression with `%`, `and` and `or` in `is_leap` and print `year, is_leap`. The check also tries 1900 (False) and 2000 (True).",
              starter: py`
year = 2024
`,
              solution: py`
year = 2024
is_leap = (year % 4 == 0 and year % 100 != 0) or year % 400 == 0
print(year, is_leap)`,
              test: py`
assert __rerun__(year=1900) == "1900 False", "1900 is not a leap year (divisible by 100)"
assert __rerun__(year=2000) == "2000 True", "2000 is a leap year (divisible by 400)"`,
            },
            {
              title: "Chains and short-circuits",
              prompt: "Print `0 <= score <= 100` for `score = 87`. Then, with `x = 0`, print `x != 0 and 10 / x > 1`. Why is there no `ZeroDivisionError`?",
              starter: py`
score = 87
x = 0
`,
              solution: py`
score = 87
x = 0
print(0 <= score <= 100)
print(x != 0 and 10 / x > 1)
# and stops at the first False, so 10 / x never runs.`,
            },
            {
              title: "and / or return values",
              prompt: "`and`/`or` return one of their operands, not just True/False. Print `\"\" or \"Guest\"`, `\"Ada\" or \"Guest\"`, `0 and 5`, `3 and 5`. Then use `or` to give an empty `username` the default `Guest`.",
              starter: py`
username = ""
`,
              solution: py`
print("" or "Guest")
print("Ada" or "Guest")
print(0 and 5)
print(3 and 5)
username = ""
display_name = username or "Guest"
print(display_name)`,
            },
          ],
        },
      },
      {
        id: "working-with-text",
        title: "Working with text",
        points: [
          "Join with `+`, repeat with `*`, and build text with f-strings: `f\"Hello, {first_name}!\"`.",
          "Methods: `lower()`, `upper()`, `title()`, `strip()`, `find()`, `count()`, `replace()`, `startswith()`, `endswith()`.",
          "`in` checks whether text contains a substring.",
          "Common mistakes: forgetting the `f` prefix, and mismatched quotes.",
        ],
        practice: {
          beginner: [
            {
              title: "f-string greeting",
              prompt: "Use an f-string to print `Hi Ada, you are 36 years old.`",
              starter: py`
name = "Ada"
age = 36
`,
              solution: py`
name = "Ada"
age = 36
print(f"Hi {name}, you are {age} years old.")`,
              test: py`assert 'f"' in __source__ or "f'" in __source__, "Use an f-string"`,
            },
            {
              title: "Change the case",
              prompt: "Print `text` in upper case, then in title case.",
              starter: py`
text = "python for ai engineers"
`,
              solution: py`
text = "python for ai engineers"
print(text.upper())
print(text.title())`,
            },
            {
              title: "Trim the whitespace",
              prompt: "Print `raw` inside square brackets before and after `.strip()` so you can see the spaces disappear.",
              starter: py`
raw = "   hello   "
`,
              solution: py`
raw = "   hello   "
print(f"[{raw}]")
print(f"[{raw.strip()}]")`,
            },
          ],
          intermediate: [
            {
              title: "Clean an email",
              prompt: "Turn the messy input into `ada.lovelace@example.com` by chaining string methods.",
              starter: py`
email = "  Ada.Lovelace@Example.COM  "
`,
              solution: py`
email = "  Ada.Lovelace@Example.COM  "
clean = email.strip().lower()
print(clean)`,
            },
            {
              title: "Search inside text",
              prompt: "For `text`, print how many times `a` appears, the position of `bread`, and whether `AI` and `ai` are in it. Why do the last two differ?",
              starter: py`
text = "banana bread for an AI baker"
`,
              solution: py`
text = "banana bread for an AI baker"
print(text.count("a"))
print(text.find("bread"))
print("AI" in text)
print("ai" in text)  # False: in is case-sensitive`,
            },
            {
              title: "Replace and check endings",
              prompt: "Replace every `Java` in `sentence` with `Python`. Then print whether `filename` ends with `.py` and starts with `test_`.",
              starter: py`
sentence = "I love Java and Java loves me"
filename = "agent.py"
`,
              solution: py`
sentence = "I love Java and Java loves me"
filename = "agent.py"
print(sentence.replace("Java", "Python"))
print(filename.endswith(".py"))
print(filename.startswith("test_"))`,
            },
          ],
          advanced: [
            {
              title: "Format numbers like a pro",
              prompt: "Use f-string format specs to print `1,234.50` (`:,.2f`), `87.4%` (`:.1%`), and `model` padded to 8 characters left- and right-aligned inside brackets (`:<8`, `:>8`).",
              starter: py`
price = 1234.5
accuracy = 0.8742
model = "gpt"
`,
              solution: py`
price = 1234.5
accuracy = 0.8742
model = "gpt"
print(f"{price:,.2f}")
print(f"{accuracy:.1%}")
print(f"[{model:<8}]")
print(f"[{model:>8}]")`,
            },
            {
              title: "Build an LLM prompt",
              prompt: "AI engineers build prompts from text all day. Clean `question` (strip spaces, lower case), then build a multi-line prompt with a triple-quoted f-string that uses `role`, `level`, the clean question and `max_words`. Print it.",
              starter: py`
role = "helpful Python tutor"
level = "beginner"
question = "   What IS a variable?   "
max_words = 80
`,
              solution: py`
role = "helpful Python tutor"
level = "beginner"
question = "   What IS a variable?   "
max_words = 80

clean_question = question.strip().lower()
prompt = f"""You are a {role}.
Explain this to a {level}: {clean_question}
Answer in under {max_words} words."""
print(prompt)`,
            },
            {
              title: "Normalize a filename",
              prompt: "Turn `raw` into `my_report_final.py` (strip, lower case, spaces → underscores). Print it, whether it ends with `.py`, and how many underscores it has.",
              starter: py`
raw = "  My Report FINAL.PY "
`,
              solution: py`
raw = "  My Report FINAL.PY "
filename = raw.strip().lower().replace(" ", "_")
print(filename)
print(filename.endswith(".py"))
print(filename.count("_"))`,
            },
          ],
        },
      },
    ],
  },
  {
    id: "control-flow",
    title: "Control Flow",
    concepts: [
      {
        id: "control-flow-intro",
        title: "Why control flow?",
        points: [
          "Programs need to make decisions: run a block only when a condition is True, or repeat it.",
          "Builds on variables, comparison operators and booleans from Python Basics.",
        ],
      },
      {
        id: "if-statements",
        title: "If statements",
        points: [
          "`if condition:` followed by an indented block. `else:` runs when the condition is False.",
          "`elif` chains: Python runs only the first True branch, so the order matters.",
          "Combine conditions with `and`, `or` and `not`, and nest `if` blocks inside each other.",
          "Common mistakes: forgetting the colon, `=` instead of `==`, and wrong indentation.",
        ],
        practice: {
          beginner: [
            {
              title: "Adult or minor",
              prompt: "Print `Adult` when `age` is 18 or more, otherwise `Minor`. The check also tries other ages.",
              starter: py`
age = 20
# Print "Adult" if age is 18 or more, otherwise "Minor"
`,
              solution: py`
age = 20
if age >= 18:
    print("Adult")
else:
    print("Minor")`,
              test: py`
assert __rerun__(age=15) == "Minor", "With age = 15 it should print Minor"
assert __rerun__(age=18) == "Adult", "With age = 18 it should print Adult"`,
            },
            {
              title: "Even or odd",
              prompt: "Print `7 is odd` for `n = 7`, or `8 is even` when `n` is even. Use `%` and `if`/`else`. The check also tries other numbers.",
              starter: py`
n = 7
`,
              solution: py`
n = 7
if n % 2 == 0:
    print(f"{n} is even")
else:
    print(f"{n} is odd")`,
              test: py`
assert __rerun__(n=10) == "10 is even", "With n = 10 it should print 10 is even"
assert __rerun__(n=3) == "3 is odd", "With n = 3 it should print 3 is odd"`,
            },
            {
              title: "Fix the password check",
              prompt: "This has the two classic `if` mistakes. Fix them so the right password prints `Access granted`. The check also tries a wrong one.",
              starter: py`
password = "python123"
if password = "python123":
    print("Access granted")
else
    print("Access denied")`,
              solution: py`
password = "python123"
if password == "python123":
    print("Access granted")
else:
    print("Access denied")`,
              test: py`assert __rerun__(password="wrong") == "Access denied", "A wrong password must print Access denied"`,
            },
          ],
          intermediate: [
            {
              title: "Grade calculator",
              prompt: "Print `Grade: A` for 90+, `B` for 80+, `C` for 70+, `D` for 60+, otherwise `F`, using an `if`/`elif`/`else` chain. The check tries several scores, including the boundaries.",
              starter: py`
score = 85
`,
              solution: py`
score = 85
if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
elif score >= 60:
    grade = "D"
else:
    grade = "F"
print(f"Grade: {grade}")`,
              test: py`
for score, grade in [(95, "A"), (90, "A"), (70, "C"), (60, "D"), (59, "F")]:
    assert __rerun__(score=score) == f"Grade: {grade}", f"A score of {score} should print Grade: {grade}"`,
            },
            {
              title: "Order matters",
              prompt: "This prints `Mild` for 35°. Python runs the first true branch, so reorder the conditions: above 30 → `Hot`, above 15 → `Mild`, otherwise `Cold`.",
              starter: py`
temperature = 35
if temperature > 15:
    print("Mild")
elif temperature > 30:
    print("Hot")
else:
    print("Cold")`,
              solution: py`
temperature = 35
if temperature > 30:
    print("Hot")
elif temperature > 15:
    print("Mild")
else:
    print("Cold")`,
              test: py`
assert __rerun__(temperature=20) == "Mild", "20° should print Mild"
assert __rerun__(temperature=5) == "Cold", "5° should print Cold"`,
            },
            {
              title: "Free shipping",
              prompt: "Orders ship free when `cart_total` is 50 or more, or when the customer `is_member`. Print `Free shipping` or `Shipping: $5`. The check tries other carts.",
              starter: py`
cart_total = 45
is_member = True
`,
              solution: py`
cart_total = 45
is_member = True
if cart_total >= 50 or is_member:
    print("Free shipping")
else:
    print("Shipping: $5")`,
              test: py`
assert __rerun__(is_member=False) == "Shipping: $5", "A $45 cart without membership pays shipping"
assert __rerun__(cart_total=60, is_member=False) == "Free shipping", "A $60 cart ships free"`,
            },
          ],
          advanced: [
            {
              title: "Nested ticket pricing",
              prompt: "Under 12 → `Child ticket: $5`. 65 and over → `Senior ticket: $6`. Everyone else gets `Student ticket: $8` if `is_student`, otherwise `Adult ticket: $12`. Use a nested `if` for the student check.",
              starter: py`
age = 20
is_student = True
`,
              solution: py`
age = 20
is_student = True
if age < 12:
    print("Child ticket: $5")
elif age >= 65:
    print("Senior ticket: $6")
else:
    if is_student:
        print("Student ticket: $8")
    else:
        print("Adult ticket: $12")`,
              test: py`
cases = [(8, False, "Child ticket: $5"), (70, True, "Senior ticket: $6"), (30, False, "Adult ticket: $12")]
for age, student, expected in cases:
    assert __rerun__(age=age, is_student=student) == expected, f"age={age}, is_student={student} should print {expected}"`,
            },
            {
              title: "Validate a username",
              prompt: "Print `Valid` for a good username, otherwise the first rule it breaks, in this order: `Too short` (under 3 characters), `Too long` (over 12), `No spaces allowed`, `Can't start with a digit`.",
              starter: py`
username = "ada_l"
`,
              solution: py`
username = "ada_l"
if len(username) < 3:
    print("Too short")
elif len(username) > 12:
    print("Too long")
elif " " in username:
    print("No spaces allowed")
elif username[0].isdigit():
    print("Can't start with a digit")
else:
    print("Valid")`,
              test: py`
cases = {"ab": "Too short", "a" * 13: "Too long", "ada l": "No spaces allowed", "1ada": "Can't start with a digit", "grace_h": "Valid"}
for name, expected in cases.items():
    assert __rerun__(username=name) == expected, f"{name!r} should print {expected}"`,
            },
            {
              title: "One-line conditional",
              prompt: "Replace the four-line `if`/`else` with a one-line conditional expression (`value_if_true if condition else value_if_false`). Same output.",
              starter: py`
score = 72
if score >= 50:
    label = "pass"
else:
    label = "fail"
print(label)`,
              solution: py`
score = 72
label = "pass" if score >= 50 else "fail"
print(label)`,
              test: py`
assert "else:" not in __source__, "Use a one-line conditional expression, not an if/else block"
assert __rerun__(score=30) == "fail", "A score of 30 should print fail"`,
            },
          ],
        },
      },
      {
        id: "loops",
        title: "Loops",
        points: [
          "`for` repeats over a sequence: `range(5)` is 0 to 4, `range(1, 6)` is 1 to 5, `range(0, 10, 2)` steps by 2.",
          "A `for` loop can walk through a string one character at a time, or through a list.",
          "`while` repeats as long as a condition is True. Update the counter or it never stops (this playground stops a run after 5 seconds).",
          "Common mistakes: forgetting the colon, wrong indentation, and off-by-one ranges.",
        ],
        practice: {
          beginner: [
            {
              title: "Count to five",
              prompt: "Print 1 to 5, one per line, using a `for` loop and `range()`.",
              starter: py`
# Print 1 to 5 with a for loop
`,
              solution: py`
for i in range(1, 6):
    print(i)`,
              test: all(CHECK.uses("for ", "Use a for loop"), CHECK.uses("range(", "Use range()")),
            },
            {
              title: "Spell it out",
              prompt: "Print each letter of `word` on its own line with a `for` loop. The check tries another word.",
              starter: py`
word = "Python"
`,
              solution: py`
word = "Python"
for letter in word:
    print(letter)`,
              test: py`assert __rerun__(word="AI") == "A\nI", "It should work for any word"`,
            },
            {
              title: "Countdown",
              prompt: "Use a `while` loop to print 5, 4, 3, 2, 1, then `Liftoff!`.",
              starter: py`
count = 5
`,
              solution: py`
count = 5
while count > 0:
    print(count)
    count = count - 1
print("Liftoff!")`,
              test: CHECK.uses("while ", "Use a while loop"),
            },
          ],
          intermediate: [
            {
              title: "Sum with a loop",
              prompt: "Add up the numbers 1 to 100 with a `for` loop and a running `total` (no `sum()`), then print it. Expected: `5050`.",
              starter: py`
total = 0
`,
              solution: py`
total = 0
for n in range(1, 101):
    total += n
print(total)`,
              test: all(CHECK.uses("for ", "Use a for loop"), CHECK.avoids("sum(", "Build the total yourself instead of using sum()")),
            },
            {
              title: "Step through a range",
              prompt: "Print the even numbers from 0 to 20 (inclusive), one per line, using `range()` with a step instead of an `if`.",
              starter: py`
# range(start, stop, step)
`,
              solution: py`
for n in range(0, 21, 2):
    print(n)`,
              test: py`
import re
assert "if " not in __source__, "Use range's step argument instead of an if"
assert re.search(r"range\([^)]*,[^)]*,", __source__), "Give range() a start, a stop and a step"`,
            },
            {
              title: "Times table",
              prompt: "Print the times table for `n` from 1 to 10, as `7 x 1 = 7` up to `7 x 10 = 70`. The check tries another `n`.",
              starter: py`
n = 7
`,
              solution: py`
n = 7
for i in range(1, 11):
    print(f"{n} x {i} = {n * i}")`,
              test: py`
lines = __rerun__(n=3).splitlines()
assert len(lines) == 10 and lines[0] == "3 x 1 = 3" and lines[-1] == "3 x 10 = 30", "With n = 3 it should print 3 x 1 = 3 to 3 x 10 = 30"`,
            },
          ],
          advanced: [
            {
              title: "Fix the infinite loop",
              prompt: "Run it: the loop never ends, so the playground stops it after 5 seconds. Fix it so it prints 1 to 5.",
              starter: py`
count = 1
while count <= 5:
    print(count)`,
              solution: py`
count = 1
while count <= 5:
    print(count)
    count += 1`,
            },
            {
              title: "Off by one",
              prompt: "This should print the squares of 1 through 10 (the last line is `100`), but it stops one short. Fix the range.",
              starter: py`
for n in range(1, 10):
    print(n * n)`,
              solution: py`
for n in range(1, 11):
    print(n * n)`,
            },
            {
              title: "Stop early with break",
              prompt: "Use a loop and `break` to print the first number above 100 that is divisible by both 5 and 7.",
              starter: py`
# Count up from 101 and stop at the first match
`,
              solution: py`
n = 101
while True:
    if n % 5 == 0 and n % 7 == 0:
        print(n)
        break
    n += 1`,
              test: CHECK.uses("break", "Stop the loop with break"),
            },
          ],
        },
      },
    ],
  },
  {
    id: "data-structures",
    title: "Data Structures",
    concepts: [
      {
        id: "choosing-data-structures",
        title: "Choosing a data structure",
        points: [
          "List: an ordered collection you can change, such as tasks or scores.",
          "Dictionary: look values up by key, such as a user profile or model settings.",
          "Tuple: a fixed record that shouldn't change, such as coordinates.",
          "Set: unique items with fast membership checks, such as tags. Lists and tuples are indexed from 0.",
        ],
      },
      {
        id: "lists",
        title: "Lists",
        points: [
          "Create with `[]`; items can be any type. Index from 0, use negative indexes from the end, and slice with `[start:stop]`.",
          "Change them with `append()`, `insert()`, `remove()`, `pop()`, `del`, `sort()` and `reverse()`.",
          "Inspect them with `len()`, `count()`, `index()`, and `in` for membership.",
          "Common mistakes: `IndexError`, changing a list while looping over it, and `b = a` sharing one list (use `.copy()`).",
        ],
        practice: {
          beginner: [
            {
              title: "Make and read a list",
              prompt: "Print the first item of `tools`, the last item (with a negative index), and how many items it has.",
              starter: py`
tools = ["python", "git", "vs code"]
`,
              solution: py`
tools = ["python", "git", "vs code"]
print(tools[0])
print(tools[-1])
print(len(tools))`,
              test: CHECK.uses("[-1]", "Use a negative index for the last item"),
            },
            {
              title: "Add and remove",
              prompt: "Append `cherry`, insert `mango` at the start, remove `banana`, then print `fruits`. Expected: `['mango', 'apple', 'cherry']`.",
              starter: py`
fruits = ["apple", "banana"]
`,
              solution: py`
fruits = ["apple", "banana"]
fruits.append("cherry")
fruits.insert(0, "mango")
fruits.remove("banana")
print(fruits)`,
              test: all(
                CHECK.uses(".append(", "Use append()"),
                CHECK.uses(".insert(", "Use insert()"),
                CHECK.uses(".remove(", "Use remove()"),
              ),
            },
            {
              title: "Is it in the list?",
              prompt: "Print whether `claude` is in `models`, then whether `llama` is.",
              starter: py`
models = ["gpt-4o", "claude", "gemini"]
`,
              solution: py`
models = ["gpt-4o", "claude", "gemini"]
print("claude" in models)
print("llama" in models)`,
              test: CHECK.uses(" in models", "Use the in operator"),
            },
          ],
          intermediate: [
            {
              title: "Slicing",
              prompt: "Using slices only, print the first three items of `nums`, the last two, and every second item.",
              starter: py`
nums = [10, 20, 30, 40, 50, 60]
`,
              solution: py`
nums = [10, 20, 30, 40, 50, 60]
print(nums[:3])
print(nums[-2:])
print(nums[::2])`,
              test: CHECK.uses("::2", "Use a step slice such as [::2] for every second item"),
            },
            {
              title: "Sort and summarize",
              prompt: "For `scores`, print: the scores sorted low to high, the highest, the lowest, the average (`sum / len`), and how many times 95 appears.",
              starter: py`
scores = [72, 95, 88, 61, 95]
`,
              solution: py`
scores = [72, 95, 88, 61, 95]
print(sorted(scores))
print(max(scores))
print(min(scores))
print(sum(scores) / len(scores))
print(scores.count(95))`,
            },
            {
              title: "Loop and collect",
              prompt: "Build `long_words` from the words longer than 2 letters, in upper case, with a `for` loop and `append()`. Expected: `['PYTHON', 'DATA']`.",
              starter: py`
words = ["ai", "python", "ml", "data"]
long_words = []
`,
              solution: py`
words = ["ai", "python", "ml", "data"]
long_words = []
for word in words:
    if len(word) > 2:
        long_words.append(word.upper())
print(long_words)`,
              test: CHECK.uses(".append(", "Collect the words with append()"),
            },
          ],
          advanced: [
            {
              title: "The shared-list trap",
              prompt: "`backup = original` doesn't copy anything: both names point at one list. Fix it so appending to `backup` leaves `original` as `[1, 2, 3]`.",
              starter: py`
original = [1, 2, 3]
backup = original
backup.append(4)
print("original:", original)
print("backup:", backup)`,
              solution: py`
original = [1, 2, 3]
backup = original.copy()
backup.append(4)
print("original:", original)
print("backup:", backup)`,
            },
            {
              title: "List comprehension",
              prompt: "Rewrite the loop as one list comprehension. Same output: `[4, 16, 36, 64, 100]`.",
              starter: py`
squares = []
for n in range(1, 11):
    if n % 2 == 0:
        squares.append(n * n)
print(squares)`,
              solution: py`
squares = [n * n for n in range(1, 11) if n % 2 == 0]
print(squares)`,
              test: CHECK.avoids(".append(", "Use a list comprehension instead of append()"),
            },
            {
              title: "Removing while looping",
              prompt: "This should keep only the odd numbers (`[1, 3, 5]`), but removing items from the list you're looping over skips some. Fix it by building a new list.",
              starter: py`
nums = [1, 2, 2, 3, 4, 4, 5]
for n in nums:
    if n % 2 == 0:
        nums.remove(n)
print(nums)`,
              solution: py`
nums = [1, 2, 2, 3, 4, 4, 5]
nums = [n for n in nums if n % 2 != 0]
print(nums)`,
            },
          ],
        },
      },
      {
        id: "dictionaries",
        title: "Dictionaries",
        points: [
          "Key → value pairs: `{\"name\": \"Ada\", \"age\": 36}` or `dict(math=95)`. Values can be anything, even other dictionaries.",
          "Read with `d[\"key\"]` (a `KeyError` if it's missing) or `d.get(\"key\", default)`.",
          "Change with `d[\"key\"] = value`, `update()`, `pop()`, `del` and `clear()`. Check for a key with `in`.",
          "Loop with `keys()`, `values()` and `items()`. Keys must be unchangeable: a list can't be a key.",
        ],
        practice: {
          beginner: [
            {
              title: "Build a profile",
              prompt: "Create a dictionary `person` with `name` Ada, `role` engineer and `years` 5. Then print `Ada has 5 years of experience`, reading the values from `person`.",
              starter: py`
# person = {...}
`,
              solution: py`
person = {"name": "Ada", "role": "engineer", "years": 5}
print(f"{person['name']} has {person['years']} years of experience")`,
              test: py`assert isinstance(person, dict) and person.get("years") == 5, "Store the details in a dictionary called person"`,
            },
            {
              title: "Update and add",
              prompt: "Lower `temperature` to 0.2, add `max_tokens` set to 500, then print `config`.",
              starter: py`
config = {"model": "gpt-4o", "temperature": 0.7}
`,
              solution: py`
config = {"model": "gpt-4o", "temperature": 0.7}
config["temperature"] = 0.2
config["max_tokens"] = 500
print(config)`,
            },
            {
              title: "Safe lookup",
              prompt: "`prices[\"cherry\"]` raises `KeyError`. Use `.get()` with a default of 0 so the code prints `1.2` and `0`.",
              starter: py`
prices = {"apple": 1.2, "banana": 0.5}
print(prices["apple"])
print(prices["cherry"])`,
              solution: py`
prices = {"apple": 1.2, "banana": 0.5}
print(prices.get("apple"))
print(prices.get("cherry", 0))`,
              test: CHECK.uses(".get(", "Use .get() with a default"),
            },
          ],
          intermediate: [
            {
              title: "Loop over items",
              prompt: "Loop over `stock.items()` and print each line as `shirts: 12`, adding ` (out of stock)` when the quantity is 0.",
              starter: py`
stock = {"shirts": 12, "jeans": 0, "hats": 5}
`,
              solution: py`
stock = {"shirts": 12, "jeans": 0, "hats": 5}
for item, qty in stock.items():
    if qty == 0:
        print(f"{item}: {qty} (out of stock)")
    else:
        print(f"{item}: {qty}")`,
              test: CHECK.uses(".items()", "Loop over stock.items()"),
            },
            {
              title: "Count words",
              prompt: "Count how often each word appears in `text` using the `counts` dictionary (`text.split()` gives the words, and `counts.get(word, 0)` helps), then print `counts`.",
              starter: py`
text = "the cat and the hat and the bat"
counts = {}
`,
              solution: py`
text = "the cat and the hat and the bat"
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print(counts)`,
            },
            {
              title: "Nested data",
              prompt: "From `user`, print the city, the second skill, and how many skills there are.",
              starter: py`
user = {
    "name": "Ada",
    "address": {"city": "London", "zip": "N1"},
    "skills": ["python", "sql"],
}
`,
              solution: py`
user = {
    "name": "Ada",
    "address": {"city": "London", "zip": "N1"},
    "skills": ["python", "sql"],
}
print(user["address"]["city"])
print(user["skills"][1])
print(len(user["skills"]))`,
              test: py`assert __source__.count("user[") >= 3, "Read each value from user with [...]"`,
            },
          ],
          advanced: [
            {
              title: "Merge settings safely",
              prompt: "Build `merged`: `defaults` with `overrides` applied, without changing `defaults`. Print `merged`, then `defaults`.",
              starter: py`
defaults = {"model": "gpt-4o-mini", "temperature": 0.7, "stream": False}
overrides = {"temperature": 0.2, "stream": True}
`,
              solution: py`
defaults = {"model": "gpt-4o-mini", "temperature": 0.7, "stream": False}
overrides = {"temperature": 0.2, "stream": True}
merged = defaults.copy()
merged.update(overrides)
print(merged)
print(defaults)`,
            },
            {
              title: "Invert a dictionary",
              prompt: "Build `names_to_codes` (country name → code) from `codes`, then print `names_to_codes[\"India\"]` and the whole dictionary.",
              starter: py`
codes = {"US": "United States", "IN": "India", "GB": "United Kingdom"}
`,
              solution: py`
codes = {"US": "United States", "IN": "India", "GB": "United Kingdom"}
names_to_codes = {}
for code, name in codes.items():
    names_to_codes[name] = code
print(names_to_codes["India"])
print(names_to_codes)`,
            },
            {
              title: "Group by first letter",
              prompt: "Group `names` into a dictionary of lists keyed by first letter, then print it. Expected: `{'a': ['ada', 'alan'], 'g': ['grace', 'guido'], 'l': ['linus']}`.",
              starter: py`
names = ["ada", "alan", "grace", "guido", "linus"]
`,
              solution: py`
names = ["ada", "alan", "grace", "guido", "linus"]
groups = {}
for name in names:
    first = name[0]
    if first not in groups:
        groups[first] = []
    groups[first].append(name)
print(groups)`,
            },
          ],
        },
      },
      {
        id: "tuples",
        title: "Tuples",
        points: [
          "Ordered and unchangeable: `point = (3, 4)`. A one-item tuple needs a comma: `(42,)`.",
          "Index and slice them like lists, but changing an item raises `TypeError`.",
          "Unpacking: `x, y = point`, and the swap `a, b = b, a`.",
          "To change one, convert it to a list and back.",
        ],
        practice: {
          beginner: [
            {
              title: "Create and read",
              prompt: "Print the red value (first), the blue value (last) and the length of `rgb`.",
              starter: py`
rgb = (255, 128, 0)
`,
              solution: py`
rgb = (255, 128, 0)
print(rgb[0])
print(rgb[-1])
print(len(rgb))`,
            },
            {
              title: "The one-item trap",
              prompt: "This prints `<class 'int'>`: parentheses alone don't make a tuple. Fix it so `single` is a one-item tuple.",
              starter: py`
single = (42)
print(type(single))`,
              solution: py`
single = (42,)
print(type(single))`,
            },
            {
              title: "Unpack a tuple",
              prompt: "Unpack `point` into `x` and `y` in one line, then print `x=3, y=4`.",
              starter: py`
point = (3, 4)
`,
              solution: py`
point = (3, 4)
x, y = point
print(f"x={x}, y={y}")`,
              test: py`
import re
assert re.search(r"\w+\s*,\s*\w+\s*=\s*point", __source__), "Unpack with x, y = point"`,
            },
          ],
          intermediate: [
            {
              title: "Tuples can't change",
              prompt: "This raises `TypeError` because tuples are immutable. Change the width to 2560 by converting to a list and back, so it prints `(2560, 1080)`.",
              starter: py`
dims = (1920, 1080)
dims[0] = 2560
print(dims)`,
              solution: py`
dims = (1920, 1080)
temp = list(dims)
temp[0] = 2560
dims = tuple(temp)
print(dims)`,
              test: all(
                CHECK.uses("list(", "Convert the tuple to a list first"),
                py`assert isinstance(dims, tuple), "dims should end up as a tuple again"`,
              ),
            },
            {
              title: "Loop over pairs",
              prompt: "Each item in `scores` is a `(name, score)` tuple. Unpack both in the `for` line and print `Ada scored 95`, one per line.",
              starter: py`
scores = [("Ada", 95), ("Alan", 88), ("Grace", 91)]
`,
              solution: py`
scores = [("Ada", 95), ("Alan", 88), ("Grace", 91)]
for name, score in scores:
    print(f"{name} scored {score}")`,
              test: py`
import re
assert re.search(r"for\s+\w+\s*,\s*\w+\s+in", __source__), "Unpack in the loop: for name, score in scores"`,
            },
            {
              title: "Count and index",
              prompt: "With tuple methods, print how many `yes` votes there are and the position of the first `no`.",
              starter: py`
votes = ("yes", "no", "yes", "yes", "no")
`,
              solution: py`
votes = ("yes", "no", "yes", "yes", "no")
print(votes.count("yes"))
print(votes.index("no"))`,
              test: all(CHECK.uses(".count(", "Use count()"), CHECK.uses(".index(", "Use index()")),
            },
          ],
          advanced: [
            {
              title: "Tuples as dictionary keys",
              prompt: "Tuples can be dictionary keys because they never change. Print the value at `(2, 3)` and whether `(1, 1)` is in `grid`, and add a comment on why a list couldn't be a key.",
              starter: py`
grid = {(0, 0): "start", (2, 3): "treasure"}
`,
              solution: py`
grid = {(0, 0): "start", (2, 3): "treasure"}
print(grid[(2, 3)])
print((1, 1) in grid)
# Keys must never change; a list can change, so it can't be a key.`,
              test: CHECK.comment,
            },
            {
              title: "Rotate three values",
              prompt: "In one line, rotate the values so `a, b, c` become `2 3 1`.",
              starter: py`
a, b, c = 1, 2, 3
# rotate here
print(a, b, c)`,
              solution: py`
a, b, c = 1, 2, 3
a, b, c = b, c, a
print(a, b, c)`,
              test: py`assert __source__.count("=") == 2, "Rotate with a single tuple assignment, no temporary variables"`,
            },
            {
              title: "Star unpacking",
              prompt: "Split `scores` with `first, *middle, last = scores` and print each part. The `*` collects the rest into a list.",
              starter: py`
scores = (99, 87, 75, 60, 42)
`,
              solution: py`
scores = (99, 87, 75, 60, 42)
first, *middle, last = scores
print(first)
print(middle)
print(last)`,
              test: CHECK.uses("*", "Use * to collect the middle values"),
            },
          ],
        },
      },
      {
        id: "sets",
        title: "Sets",
        points: [
          "Unordered collections of unique items: `set([1, 1, 2])` is `{1, 2}`.",
          "`{}` makes an empty dictionary, so an empty set is `set()`.",
          "`add()`, `remove()` (a `KeyError` if missing) and `discard()` (no error), plus fast `in` checks.",
          "Sets have no order, so you can't index them. Use `sorted()` to get a list in a fixed order.",
        ],
        practice: {
          beginner: [
            {
              title: "Count unique values",
              prompt: "Using a set, print how many unique addresses `emails` has.",
              starter: py`
emails = ["a@x.com", "b@x.com", "a@x.com", "c@x.com", "b@x.com"]
`,
              solution: py`
emails = ["a@x.com", "b@x.com", "a@x.com", "c@x.com", "b@x.com"]
print(len(set(emails)))`,
              test: CHECK.uses("set(", "Use set() to drop the duplicates"),
            },
            {
              title: "The empty-set trap",
              prompt: "`{}` makes an empty dictionary, not a set, so `.add()` fails. Fix it.",
              starter: py`
tags = {}
tags.add("python")
print(tags)`,
              solution: py`
tags = set()
tags.add("python")
print(tags)`,
            },
            {
              title: "add, discard, remove",
              prompt: "Add `git`, discard `java` (it isn't there, and `discard` doesn't mind), remove `sql`, then print `sorted(skills)`.",
              starter: py`
skills = {"python", "sql"}
`,
              solution: py`
skills = {"python", "sql"}
skills.add("git")
skills.discard("java")
skills.remove("sql")
print(sorted(skills))`,
              test: CHECK.uses(".discard(", "Use discard() for java"),
            },
          ],
          intermediate: [
            {
              title: "Compare two sets",
              prompt: "Print, each sorted: the skills both people have (`&`), all skills combined (`|`), and the ones only Alice has (`-`).",
              starter: py`
alice = {"python", "sql", "git"}
bob = {"git", "docker", "python"}
`,
              solution: py`
alice = {"python", "sql", "git"}
bob = {"git", "docker", "python"}
print(sorted(alice & bob))
print(sorted(alice | bob))
print(sorted(alice - bob))`,
              test: all(CHECK.uses("&", "Use & for the shared skills"), CHECK.uses("|", "Use | for all skills")),
            },
            {
              title: "Fast membership",
              prompt: "Print the name of each user whose role is in `allowed`, one per line.",
              starter: py`
allowed = {"admin", "editor"}
users = [("ada", "admin"), ("alan", "viewer"), ("grace", "editor")]
`,
              solution: py`
allowed = {"admin", "editor"}
users = [("ada", "admin"), ("alan", "viewer"), ("grace", "editor")]
for name, role in users:
    if role in allowed:
        print(name)`,
              test: CHECK.uses("in allowed", "Check the role with in allowed"),
            },
            {
              title: "Unique letters",
              prompt: "Print how many different letters `word` has, then those letters in alphabetical order.",
              starter: py`
word = "mississippi"
`,
              solution: py`
word = "mississippi"
letters = set(word)
print(len(letters))
print(sorted(letters))`,
            },
          ],
          advanced: [
            {
              title: "Sets have no order",
              prompt: "Sets can't be indexed, so this crashes. Print the alphabetically first colour by sorting the set into a list first.",
              starter: py`
colors = {"red", "green", "blue"}
print(colors[0])`,
              solution: py`
colors = {"red", "green", "blue"}
print(sorted(colors)[0])`,
            },
            {
              title: "Find the duplicates",
              prompt: "Print, sorted, every value that appears more than once in `items`. Keep one set for what you've `seen` and one for the `duplicates`.",
              starter: py`
items = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5]
`,
              solution: py`
items = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5]
seen = set()
duplicates = set()
for item in items:
    if item in seen:
        duplicates.add(item)
    seen.add(item)
print(sorted(duplicates))`,
            },
            {
              title: "Deduplicate, keep the order",
              prompt: "`set(names)` would lose the order. Remove duplicates but keep first appearances in order, using a `seen` set. Expected: `['ada', 'alan', 'grace', 'linus']`.",
              starter: py`
names = ["ada", "alan", "ada", "grace", "alan", "linus"]
`,
              solution: py`
names = ["ada", "alan", "ada", "grace", "alan", "linus"]
seen = set()
unique = []
for name in names:
    if name not in seen:
        seen.add(name)
        unique.append(name)
print(unique)`,
            },
          ],
        },
      },
    ],
  },
  {
    id: "functions",
    title: "Functions",
    concepts: [
      {
        id: "functions-intro",
        title: "Why functions?",
        points: [
          "A function is a named, reusable block of code: write it once, then call it whenever you need that task done.",
          "Functions stop you repeating yourself, break big programs into small pieces, and let you fix or test each piece on its own.",
          "You already call built-in functions like `print()` and `len()`. Now you write your own.",
        ],
      },
      {
        id: "defining-functions",
        title: "Defining functions",
        points: [
          "`def name():`, a colon, then an indented body. Call it with parentheses, `name()`: without them nothing runs.",
          "Name functions in lowercase with underscores, and say what they do: `calculate_total`, not `func1`.",
          "Variables created inside a function are local and disappear when it ends. Functions can read global variables.",
          "Changing a global needs the `global` keyword, but passing values in and returning results is clearer.",
        ],
        practice: {
          beginner: [
            {
              title: "Your first function",
              prompt: "Define a function `greet()` that prints `Hello, world!` and then `Welcome to Python!`. Call it once.",
              starter: py`
# Define greet() here, then call it
`,
              solution: py`
def greet():
    print("Hello, world!")
    print("Welcome to Python!")


greet()`,
              test: CHECK.defines("greet"),
            },
            {
              title: "Forgotten parentheses",
              prompt: "This should say goodbye three times but prints nothing. Fix the three calls.",
              starter: py`
def say_goodbye():
    print("Goodbye!")
    print("See you later!")


say_goodbye
say_goodbye
say_goodbye`,
              solution: py`
def say_goodbye():
    print("Goodbye!")
    print("See you later!")


say_goodbye()
say_goodbye()
say_goodbye()`,
            },
            {
              title: "Fix the definition",
              prompt: "This function has two mistakes: a missing colon, and a body that isn't indented. Fix them so it prints `Nice weather!`.",
              starter: py`
def check_weather()
temperature = 25
if temperature > 30:
    print("It's hot!")
else:
    print("Nice weather!")


check_weather()`,
              solution: py`
def check_weather():
    temperature = 25
    if temperature > 30:
        print("It's hot!")
    else:
        print("Nice weather!")


check_weather()`,
            },
          ],
          intermediate: [
            {
              title: "Functions with logic",
              prompt: "Complete `check_weather()`: print `It's hot!` above 30, `Nice weather!` from 15 to 30, and `It's cold!` below 15. It reads the global `temperature`; the check tries other temperatures.",
              starter: py`
temperature = 25


def check_weather():
    pass  # replace with your if/elif/else


check_weather()`,
              solution: py`
temperature = 25


def check_weather():
    if temperature > 30:
        print("It's hot!")
    elif temperature >= 15:
        print("Nice weather!")
    else:
        print("It's cold!")


check_weather()`,
              test: py`
assert __rerun__(temperature=35) == "It's hot!", "35 should print It's hot!"
assert __rerun__(temperature=15) == "Nice weather!", "15 should print Nice weather!"
assert __rerun__(temperature=5) == "It's cold!", "5 should print It's cold!"`,
            },
            {
              title: "Local variables stay inside",
              prompt: "This crashes with `NameError`: `price` and `tax` only exist inside the function. Move the `print` into the function so it prints `Total: 110.0`.",
              starter: py`
def calculate_price():
    price = 100
    tax = price * 0.1


calculate_price()
print(f"Total: {price + tax}")`,
              solution: py`
def calculate_price():
    price = 100
    tax = price * 0.1
    print(f"Total: {price + tax}")


calculate_price()`,
              test: py`assert "price" not in globals(), "Keep price inside the function"`,
            },
            {
              title: "Change a global",
              prompt: "This crashes with `UnboundLocalError`: assigning to `counter` inside the function makes it local. Use the `global` keyword so the program prints `3`.",
              starter: py`
counter = 0


def increment():
    counter += 1


increment()
increment()
increment()
print(counter)`,
              solution: py`
counter = 0


def increment():
    global counter
    counter += 1


increment()
increment()
increment()
print(counter)`,
            },
          ],
          advanced: [
            {
              title: "Functions calling functions",
              prompt: "Write `print_line()` that prints 20 dashes, and `print_title()` that calls `print_line()`, prints `SALES REPORT`, then calls `print_line()` again. Call `print_title()`.",
              starter: py`
# print_line(): prints 20 dashes
# print_title(): a line, "SALES REPORT", a line
`,
              solution: py`
def print_line():
    print("-" * 20)


def print_title():
    print_line()
    print("SALES REPORT")
    print_line()


print_title()`,
              test: all(
                CHECK.defines("print_line"),
                CHECK.defines("print_title"),
                py`assert __printed__(print_line) == "-" * 20, "print_line() should print 20 dashes"`,
                py`assert __source__.count("print_line()") >= 3, "Call print_line() from print_title() instead of repeating the dashes"`,
              ),
            },
            {
              title: "Replace the global",
              prompt: "Rewrite this without `global`: write `add_amounts(current_total, amount)` that returns the new total, and update `total` with its result. It should still print `30`.",
              starter: py`
total = 0


def add_to_total(amount):
    global total
    total += amount


add_to_total(10)
add_to_total(20)
print(total)`,
              solution: py`
def add_amounts(current_total, amount):
    return current_total + amount


total = 0
total = add_amounts(total, 10)
total = add_amounts(total, 20)
print(total)`,
              test: all(
                CHECK.avoids("global", "Don't use the global keyword"),
                CHECK.defines("add_amounts"),
                py`assert add_amounts(5, 7) == 12, "add_amounts(5, 7) should return 12"`,
              ),
            },
            {
              title: "Functions are values",
              prompt: "A function name without `()` is the function itself. Put `morning` and `evening` (not called) in a list named `routines`, then loop over the list and call each one.",
              starter: py`
def morning():
    print("Good morning!")


def evening():
    print("Good evening!")


# routines = [...]
`,
              solution: py`
def morning():
    print("Good morning!")


def evening():
    print("Good evening!")


routines = [morning, evening]
for routine in routines:
    routine()`,
              test: py`assert routines == [morning, evening], "routines should hold the two functions themselves, in order"`,
            },
          ],
        },
      },
      {
        id: "parameters",
        title: "Parameters",
        points: [
          "Parameters are the names in the definition; arguments are the values you pass in the call.",
          "Arguments match parameters by position, so order matters, or by name with keyword arguments: `greet(name='Ada')`.",
          "A default makes a parameter optional: `def greet(name, greeting='Hello')`. Required parameters come first.",
          "Common mistakes: the wrong number of arguments (`TypeError`), and a list as a default value (use `None` instead).",
        ],
        practice: {
          beginner: [
            {
              title: "Greet anyone",
              prompt: "Write `greet(name)` that prints `Hello, {name}!`, then call it with `Alice` and with `Bob`.",
              starter: py`
# Define greet(name), then call it twice
`,
              solution: py`
def greet(name):
    print(f"Hello, {name}!")


greet("Alice")
greet("Bob")`,
              test: all(
                CHECK.defines("greet"),
                py`assert __printed__(greet, "Zoe") == "Hello, Zoe!", "greet('Zoe') should print Hello, Zoe!"`,
              ),
            },
            {
              title: "Two parameters",
              prompt: "Write `introduce(name, age)` that prints `My name is {name}` and then `I am {age} years old`. Call it with `Alice` and `25`.",
              starter: py`
# Define introduce(name, age), then call it
`,
              solution: py`
def introduce(name, age):
    print(f"My name is {name}")
    print(f"I am {age} years old")


introduce("Alice", 25)`,
              test: all(
                CHECK.defines("introduce"),
                py`assert __printed__(introduce, "Bob", 30) == "My name is Bob\nI am 30 years old", "introduce('Bob', 30) should print both lines for Bob"`,
              ),
            },
            {
              title: "Fix the argument count",
              prompt: "Both calls crash with `TypeError`: one passes too few arguments, one too many. Fix the calls (not the function) so they print `Hi Alice, you're 25` and `Hi Bob, you're 30`.",
              starter: py`
def greet(name, age):
    print(f"Hi {name}, you're {age}")


greet("Alice")
greet("Bob", 30, "NYC")`,
              solution: py`
def greet(name, age):
    print(f"Hi {name}, you're {age}")


greet("Alice", 25)
greet("Bob", 30)`,
              test: CHECK.uses("def greet(name, age):", "Fix the calls, not the function"),
            },
          ],
          intermediate: [
            {
              title: "A default greeting",
              prompt: "`greet('Alice')` crashes because `greeting` is required. Give it the default `'Hello'`, so the program prints `Hello, Alice!` and `Hi, Bob!`.",
              starter: py`
def greet(name, greeting):
    print(f"{greeting}, {name}!")


greet("Alice")
greet("Bob", "Hi")`,
              solution: py`
def greet(name, greeting="Hello"):
    print(f"{greeting}, {name}!")


greet("Alice")
greet("Bob", "Hi")`,
              test: py`assert __printed__(greet, "Zoe") == "Hello, Zoe!", "greet('Zoe') should use the default greeting"`,
            },
            {
              title: "Keyword arguments",
              prompt: "The values are in the wrong order, so this prints `NYC, 25, from Alice`. Keep them in this order but name each one (`city=`, `age=`, `name=`), so it prints `Alice, 25, from NYC`.",
              starter: py`
def create_profile(name, age, city):
    print(f"{name}, {age}, from {city}")


create_profile("NYC", 25, "Alice")`,
              solution: py`
def create_profile(name, age, city):
    print(f"{name}, {age}, from {city}")


create_profile(city="NYC", age=25, name="Alice")`,
              test: all(CHECK.uses("city=", "Pass city by name"), CHECK.uses("name=", "Pass name by name")),
            },
            {
              title: "Defaults go last",
              prompt: "This is a `SyntaxError`: a parameter with a default can't come before one without. Reorder the parameters so it prints `One medium latte` and `One small flat white`.",
              starter: py`
def order_coffee(size="medium", drink):
    print(f"One {size} {drink}")


order_coffee("latte")
order_coffee("flat white", "small")`,
              solution: py`
def order_coffee(drink, size="medium"):
    print(f"One {size} {drink}")


order_coffee("latte")
order_coffee("flat white", "small")`,
              test: py`assert __printed__(order_coffee, "mocha") == "One medium mocha", "order_coffee('mocha') should default to medium"`,
            },
          ],
          advanced: [
            {
              title: "Calculate a total",
              prompt: "Write `calculate_total(price, tax_rate, discount=0)` that prints the price plus tax, minus the discount, as `Total: $98.00` (two decimals). Call it with `(100, 0.08, 10)` and `(50, 0.2)`.",
              starter: py`
# calculate_total(price, tax_rate, discount=0)
`,
              solution: py`
def calculate_total(price, tax_rate, discount=0):
    tax = price * tax_rate
    final_price = price + tax - discount
    print(f"Total: ${"$"}{final_price:.2f}")


calculate_total(100, 0.08, 10)
calculate_total(50, 0.2)`,
              test: all(
                CHECK.defines("calculate_total"),
                py`assert __printed__(calculate_total, 200, 0.1) == "Total: $220.00", "calculate_total(200, 0.1) should print Total: $220.00"`,
                py`assert __printed__(calculate_total, 200, 0.1, discount=20) == "Total: $200.00", "discount=20 should take 20 off"`,
              ),
            },
            {
              title: "The mutable default trap",
              prompt: "Each call should start a fresh list, printing `['milk']` and then `['eggs']`, but the default list is shared between calls. Use `None` as the default and create the list inside.",
              starter: py`
def add_item(item, items=[]):
    items.append(item)
    print(items)


add_item("milk")
add_item("eggs")`,
              solution: py`
def add_item(item, items=None):
    if items is None:
        items = []
    items.append(item)
    print(items)


add_item("milk")
add_item("eggs")`,
              test: py`
assert __printed__(add_item, "tea") == "['tea']", "Every call without a list should start a new one"
assert __printed__(add_item, "b", ["a"]) == "['a', 'b']", "Passing a list should still add to it"`,
            },
            {
              title: "Skip a default by name",
              prompt: "Write `describe_model(name, provider='OpenAI', max_tokens=100)` that prints e.g. `gpt-4o by OpenAI (100 tokens)`. Call it for `gpt-4o` with the defaults, `claude` with provider `Anthropic`, and `llama` with `max_tokens` 500 but the default provider.",
              starter: py`
# describe_model(name, provider="OpenAI", max_tokens=100)
`,
              solution: py`
def describe_model(name, provider="OpenAI", max_tokens=100):
    print(f"{name} by {provider} ({max_tokens} tokens)")


describe_model("gpt-4o")
describe_model("claude", provider="Anthropic")
describe_model("llama", max_tokens=500)`,
              test: all(
                CHECK.uses("max_tokens=500", "Pass max_tokens=500 by name to skip provider"),
                py`assert __printed__(describe_model, "x", max_tokens=1) == "x by OpenAI (1 tokens)", "Keep the defaults OpenAI and 100"`,
              ),
            },
          ],
        },
      },
      {
        id: "return-values",
        title: "Return values",
        points: [
          "`return value` hands a result back to the caller, so you can store it, use it in an expression, or pass it on.",
          "Python leaves the function as soon as it reaches `return`; code after it never runs.",
          "Without `return`, a function gives back `None`. Return a value you want to use; print only to show something.",
          "Return several values separated by commas (a tuple) and unpack them: `low, high = get_min_max(numbers)`.",
        ],
        practice: {
          beginner: [
            {
              title: "Return, don't print",
              prompt: "`add()` prints its result instead of returning it, so `result` is `None`. Make it return the sum, so the only output is `The result is 8`.",
              starter: py`
def add(a, b):
    print(a + b)


result = add(5, 3)
print(f"The result is {result}")`,
              solution: py`
def add(a, b):
    return a + b


result = add(5, 3)
print(f"The result is {result}")`,
              test: py`assert add(2, 2) == 4, "add(2, 2) should return 4"`,
            },
            {
              title: "Area of a room",
              prompt: "Write `calculate_area(width, height)` that returns the area (don't print inside it). Use it to print `Room size: 120 sq ft` for a 10 × 12 room.",
              starter: py`
# calculate_area(width, height) returns width * height
`,
              solution: py`
def calculate_area(width, height):
    return width * height


room_area = calculate_area(10, 12)
print(f"Room size: {room_area} sq ft")`,
              test: py`
assert calculate_area(3, 4) == 12, "calculate_area(3, 4) should return 12"
assert __printed__(calculate_area, 1, 1) == "", "Return the area instead of printing it"`,
            },
            {
              title: "Use the result",
              prompt: "Using `double()`, print `double(5) + double(3)`, then print `Big number!` if `double(7)` is greater than 10.",
              starter: py`
def double(number):
    return number * 2


# 1. Print double(5) + double(3)
# 2. Print "Big number!" if double(7) is greater than 10
`,
              solution: py`
def double(number):
    return number * 2


print(double(5) + double(3))
if double(7) > 10:
    print("Big number!")`,
              test: py`
code = "\n".join(line.split("#")[0] for line in __source__.splitlines())
assert code.count("double(") >= 4, "Call double() for each value instead of typing the results"`,
            },
          ],
          intermediate: [
            {
              title: "Code after return",
              prompt: "The `print` after `return` never runs. Fix the order so the program prints `Checking status...` and then `Done`.",
              starter: py`
def get_status():
    return "Done"
    print("Checking status...")


print(get_status())`,
              solution: py`
def get_status():
    print("Checking status...")
    return "Done"


print(get_status())`,
            },
            {
              title: "Min and max together",
              prompt: "Write `get_min_max(numbers)` that returns the smallest and the largest number together. Unpack the result and print `Min: 1, Max: 9` for `numbers`.",
              starter: py`
numbers = [5, 2, 8, 1, 9]
`,
              solution: py`
def get_min_max(numbers):
    return min(numbers), max(numbers)


numbers = [5, 2, 8, 1, 9]
minimum, maximum = get_min_max(numbers)
print(f"Min: {minimum}, Max: {maximum}")`,
              test: py`assert get_min_max([4, 2, 7]) == (2, 7), "get_min_max([4, 2, 7]) should return (2, 7)"`,
            },
            {
              title: "The forgotten return",
              prompt: "This crashes with `TypeError` because `calculate_total` gives back `None`. Fix the function so the program prints `65`.",
              starter: py`
def calculate_total(items):
    total = sum(items)


subtotal = calculate_total([10, 20, 30])
print(subtotal + 5)`,
              solution: py`
def calculate_total(items):
    total = sum(items)
    return total


subtotal = calculate_total([10, 20, 30])
print(subtotal + 5)`,
              test: py`assert calculate_total([1, 2]) == 3, "calculate_total([1, 2]) should return 3"`,
            },
          ],
          advanced: [
            {
              title: "Return early",
              prompt: "Write `grade(score)` that returns `A` (90+), `B` (80+), `C` (70+) or `F`, with a separate `return` inside each `if` and no `elif`. Print the grades for 95, 85, 72 and 40, one per line.",
              starter: py`
# grade(score) returns "A", "B", "C" or "F"
`,
              solution: py`
def grade(score):
    if score >= 90:
        return "A"
    if score >= 80:
        return "B"
    if score >= 70:
        return "C"
    return "F"


for score in [95, 85, 72, 40]:
    print(grade(score))`,
              test: all(
                CHECK.avoids("elif", "Use early returns instead of elif"),
                py`
for score, expected in [(90, "A"), (80, "B"), (70, "C"), (69, "F")]:
    assert grade(score) == expected, f"grade({score}) should return {expected}"`,
              ),
            },
            {
              title: "Chain functions",
              prompt: "Write `clean_text(text)` (strip the spaces, lowercase) and `remove_punctuation(text)` (drop `.` and `,`), each returning the new text. Print `remove_punctuation(clean_text(text))`, which gives `hello world`.",
              starter: py`
text = "  Hello, World.  "
`,
              solution: py`
def clean_text(text):
    return text.strip().lower()


def remove_punctuation(text):
    return text.replace(".", "").replace(",", "")


text = "  Hello, World.  "
print(remove_punctuation(clean_text(text)))`,
              test: py`
assert clean_text("  AI  ") == "ai", "clean_text('  AI  ') should return 'ai'"
assert remove_punctuation("a.b,c") == "abc", "remove_punctuation('a.b,c') should return 'abc'"`,
            },
            {
              title: "Return a dictionary",
              prompt: "Write `summarize(numbers)` that returns a dictionary with the keys `count`, `total` and `average`, in that order. Print `summarize(scores)`.",
              starter: py`
scores = [4, 8, 6]
`,
              solution: py`
def summarize(numbers):
    total = sum(numbers)
    return {"count": len(numbers), "total": total, "average": total / len(numbers)}


scores = [4, 8, 6]
print(summarize(scores))`,
              test: py`assert summarize([1, 3]) == {"count": 2, "total": 4, "average": 2.0}, "summarize([1, 3]) should return count 2, total 4, average 2.0"`,
            },
          ],
        },
      },
    ],
  },
  {
    id: "external-tools",
    title: "External tools & APIs",
    concepts: [
      {
        id: "external-tools-intro",
        title: "Beyond built-in Python",
        points: [
          "Packages are pre-written Python files (functions and classes) that you import to add new capabilities.",
          "Built-in packages come with Python; external ones like `requests`, `pandas` and `openai` are installed into your virtual environment.",
          "When you need something, search for “Python package for [task]” on PyPI, or ask an AI assistant to compare options.",
        ],
      },
      {
        id: "import-packages",
        title: "Import packages",
        points: [
          "A module is one `.py` file; a package is a folder of modules.",
          "`import math` then `math.sqrt()`; `from math import sqrt, pi` to use the names directly; or an alias, `import pandas as pd`.",
          "Avoid `from module import *`, and never reuse a module's name for a variable: `datetime = '2024'` hides the module.",
          "`pip freeze > requirements.txt` records your packages; `pip install -r requirements.txt` installs them elsewhere.",
        ],
        practice: {
          beginner: [
            {
              title: "Turn data into JSON",
              prompt: "Use the built-in `json` module: print `data` as a JSON string with `json.dumps()`, then print the type of that string.",
              starter: py`
import json

data = {"name": "Alice", "age": 30}
`,
              solution: py`
import json

data = {"name": "Alice", "age": 30}
json_string = json.dumps(data)
print(json_string)
print(type(json_string))`,
              test: CHECK.uses("json.dumps(", "Use json.dumps()"),
            },
            {
              title: "Dates from datetime",
              prompt: "Import just `date` from the built-in `datetime` module. Make `date(2024, 1, 15)`, print it, then print its weekday name with `.strftime('%A')`.",
              starter: py`
# from datetime import ...
`,
              solution: py`
from datetime import date

launch = date(2024, 1, 15)
print(launch)
print(launch.strftime("%A"))`,
              test: CHECK.uses("from datetime import date", "Import date with from datetime import date"),
            },
            {
              title: "Fix the name conflict",
              prompt: "Assigning a string to `datetime` replaced the module, so the last line crashes. Store the text in `date_string` instead, keeping both prints working.",
              starter: py`
import datetime

datetime = "2024-01-01"
print(datetime)
print(datetime.date(2024, 3, 1))`,
              solution: py`
import datetime

date_string = "2024-01-01"
print(date_string)
print(datetime.date(2024, 3, 1))`,
              test: py`
import types
assert isinstance(datetime, types.ModuleType), "datetime should still be the module"
assert date_string == "2024-01-01", "Store the text in date_string"`,
            },
          ],
          intermediate: [
            {
              title: "No star imports",
              prompt: "`from math import *` pulls in every name, which hides where things come from. Import only `pi` and `sqrt` by name; the output stays the same.",
              starter: py`
from math import *

radius = 3
print(round(pi * radius ** 2, 2))
print(sqrt(49))`,
              solution: py`
from math import pi, sqrt

radius = 3
print(round(pi * radius ** 2, 2))
print(sqrt(49))`,
              test: all(
                CHECK.avoids("import *", "Import the names you need instead of *"),
                CHECK.uses("from math import", "Keep importing from math"),
              ),
            },
            {
              title: "Read requirements.txt",
              prompt: "`requirements` holds a requirements.txt file. Print each package and its version on its own line, e.g. `requests 2.31.0`. The check tries other requirements.",
              starter: py`
requirements = "requests==2.31.0\npandas==2.2.0\nnumpy==1.26.4"
`,
              solution: py`
requirements = "requests==2.31.0\npandas==2.2.0\nnumpy==1.26.4"
for line in requirements.splitlines():
    package, version = line.split("==")
    print(package, version)`,
              test: py`assert __rerun__(requirements="openai==1.0.0") == "openai 1.0.0", "With 'openai==1.0.0' it should print openai 1.0.0"`,
            },
            {
              title: "Counter instead of a loop",
              prompt: "The built-in `collections` module already counts things. Replace the loop with `Counter` and print the 2 most common words using `.most_common(2)`.",
              starter: py`
words = ["ai", "python", "ai", "data", "python", "ai"]
counts = {}
for word in words:
    counts[word] = counts.get(word, 0) + 1
print(counts)`,
              solution: py`
from collections import Counter

words = ["ai", "python", "ai", "data", "python", "ai"]
counts = Counter(words)
print(counts.most_common(2))`,
              test: CHECK.uses("Counter(", "Use Counter from collections"),
            },
          ],
          advanced: [
            {
              title: "Write your own module",
              prompt: "A module is just a `.py` file. The setup writes `greetings.py`. Import it two ways: `import greetings` to call `greetings.hello('Ada')`, then `from greetings import hello` to call `hello('Grace')`.",
              starter: py`
# Setup: greetings.py, a module next to this script (leave this part as is)
with open("greetings.py", "w") as f:
    f.write('def hello(name):\n    print(f"Hello, {name}!")\n')

# Your code below
`,
              solution: py`
with open("greetings.py", "w") as f:
    f.write('def hello(name):\n    print(f"Hello, {name}!")\n')

import greetings
from greetings import hello

greetings.hello("Ada")
hello("Grace")`,
              test: all(
                CHECK.uses("import greetings", "Use import greetings"),
                CHECK.uses("from greetings import hello", "Use from greetings import hello"),
              ),
            },
            {
              title: "Import from a package",
              prompt: "A package is a folder of modules, and you reach inside it with dots. The setup makes `tools/text.py`. Import `shout` from it and print `shout('hello')`.",
              starter: py`
import os

# Setup: the tools package with a text module (leave this part as is)
os.makedirs("tools", exist_ok=True)
with open("tools/__init__.py", "w") as f:
    f.write("")
with open("tools/text.py", "w") as f:
    f.write('def shout(text):\n    return text.upper() + "!"\n')

# Your code below
`,
              solution: py`
import os

os.makedirs("tools", exist_ok=True)
with open("tools/__init__.py", "w") as f:
    f.write("")
with open("tools/text.py", "w") as f:
    f.write('def shout(text):\n    return text.upper() + "!"\n')

from tools.text import shout

print(shout("hello"))`,
              test: CHECK.uses("tools.text", "Use dots to reach the module: tools.text"),
            },
            {
              title: "Readable JSON",
              prompt: "Print `config` as JSON people can read: indented by 2 spaces, with the keys sorted alphabetically. `json.dumps()` has an option for each.",
              starter: py`
import json

config = {"model": "gpt-4o", "temperature": 0.7, "max_tokens": 500}
print(json.dumps(config))`,
              solution: py`
import json

config = {"model": "gpt-4o", "temperature": 0.7, "max_tokens": 500}
print(json.dumps(config, indent=2, sort_keys=True))`,
              test: all(CHECK.uses("indent=2", "Indent by 2"), CHECK.uses("sort_keys=True", "Sort the keys")),
            },
          ],
        },
      },
      {
        id: "working-with-apis",
        title: "Working with APIs",
        points: [
          "An API lets your code ask another system for data, like a waiter taking your order: send a request to a URL with parameters, get a response back.",
          "Responses usually come as JSON, which `response.json()` (from `requests`) turns into Python dictionaries and lists.",
          "Dig into nested data one key at a time: `data['current']['temperature_2m']`. Wrap a request in a function to reuse it.",
          "This editor has no internet, so each exercise gives you the response text and you parse it with `json.loads()`, which is what `response.json()` does.",
        ],
        practice: {
          beginner: [
            {
              title: "Read the temperature",
              prompt: "Pull the temperature out of the nested response and print `Temperature in Paris: 20.0°C`. The check tries another response.",
              starter: py`
import json

response_text = '{"latitude": 48.84, "longitude": 2.36, "current_units": {"temperature_2m": "°C"}, "current": {"time": "2025-08-01T08:30", "temperature_2m": 20.0}}'
data = json.loads(response_text)  # what response.json() does
`,
              solution: py`
import json

response_text = '{"latitude": 48.84, "longitude": 2.36, "current_units": {"temperature_2m": "°C"}, "current": {"time": "2025-08-01T08:30", "temperature_2m": 20.0}}'
data = json.loads(response_text)
temperature = data["current"]["temperature_2m"]
print(f"Temperature in Paris: {temperature}°C")`,
              test: py`assert __rerun__(response_text='{"current": {"temperature_2m": 25.5}}') == "Temperature in Paris: 25.5°C", "Read the temperature from the data instead of typing it"`,
            },
            {
              title: "Build the request URL",
              prompt: "Use an f-string to build and print the Open-Meteo URL: `https://api.open-meteo.com/v1/forecast?latitude=48.85&longitude=2.35&current=temperature_2m`. The check tries other coordinates.",
              starter: py`
latitude = 48.85
longitude = 2.35
`,
              solution: py`
latitude = 48.85
longitude = 2.35
url = f"https://api.open-meteo.com/v1/forecast?latitude={latitude}&longitude={longitude}&current=temperature_2m"
print(url)`,
              test: py`assert "latitude=51.5&longitude=-0.12" in __rerun__(latitude=51.5, longitude=-0.12), "Put latitude and longitude into the URL with an f-string"`,
            },
            {
              title: "Explore the response",
              prompt: "When you meet a new API, look at its shape first. Print the top-level keys of `data` as a list, then the keys inside `current`.",
              starter: py`
import json

response_text = '{"latitude": 48.84, "longitude": 2.36, "timezone": "GMT", "current": {"time": "2025-08-01T08:30", "temperature_2m": 20.0}}'
data = json.loads(response_text)
`,
              solution: py`
import json

response_text = '{"latitude": 48.84, "longitude": 2.36, "timezone": "GMT", "current": {"time": "2025-08-01T08:30", "temperature_2m": 20.0}}'
data = json.loads(response_text)
print(list(data.keys()))
print(list(data["current"].keys()))`,
              test: py`assert __rerun__(response_text='{"a": 1, "current": {"b": 2}}') == "['a', 'current']\n['b']", "Print the keys from the data instead of typing them"`,
            },
          ],
          intermediate: [
            {
              title: "Wrap it in a function",
              prompt: "Write `get_temperature(response_text)` that parses the JSON and returns the temperature. Use it in a loop to print `Paris: 20.0°C` and the same for each city.",
              starter: py`
import json

responses = {
    "Paris": '{"current": {"temperature_2m": 20.0}}',
    "London": '{"current": {"temperature_2m": 17.5}}',
    "Tokyo": '{"current": {"temperature_2m": 28.1}}',
}
`,
              solution: py`
import json

responses = {
    "Paris": '{"current": {"temperature_2m": 20.0}}',
    "London": '{"current": {"temperature_2m": 17.5}}',
    "Tokyo": '{"current": {"temperature_2m": 28.1}}',
}


def get_temperature(response_text):
    data = json.loads(response_text)
    return data["current"]["temperature_2m"]


for city, response_text in responses.items():
    print(f"{city}: {get_temperature(response_text)}°C")`,
              test: all(
                CHECK.defines("get_temperature"),
                py`assert get_temperature('{"current": {"temperature_2m": 1.5}}') == 1.5, "get_temperature() should return the temperature from any response"`,
              ),
            },
            {
              title: "Daily data as lists",
              prompt: "Daily forecasts come as parallel lists. Print one line per day, e.g. `2024-01-08: 12.3°C` (`zip()` walks two lists together). The check tries another response.",
              starter: py`
import json

response_text = '{"daily": {"time": ["2024-01-08", "2024-01-09", "2024-01-10"], "temperature_2m_max": [12.3, 11.8, 13.5]}}'
data = json.loads(response_text)
`,
              solution: py`
import json

response_text = '{"daily": {"time": ["2024-01-08", "2024-01-09", "2024-01-10"], "temperature_2m_max": [12.3, 11.8, 13.5]}}'
data = json.loads(response_text)
daily = data["daily"]
for day, high in zip(daily["time"], daily["temperature_2m_max"]):
    print(f"{day}: {high}°C")`,
              test: py`assert __rerun__(response_text='{"daily": {"time": ["2025-01-01"], "temperature_2m_max": [1.0]}}') == "2025-01-01: 1.0°C", "Loop over the days in the data"`,
            },
            {
              title: "When data is missing",
              prompt: "Some responses have no `current` data, so this crashes with `KeyError`. Print `Atlantis: no data` for those instead, using `in` or `.get()`.",
              starter: py`
import json

responses = {
    "Paris": '{"current": {"temperature_2m": 20.0}}',
    "Atlantis": '{"error": true, "reason": "Unknown location"}',
}
for city, response_text in responses.items():
    data = json.loads(response_text)
    print(f"{city}: {data['current']['temperature_2m']}°C")`,
              solution: py`
import json

responses = {
    "Paris": '{"current": {"temperature_2m": 20.0}}',
    "Atlantis": '{"error": true, "reason": "Unknown location"}',
}
for city, response_text in responses.items():
    data = json.loads(response_text)
    if "current" in data:
        print(f"{city}: {data['current']['temperature_2m']}°C")
    else:
        print(f"{city}: no data")`,
            },
          ],
          advanced: [
            {
              title: "Find the warmest city",
              prompt: "Loop over the parsed responses and print the warmest city as `Warmest: Tokyo (28.1°C)`. The check tries other cities.",
              starter: py`
import json

responses_text = '{"Paris": {"current": {"temperature_2m": 20.0}}, "London": {"current": {"temperature_2m": 17.5}}, "Tokyo": {"current": {"temperature_2m": 28.1}}}'
cities = json.loads(responses_text)
`,
              solution: py`
import json

responses_text = '{"Paris": {"current": {"temperature_2m": 20.0}}, "London": {"current": {"temperature_2m": 17.5}}, "Tokyo": {"current": {"temperature_2m": 28.1}}}'
cities = json.loads(responses_text)
best_city = None
best_temp = None
for city, data in cities.items():
    temperature = data["current"]["temperature_2m"]
    if best_temp is None or temperature > best_temp:
        best_city = city
        best_temp = temperature
print(f"Warmest: {best_city} ({best_temp}°C)")`,
              test: py`assert __rerun__(responses_text='{"Oslo": {"current": {"temperature_2m": -3.0}}, "Rome": {"current": {"temperature_2m": 14.0}}}') == "Warmest: Rome (14.0°C)", "Find the warmest city in any set of responses"`,
            },
            {
              title: "Check the status first",
              prompt: "Real APIs fail. `fake_get(city)` stands in for `requests.get()` and returns a status code and the text. Write `get_weather(city)` that returns the temperature, or `None` unless the status is 200. Then print `Paris: 20.0°C` and `Atlantis: request failed`.",
              starter: py`
import json


def fake_get(city):
    """Stands in for requests.get(): returns (status_code, response_text)."""
    if city == "Paris":
        return 200, '{"current": {"temperature_2m": 20.0}}'
    return 404, '{"reason": "Not found"}'


# get_weather(city) returns the temperature, or None if the status isn't 200
`,
              solution: py`
import json


def fake_get(city):
    """Stands in for requests.get(): returns (status_code, response_text)."""
    if city == "Paris":
        return 200, '{"current": {"temperature_2m": 20.0}}'
    return 404, '{"reason": "Not found"}'


def get_weather(city):
    status_code, response_text = fake_get(city)
    if status_code != 200:
        return None
    return json.loads(response_text)["current"]["temperature_2m"]


for city in ["Paris", "Atlantis"]:
    temperature = get_weather(city)
    if temperature is None:
        print(f"{city}: request failed")
    else:
        print(f"{city}: {temperature}°C")`,
              test: all(
                CHECK.defines("get_weather"),
                py`
assert get_weather("Paris") == 20.0, "get_weather('Paris') should return 20.0"
assert get_weather("Nowhere") is None, "get_weather() should return None when the status isn't 200"`,
              ),
            },
            {
              title: "Build query parameters",
              prompt: "`requests.get(url, params=...)` builds the part after `?` from a dictionary. Do it yourself: print `base_url`, a `?`, then each `key=value` joined with `&`. The check tries other parameters.",
              starter: py`
base_url = "https://api.open-meteo.com/v1/forecast"
params = {"latitude": 48.85, "longitude": 2.35, "current": "temperature_2m"}
`,
              solution: py`
base_url = "https://api.open-meteo.com/v1/forecast"
params = {"latitude": 48.85, "longitude": 2.35, "current": "temperature_2m"}
pairs = []
for key, value in params.items():
    pairs.append(f"{key}={value}")
print(base_url + "?" + "&".join(pairs))`,
              test: py`assert __rerun__(params={"a": 1, "b": "x"}) == "https://api.open-meteo.com/v1/forecast?a=1&b=x", "Build the query from whatever is in params"`,
            },
          ],
        },
      },
      {
        id: "working-with-data",
        title: "Working with data",
        points: [
          "Real analysis chains it together: fetch data from an API, load it into a pandas DataFrame, add columns, chart it and save it.",
          "`datetime` and `timedelta` work out dates such as a week ago; `strftime('%Y-%m-%d')` formats them for an API.",
          "`pd.DataFrame({...})` builds a table from lists; `df['col']` is a column, and maths on columns makes new ones.",
          "`os.makedirs('data', exist_ok=True)` creates a folder and `df.to_csv(path, index=False)` saves the table.",
          "pandas downloads the first time you run it here, which takes a few seconds. Charts (matplotlib) aren't part of these exercises.",
        ],
        practice: {
          beginner: [
            {
              title: "A week ago",
              prompt: "Use `timedelta` to print the date 7 days before `today`, then `today` itself, both as `YYYY-MM-DD` with `strftime`.",
              starter: py`
from datetime import datetime, timedelta

today = datetime(2024, 1, 15)
`,
              solution: py`
from datetime import datetime, timedelta

today = datetime(2024, 1, 15)
week_ago = today - timedelta(days=7)
print(week_ago.strftime("%Y-%m-%d"))
print(today.strftime("%Y-%m-%d"))`,
              test: all(
                CHECK.uses("timedelta(days=7)", "Subtract timedelta(days=7)"),
                CHECK.uses("strftime(", "Format the dates with strftime()"),
              ),
            },
            {
              title: "Build a DataFrame",
              prompt: "Make `df`, a DataFrame with the columns `date`, `max_temp` and `min_temp` taken from `daily`, then print it.",
              starter: py`
${WEATHER_DAILY}
# df = pd.DataFrame({...})
`,
              solution: py`
${WEATHER_DF}print(df)`,
              test: py`assert list(df.columns) == ["date", "max_temp", "min_temp"], "Name the columns date, max_temp and min_temp"`,
            },
            {
              title: "Add a column",
              prompt: "Add an `avg_temp` column, the average of `max_temp` and `min_temp` for each day, then print `df`.",
              starter: py`
${WEATHER_DF}`,
              solution: py`
${WEATHER_DF}df["avg_temp"] = (df["max_temp"] + df["min_temp"]) / 2
print(df)`,
              test: py`assert "avg_temp" in df.columns, "Add a column named avg_temp"`,
            },
          ],
          intermediate: [
            {
              title: "Average temperature",
              prompt: "Print the mean of the `avg_temp` column as `Average temperature: 7.9°C` (one decimal), using the column's `.mean()`.",
              starter: py`
${WEATHER_DF}df["avg_temp"] = (df["max_temp"] + df["min_temp"]) / 2
`,
              solution: py`
${WEATHER_DF}df["avg_temp"] = (df["max_temp"] + df["min_temp"]) / 2
print(f"Average temperature: {df['avg_temp'].mean():.1f}°C")`,
              test: CHECK.uses(".mean()", "Use the column's .mean()"),
            },
            {
              title: "Save to CSV",
              prompt: "Create a `data` folder, save `df` to `data/paris_weather.csv` without the row numbers (`index=False`), then open the file and print its text.",
              starter: py`
import os
${WEATHER_DF}`,
              solution: py`
import os
${WEATHER_DF}os.makedirs("data", exist_ok=True)
df.to_csv("data/paris_weather.csv", index=False)
with open("data/paris_weather.csv") as f:
    print(f.read())`,
              test: all(
                py`assert os.path.exists("data/paris_weather.csv"), "Save the file as data/paris_weather.csv"`,
                CHECK.uses("index=False", "Leave the index out with index=False"),
              ),
            },
            {
              title: "Dates as datetimes",
              prompt: "The `date` column holds text. Convert it with `pd.to_datetime()`, then print each date's weekday name as a list, using `.dt.day_name().tolist()`.",
              starter: py`
${WEATHER_DF}`,
              solution: py`
${WEATHER_DF}df["date"] = pd.to_datetime(df["date"])
print(df["date"].dt.day_name().tolist())`,
              test: CHECK.uses("to_datetime(", "Convert the column with pd.to_datetime()"),
            },
          ],
          advanced: [
            {
              title: "The hottest day",
              prompt: "Write `hottest_day(df)` that returns the date and `max_temp` of the hottest day (`.idxmax()` gives the row label of the biggest value). Print `Hottest day: 2024-01-10 (13.5°C)`.",
              starter: py`
${WEATHER_DF}`,
              solution: py`
${WEATHER_DF}

def hottest_day(df):
    row = df.loc[df["max_temp"].idxmax()]
    return row["date"], row["max_temp"]


date, temp = hottest_day(df)
print(f"Hottest day: {date} ({temp}°C)")`,
              test: all(
                CHECK.defines("hottest_day"),
                py`
other = df.copy()
other.loc[0, "max_temp"] = 30.0
assert hottest_day(other)[0] == "2024-01-08", "hottest_day() should find the hottest row of any DataFrame"`,
              ),
            },
            {
              title: "Warm days",
              prompt: "Write `warm_days(df, threshold)` that returns the dates whose `max_temp` is above `threshold`, as a list. Filter with `df[df['max_temp'] > threshold]`. Print `warm_days(df, 11)`.",
              starter: py`
${WEATHER_DF}`,
              solution: py`
${WEATHER_DF}

def warm_days(df, threshold):
    return df[df["max_temp"] > threshold]["date"].tolist()


print(warm_days(df, 11))`,
              test: all(
                CHECK.defines("warm_days"),
                py`assert warm_days(df, 13) == ["2024-01-10"], "warm_days(df, 13) should return ['2024-01-10']"`,
              ),
            },
            {
              title: "Summarize the week",
              prompt: "Print three lines: `Coldest night: 2.9°C` (lowest `min_temp`), `Warmest day: 13.5°C` (highest `max_temp`), and `Days above 10°C: 4` (count of days whose `max_temp` is above 10). Use `.min()`, `.max()` and a filter.",
              starter: py`
${WEATHER_DF}`,
              solution: py`
${WEATHER_DF}print(f"Coldest night: {df['min_temp'].min()}°C")
print(f"Warmest day: {df['max_temp'].max()}°C")
print(f"Days above 10°C: {len(df[df['max_temp'] > 10])}")`,
              test: all(CHECK.uses(".min()", "Use .min()"), CHECK.uses(".max()", "Use .max()")),
            },
          ],
        },
      },
    ],
  },
  {
    id: "practical-python",
    title: "Practical Python",
    concepts: [
      {
        id: "practical-python-intro",
        title: "From scripts to programs",
        points: [
          "Real projects have several files and folders. This section builds a small sales analysis project step by step.",
          "Set up the folders, understand paths, read a CSV and save JSON, then split the code into reusable helper functions.",
          "In this editor every run starts in a fresh, empty project folder, so each exercise creates the files it needs first.",
        ],
      },
      {
        id: "project-structure",
        title: "Project structure",
        points: [
          "Give each project its own folder: `data/` for input files, `output/` for results, and the main script at the top level.",
          "Paths like `'data/sales.csv'` start from the folder you run in, so keep the script next to `data/` and `output/`.",
          "When a file can't be found, check where you are with `os.getcwd()` and whether it's there with `os.path.exists(path)`.",
          "Keep data separate from code, use clear folder names, and test as you go.",
        ],
        practice: {
          beginner: [
            {
              title: "Create the folders",
              prompt: "Create the `data` and `output` folders with `os.makedirs()`, then print the sorted contents of the current folder.",
              starter: py`
import os
`,
              solution: py`
import os

os.makedirs("data")
os.makedirs("output")
print(sorted(os.listdir()))`,
              test: py`assert os.path.isdir("data") and os.path.isdir("output"), "Create both the data and output folders"`,
            },
            {
              title: "Is the data file there?",
              prompt: "Print `✅ Found data/sales.csv` if `data_path` exists, otherwise `❌ Cannot find data/sales.csv` (with the real path). The check tries a missing file.",
              starter: py`
${SALES_SETUP}
data_path = "data/sales.csv"
`,
              solution: py`
${SALES_SETUP}
data_path = "data/sales.csv"
if os.path.exists(data_path):
    print(f"✅ Found {data_path}")
else:
    print(f"❌ Cannot find {data_path}")`,
              test: py`assert __rerun__(data_path="data/missing.csv") == "❌ Cannot find data/missing.csv", "A missing file should print ❌ Cannot find data/missing.csv"`,
            },
            {
              title: "Create the data file",
              prompt: "Create the `data` folder, write `SALES_CSV` into `data/sales.csv`, then open the file again and print its first line (the header).",
              starter: py`
import os

SALES_CSV = "date,product,quantity,price\n2024-01-01,Laptop,2,999.99\n2024-01-01,Mouse,5,29.99\n"
`,
              solution: py`
import os

SALES_CSV = "date,product,quantity,price\n2024-01-01,Laptop,2,999.99\n2024-01-01,Mouse,5,29.99\n"
os.makedirs("data", exist_ok=True)
with open("data/sales.csv", "w") as f:
    f.write(SALES_CSV)

with open("data/sales.csv") as f:
    print(f.readline().strip())`,
              test: py`assert os.path.exists("data/sales.csv"), "Write the file to data/sales.csv"`,
            },
          ],
          intermediate: [
            {
              title: "Fix the path",
              prompt: "The script runs from the project folder, but the CSV is inside `data/`, so this raises `FileNotFoundError`. Fix the path so it prints the header row.",
              starter: py`
${SALES_SETUP}
with open("sales.csv") as f:
    print(f.readline().strip())`,
              solution: py`
${SALES_SETUP}
with open("data/sales.csv") as f:
    print(f.readline().strip())`,
            },
            {
              title: "Save results in output/",
              prompt: "Count the sales rows (not the header), write `8 sales` to `output/summary.txt` (create the folder first), then print the contents of `output/` and the file's text.",
              starter: py`
${SALES_SETUP}`,
              solution: py`
${SALES_SETUP}
with open("data/sales.csv") as f:
    rows = f.read().strip().splitlines()[1:]

os.makedirs("output", exist_ok=True)
with open("output/summary.txt", "w") as f:
    f.write(f"{len(rows)} sales")

print(os.listdir("output"))
with open("output/summary.txt") as f:
    print(f.read())`,
              test: py`assert os.path.exists("output/summary.txt"), "Write the summary to output/summary.txt"`,
            },
            {
              title: "Running from the wrong folder",
              prompt: "Relative paths start from the current folder. After `os.chdir('data')` the script runs inside `data/`, where `data/sales.csv` doesn't exist. Keep the `chdir` line and fix the path.",
              starter: py`
${SALES_SETUP}
os.chdir("data")  # the script now runs from inside data/
with open("data/sales.csv") as f:
    print(f.readline().strip())`,
              solution: py`
${SALES_SETUP}
os.chdir("data")
with open("sales.csv") as f:
    print(f.readline().strip())`,
              test: CHECK.uses('os.chdir("data")', "Keep the os.chdir(\"data\") line"),
            },
          ],
          advanced: [
            {
              title: "Print the project tree",
              prompt: "Print the path of every file in the project, sorted, like `data/raw/2023.csv`. `os.walk('.')` visits every folder, and `os.path.relpath()` drops the leading `./`.",
              starter: py`
import os

# Setup: a small project (leave this part as is)
for folder in ["data", "data/raw", "output"]:
    os.makedirs(folder, exist_ok=True)
for path in ["analyzer.py", "data/sales.csv", "data/raw/2023.csv", "output/report.json"]:
    open(path, "w").close()
`,
              solution: py`
import os

for folder in ["data", "data/raw", "output"]:
    os.makedirs(folder, exist_ok=True)
for path in ["analyzer.py", "data/sales.csv", "data/raw/2023.csv", "output/report.json"]:
    open(path, "w").close()

paths = []
for folder, subfolders, files in os.walk("."):
    for name in files:
        paths.append(os.path.relpath(os.path.join(folder, name)))
for path in sorted(paths):
    print(path)`,
              test: CHECK.uses("os.walk(", "Walk the folders with os.walk()"),
            },
            {
              title: "Safe project setup",
              prompt: "Write `setup_project(name)` that creates `name/data` and `name/output` and doesn't crash if they already exist. Call it twice for `sales-analysis`, then print the sorted contents of `sales-analysis`.",
              starter: py`
import os
`,
              solution: py`
import os


def setup_project(name):
    os.makedirs(os.path.join(name, "data"), exist_ok=True)
    os.makedirs(os.path.join(name, "output"), exist_ok=True)


setup_project("sales-analysis")
setup_project("sales-analysis")
print(sorted(os.listdir("sales-analysis")))`,
              test: all(
                CHECK.defines("setup_project"),
                py`
import os
setup_project("demo")
setup_project("demo")
assert sorted(os.listdir("demo")) == ["data", "output"], "setup_project('demo') should create demo/data and demo/output"`,
              ),
            },
            {
              title: "Check the project",
              prompt: "Write `check_project()` that returns the `REQUIRED` paths that don't exist, as a list. Print `Missing: output` (all missing paths, comma-separated) or `Project OK` when nothing is missing.",
              starter: py`
import os

# Setup: a project that is missing something (leave this part as is)
os.makedirs("data", exist_ok=True)
open("data/sales.csv", "w").close()

REQUIRED = ["data", "data/sales.csv", "output"]
`,
              solution: py`
import os

os.makedirs("data", exist_ok=True)
open("data/sales.csv", "w").close()

REQUIRED = ["data", "data/sales.csv", "output"]


def check_project():
    missing = []
    for path in REQUIRED:
        if not os.path.exists(path):
            missing.append(path)
    return missing


missing = check_project()
if missing:
    print("Missing: " + ", ".join(missing))
else:
    print("Project OK")`,
              test: all(
                CHECK.defines("check_project"),
                py`
import os
os.makedirs("output", exist_ok=True)
assert check_project() == [], "Once output/ exists, check_project() should return an empty list"`,
              ),
            },
          ],
        },
      },
      {
        id: "python-paths",
        title: "Python paths",
        points: [
          "Ask two questions: where am I (the current working directory, `os.getcwd()`), and where do I want to go?",
          "Files use slashes: `'data/sales.csv'` goes down a folder, `'../config.json'` goes up one. Forward slashes work everywhere.",
          "Imports use dots: `import data.processor` loads `data/processor.py`. Python searches the folders in `sys.path`, starting with the script's own.",
          "To import from another folder, add it to `sys.path`. To debug, print `os.listdir()` and `sys.path`.",
        ],
        practice: {
          beginner: [
            {
              title: "Down into a folder",
              prompt: "`other.txt` is inside a subfolder, so this raises `FileNotFoundError`. Fix the path so it prints `Found me!`.",
              starter: py`
import os

# Setup (leave this part as is)
os.makedirs("folder", exist_ok=True)
with open("folder/other.txt", "w") as f:
    f.write("Found me!")

with open("other.txt") as f:
    print(f.read())`,
              solution: py`
import os

os.makedirs("folder", exist_ok=True)
with open("folder/other.txt", "w") as f:
    f.write("Found me!")

with open("folder/other.txt") as f:
    print(f.read())`,
            },
            {
              title: "Join and split paths",
              prompt: "Print `os.path.join('data', 'sales.csv')`, then the file name of `path` (`os.path.basename`) and its folder (`os.path.dirname`). The check tries another path.",
              starter: py`
import os

path = "data/raw/sales.csv"
`,
              solution: py`
import os

path = "data/raw/sales.csv"
print(os.path.join("data", "sales.csv"))
print(os.path.basename(path))
print(os.path.dirname(path))`,
              test: py`assert __rerun__(path="a/b.txt") == "data/sales.csv\nb.txt\na", "Take the file name and folder from path itself"`,
            },
            {
              title: "What's in this folder?",
              prompt: "Print the sorted contents of the current folder, then the sorted contents of `data`, using `os.listdir()`.",
              starter: py`
import os

# Setup (leave this part as is)
os.makedirs("data", exist_ok=True)
for path in ["script.py", "data.txt", "data/sales.csv"]:
    open(path, "w").close()
`,
              solution: py`
import os

os.makedirs("data", exist_ok=True)
for path in ["script.py", "data.txt", "data/sales.csv"]:
    open(path, "w").close()

print(sorted(os.listdir()))
print(sorted(os.listdir("data")))`,
              test: CHECK.uses("listdir(", "Use os.listdir()"),
            },
          ],
          intermediate: [
            {
              title: "Up one level",
              prompt: "The script runs from `project/src`, but `config.json` sits one level up, in `project/`. Fix the path with `../` so it prints the config.",
              starter: py`
import os

# Setup: project/config.json, and the script runs in project/src
os.makedirs("project/src", exist_ok=True)
with open("project/config.json", "w") as f:
    f.write('{"model": "gpt-4o"}')
os.chdir("project/src")

with open("config.json") as f:
    print(f.read())`,
              solution: py`
import os

os.makedirs("project/src", exist_ok=True)
with open("project/config.json", "w") as f:
    f.write('{"model": "gpt-4o"}')
os.chdir("project/src")

with open("../config.json") as f:
    print(f.read())`,
              test: CHECK.uses("../config.json", "Go up one level with ../"),
            },
            {
              title: "Slashes for files, dots for imports",
              prompt: "`import` doesn't take file paths, so this is a `SyntaxError`. Import `shout` from `utils/text.py` the Python way, with a dot, so it prints `PATHS!`.",
              starter: py`
import os

# Setup: utils/text.py in your project (leave this part as is)
os.makedirs("utils", exist_ok=True)
with open("utils/text.py", "w") as f:
    f.write('def shout(text):\n    return text.upper() + "!"\n')

from utils/text import shout
print(shout("paths"))`,
              solution: py`
import os

os.makedirs("utils", exist_ok=True)
with open("utils/text.py", "w") as f:
    f.write('def shout(text):\n    return text.upper() + "!"\n')

from utils.text import shout
print(shout("paths"))`,
            },
            {
              title: "Change the extension",
              prompt: "For each file, print where its JSON version goes: `output/sales.json` and so on. Use `os.path.splitext()` to split off the extension. The check tries a name with two dots.",
              starter: py`
import os

files = ["sales.csv", "users.csv", "notes.txt"]
`,
              solution: py`
import os

files = ["sales.csv", "users.csv", "notes.txt"]
for name in files:
    stem, extension = os.path.splitext(name)
    print(os.path.join("output", stem + ".json"))`,
              test: py`assert __rerun__(files=["v1.2.csv"]) == "output/v1.2.json", "v1.2.csv should become output/v1.2.json: only the last extension changes"`,
            },
          ],
          advanced: [
            {
              title: "Import from another folder",
              prompt: "`helpers.py` lives in `libs/`, which isn't on `sys.path`, so the import fails with `ModuleNotFoundError`. Add the folder to `sys.path` before importing.",
              starter: py`
import os
import sys

# Setup: a helper module in libs/ (leave this part as is)
os.makedirs("libs", exist_ok=True)
with open("libs/helpers.py", "w") as f:
    f.write('def shout(text):\n    return text.upper() + "!"\n')

import helpers
print(helpers.shout("hello"))`,
              solution: py`
import os
import sys

os.makedirs("libs", exist_ok=True)
with open("libs/helpers.py", "w") as f:
    f.write('def shout(text):\n    return text.upper() + "!"\n')

sys.path.append("libs")
import helpers
print(helpers.shout("hello"))`,
              test: CHECK.uses("sys.path", "Add libs to sys.path"),
            },
            {
              title: "Find a file anywhere",
              prompt: "Write `find_file(name)` that returns the path of the first file called `name` under the current folder (e.g. `project/data/raw/sales.csv`), or `None`. Print it for `sales.csv` and for `missing.csv`.",
              starter: py`
import os

# Setup (leave this part as is)
os.makedirs("project/data/raw", exist_ok=True)
open("project/data/raw/sales.csv", "w").close()
open("project/readme.txt", "w").close()
`,
              solution: py`
import os

os.makedirs("project/data/raw", exist_ok=True)
open("project/data/raw/sales.csv", "w").close()
open("project/readme.txt", "w").close()


def find_file(name):
    for folder, subfolders, files in os.walk("."):
        if name in files:
            return os.path.relpath(os.path.join(folder, name))
    return None


print(find_file("sales.csv"))
print(find_file("missing.csv"))`,
              test: all(
                CHECK.defines("find_file"),
                py`assert find_file("readme.txt") == "project/readme.txt", "find_file('readme.txt') should return project/readme.txt"`,
              ),
            },
            {
              title: "Paths that work everywhere",
              prompt: "Windows writes paths with backslashes. Turn `windows_path` into forward slashes and print it, then print its parts as a list. The check tries another path.",
              starter: py`
windows_path = "data\\raw\\sales.csv"
`,
              solution: py`
windows_path = "data\\raw\\sales.csv"
portable = windows_path.replace("\\", "/")
print(portable)
print(portable.split("/"))`,
              test: py`assert __rerun__(windows_path="a\\b.txt") == "a/b.txt\n['a', 'b.txt']", "Convert whatever path is in windows_path"`,
            },
          ],
        },
      },
      {
        id: "working-with-files",
        title: "Working with files",
        points: [
          "AI projects constantly read and write CSV, JSON, text, Excel and more; Python has a library for each.",
          "`with open(path, 'r') as f:` reads a file and closes it for you; `'w'` writes (replacing what was there) and `'a'` appends.",
          "`json.dump(data, f)` and `json.load(f)` save and load JSON; the `csv` module reads simple CSV files.",
          "pandas reads a table with `pd.read_csv()` and saves it with `to_csv()` or `to_json()`. Create the output folder first.",
        ],
        practice: {
          beginner: [
            {
              title: "Write, then read",
              prompt: "Write `Hello, file!` and `Second line` to `notes.txt`, each on its own line, using `with open(..., 'w')`. Then open it again with `'r'` and print what it holds.",
              starter: py`
# Write notes.txt, then read it back
`,
              solution: py`
with open("notes.txt", "w") as f:
    f.write("Hello, file!\n")
    f.write("Second line\n")

with open("notes.txt", "r") as f:
    print(f.read())`,
              test: all(
                py`
import os
assert os.path.exists("notes.txt"), "Write the text to notes.txt"`,
                CHECK.uses("with open(", "Use with open(...)"),
              ),
            },
            {
              title: "Count the sales",
              prompt: "Read `data/sales.csv` and print how many sales it holds (rows after the header) as `8 sales`.",
              starter: py`
${SALES_SETUP}`,
              solution: py`
${SALES_SETUP}
with open("data/sales.csv") as f:
    lines = f.read().strip().splitlines()
print(f"{len(lines) - 1} sales")`,
            },
            {
              title: "Save a dictionary as JSON",
              prompt: "Save `config` to `config.json` with `json.dump()`, load it back with `json.load()`, and print the loaded `model`.",
              starter: py`
import json

config = {"model": "gpt-4o", "temperature": 0.7}
`,
              solution: py`
import json

config = {"model": "gpt-4o", "temperature": 0.7}
with open("config.json", "w") as f:
    json.dump(config, f)

with open("config.json", "r") as f:
    loaded = json.load(f)
print(loaded["model"])`,
              test: all(CHECK.uses("json.dump(", "Save with json.dump()"), CHECK.uses("json.load(", "Load with json.load()")),
            },
          ],
          intermediate: [
            {
              title: "The csv module",
              prompt: "Use `csv.DictReader` to read `data/sales.csv` (each row is a dictionary of text), add up the `quantity` column, and print `Units sold: 26`.",
              starter: py`
import csv
${SALES_SETUP}`,
              solution: py`
import csv
${SALES_SETUP}
total = 0
with open("data/sales.csv") as f:
    for row in csv.DictReader(f):
        total += int(row["quantity"])
print(f"Units sold: {total}")`,
              test: CHECK.uses("DictReader", "Read the rows with csv.DictReader"),
            },
            {
              title: "Read it with pandas",
              prompt: "Read `data/sales.csv` with `pd.read_csv()`, print the table, then print `Shape: 8 rows, 4 columns` using `df.shape`.",
              starter: py`
import pandas as pd
${SALES_SETUP}`,
              solution: py`
import pandas as pd
${SALES_SETUP}
df = pd.read_csv("data/sales.csv")
print(df)
print(f"Shape: {df.shape[0]} rows, {df.shape[1]} columns")`,
              test: CHECK.uses("read_csv(", "Read the file with pd.read_csv()"),
            },
            {
              title: "Totals to JSON",
              prompt: "Add a `total` column (quantity × price), save the table to `output/sales_data.json` with `to_json(..., orient='records', indent=2)`, then load that file with `json` and print the first record.",
              starter: py`
import json
import pandas as pd
${SALES_SETUP}`,
              solution: py`
import json
import pandas as pd
${SALES_SETUP}
df = pd.read_csv("data/sales.csv")
df["total"] = df["quantity"] * df["price"]
os.makedirs("output", exist_ok=True)
df.to_json("output/sales_data.json", orient="records", indent=2)

with open("output/sales_data.json") as f:
    records = json.load(f)
print(records[0])`,
              test: py`assert os.path.exists("output/sales_data.json"), "Save the JSON to output/sales_data.json"`,
            },
          ],
          advanced: [
            {
              title: "Revenue by product",
              prompt: "Add a `total` column, then sum it per product with `df.groupby('product')['total'].sum()`, sort highest first, and print each as `Laptop: 2999.97` (two decimals).",
              starter: py`
import pandas as pd
${SALES_SETUP}`,
              solution: py`
import pandas as pd
${SALES_SETUP}
df = pd.read_csv("data/sales.csv")
df["total"] = df["quantity"] * df["price"]
revenue = df.groupby("product")["total"].sum().sort_values(ascending=False)
for product, total in revenue.items():
    print(f"{product}: {total:.2f}")`,
              test: CHECK.uses("groupby(", "Group the rows with groupby()"),
            },
            {
              title: "Append to a log",
              prompt: "Write `log(message)` that adds `message` as a new line at the end of `app.log` without erasing what's there (mode `'a'`). Log `Started`, `Loaded 8 sales` and `Finished`, then print the file.",
              starter: py`
# log(message) appends one line to app.log
`,
              solution: py`
def log(message):
    with open("app.log", "a") as f:
        f.write(message + "\n")


log("Started")
log("Loaded 8 sales")
log("Finished")

with open("app.log") as f:
    print(f.read())`,
              test: all(
                CHECK.defines("log"),
                py`
log("Extra line")
with open("app.log") as f:
    lines = f.read().splitlines()
assert lines[-1] == "Extra line" and len(lines) == 4, "log() should add a line at the end and keep the earlier ones"`,
              ),
            },
            {
              title: "CSV to JSON without pandas",
              prompt: "Convert `data/sales.csv` into `output/sales.json`: a list of dictionaries with `quantity` as an `int` and `price` as a `float`. Print how many records there are, then the first one.",
              starter: py`
import csv
import json
${SALES_SETUP}`,
              solution: py`
import csv
import json
${SALES_SETUP}
records = []
with open("data/sales.csv") as f:
    for row in csv.DictReader(f):
        row["quantity"] = int(row["quantity"])
        row["price"] = float(row["price"])
        records.append(row)

os.makedirs("output", exist_ok=True)
with open("output/sales.json", "w") as f:
    json.dump(records, f, indent=2)

print(len(records))
print(records[0])`,
              test: py`
import json
with open("output/sales.json") as f:
    saved = json.load(f)
assert isinstance(saved[0]["quantity"], int), "Save quantity as a number, not text"`,
            },
          ],
        },
      },
      {
        id: "organizing-code",
        title: "Organizing code",
        points: [
          "Split a growing script into small functions that each do one thing; the main script then reads like a summary.",
          "Put helpers in their own file, like `helpers.py`, and import them: `from helpers import calculate_total`.",
          "A simple import finds a module in the same folder as your script. A docstring on a function's first line explains what it does.",
          "In this editor the setup writes `helpers.py` for you, because each run starts in an empty folder.",
        ],
        practice: {
          beginner: [
            {
              title: "Use the helpers",
              prompt: "Import `calculate_total` and `format_currency` from `helpers`, then print the formatted total for 2 laptops at 999.99: `$1,999.98`.",
              starter: py`
${HELPERS_SETUP}`,
              solution: py`
${HELPERS_SETUP}
from helpers import calculate_total, format_currency

print(format_currency(calculate_total(2, 999.99)))`,
              test: CHECK.uses("from helpers import", "Import the functions from helpers"),
            },
            {
              title: "Write format_currency",
              prompt: "Write `format_currency(amount)` that returns e.g. `$1,234.50` (`:,.2f` adds the commas and two decimals). Print it for `1234.5` and for `7`.",
              starter: py`
# format_currency(amount) returns the amount as dollars
`,
              solution: py`
def format_currency(amount):
    return f"${"$"}{amount:,.2f}"


print(format_currency(1234.5))
print(format_currency(7))`,
              test: all(
                CHECK.defines("format_currency"),
                py`assert format_currency(1000000) == "$1,000,000.00", "format_currency(1000000) should return $1,000,000.00"`,
              ),
            },
            {
              title: "One job per function",
              prompt: "The same calculation is written twice. Move it into `calculate_total(quantity, price)` and use that for both totals; the output stays the same.",
              starter: py`
laptop_total = 2 * 999.99
mouse_total = 5 * 29.99
print(laptop_total)
print(mouse_total)`,
              solution: py`
def calculate_total(quantity, price):
    return quantity * price


laptop_total = calculate_total(2, 999.99)
mouse_total = calculate_total(5, 29.99)
print(laptop_total)
print(mouse_total)`,
              test: all(
                CHECK.defines("calculate_total"),
                py`assert calculate_total(3, 2) == 6, "calculate_total(3, 2) should return 6"`,
                py`assert __source__.count("calculate_total(") >= 3, "Use calculate_total() for both totals"`,
              ),
            },
          ],
          intermediate: [
            {
              title: "Format every sale",
              prompt: "Using the helpers, print each sale as `Laptop: $1,999.98`, then `Grand Total: $2,449.92` for all of them.",
              starter: py`
${HELPERS_SETUP}
sales = [("Laptop", 2, 999.99), ("Mouse", 5, 29.99), ("Monitor", 1, 299.99)]
`,
              solution: py`
${HELPERS_SETUP}
from helpers import calculate_total, format_currency

sales = [("Laptop", 2, 999.99), ("Mouse", 5, 29.99), ("Monitor", 1, 299.99)]
grand_total = 0
for product, quantity, price in sales:
    total = calculate_total(quantity, price)
    grand_total += total
    print(f"{product}: {format_currency(total)}")
print(f"Grand Total: {format_currency(grand_total)}")`,
              test: CHECK.uses("from helpers import", "Import the helpers"),
            },
            {
              title: "Add docstrings",
              prompt: "Give each function a docstring (a string on the first line of its body): `Calculate total for a single item` and `Format number as currency`. The program prints them.",
              starter: py`
def calculate_total(quantity, price):
    return quantity * price


def format_currency(amount):
    return f"${"$"}{amount:,.2f}"


print(calculate_total.__doc__)
print(format_currency.__doc__)`,
              solution: py`
def calculate_total(quantity, price):
    """Calculate total for a single item"""
    return quantity * price


def format_currency(amount):
    """Format number as currency"""
    return f"${"$"}{amount:,.2f}"


print(calculate_total.__doc__)
print(format_currency.__doc__)`,
            },
            {
              title: "A main() function",
              prompt: "Keep the top level short: move the two `print` lines into `main()`, and call it only under `if __name__ == '__main__':`. The output stays the same.",
              starter: py`
def calculate_total(quantity, price):
    return quantity * price


print("Sales report")
print(calculate_total(2, 999.99))`,
              solution: py`
def calculate_total(quantity, price):
    return quantity * price


def main():
    print("Sales report")
    print(calculate_total(2, 999.99))


if __name__ == "__main__":
    main()`,
              test: all(
                CHECK.defines("main"),
                CHECK.uses("__name__", "Call main() under if __name__ == '__main__':"),
                py`assert __printed__(main) == "Sales report\n1999.98", "main() should print both lines"`,
              ),
            },
          ],
          advanced: [
            {
              title: "Split into steps",
              prompt: "Write `load_sales(path)` (a list of row dictionaries from the CSV), `add_totals(sales)` (adds `total` = quantity × price to each row and returns the list) and `grand_total(sales)`. Print `Grand Total: $4,749.74`.",
              starter: py`
import csv
${SALES_SETUP}`,
              solution: py`
import csv
${SALES_SETUP}

def load_sales(path):
    with open(path) as f:
        return list(csv.DictReader(f))


def add_totals(sales):
    for sale in sales:
        sale["total"] = int(sale["quantity"]) * float(sale["price"])
    return sales


def grand_total(sales):
    return sum(sale["total"] for sale in sales)


sales = add_totals(load_sales("data/sales.csv"))
print(f"Grand Total: ${"$"}{grand_total(sales):,.2f}")`,
              test: all(
                CHECK.defines("load_sales"),
                CHECK.defines("add_totals"),
                CHECK.defines("grand_total"),
                py`
sample = add_totals([{"quantity": "2", "price": "1.5"}])
assert sample[0]["total"] == 3.0, "add_totals() should add total = quantity * price to each row"
assert grand_total(sample) == 3.0, "grand_total() should add up the totals"
assert len(load_sales("data/sales.csv")) == 8, "load_sales() should return one dictionary per row"`,
              ),
            },
            {
              title: "Reuse it for another file",
              prompt: "Write `analyze(path)` that returns the number of sales and the revenue for a CSV file. Print `data/sales.csv: 8 sales, 4749.74` and the same for `data/sales_feb.csv`.",
              starter: py`
import csv
${SALES_SETUP}with open("data/sales_feb.csv", "w") as f:
    f.write("date,product,quantity,price\n2024-02-01,Laptop,1,999.99\n2024-02-02,Mouse,3,29.99\n")
`,
              solution: py`
import csv
${SALES_SETUP}with open("data/sales_feb.csv", "w") as f:
    f.write("date,product,quantity,price\n2024-02-01,Laptop,1,999.99\n2024-02-02,Mouse,3,29.99\n")


def analyze(path):
    count = 0
    revenue = 0
    with open(path) as f:
        for row in csv.DictReader(f):
            count += 1
            revenue += int(row["quantity"]) * float(row["price"])
    return count, revenue


for path in ["data/sales.csv", "data/sales_feb.csv"]:
    count, revenue = analyze(path)
    print(f"{path}: {count} sales, {revenue:.2f}")`,
              test: all(
                CHECK.defines("analyze"),
                py`
with open("data/one.csv", "w") as f:
    f.write("date,product,quantity,price\n2024-03-01,Pen,4,2.5\n")
assert analyze("data/one.csv") == (1, 10.0), "analyze() should work for any sales file"`,
              ),
            },
            {
              title: "Test your helpers",
              prompt: "Small functions are easy to test. Write `test_helpers()` with at least 3 `assert` lines checking `calculate_total` and `format_currency`, ending with `print('All tests passed')`. Call it.",
              starter: py`
def calculate_total(quantity, price):
    return quantity * price


def format_currency(amount):
    return f"${"$"}{amount:,.2f}"
`,
              solution: py`
def calculate_total(quantity, price):
    return quantity * price


def format_currency(amount):
    return f"${"$"}{amount:,.2f}"


def test_helpers():
    assert calculate_total(2, 5) == 10
    assert calculate_total(0, 99.99) == 0
    assert format_currency(1234.5) == "$1,234.50"
    print("All tests passed")


test_helpers()`,
              test: all(
                CHECK.defines("test_helpers"),
                py`assert __source__.count("assert ") >= 3, "Write at least 3 asserts"`,
                py`
real = format_currency
globals()["format_currency"] = lambda amount: "broken"
try:
    __printed__(test_helpers)
except AssertionError:
    pass
else:
    raise AssertionError("Your tests should fail when format_currency is broken")
finally:
    globals()["format_currency"] = real`,
              ),
            },
          ],
        },
      },
    ],
  },
  {
    id: "error-handling",
    title: "Error handling",
    concepts: [
      {
        id: "error-handling-intro",
        title: "Why handle errors?",
        points: [
          "Errors happen even in correct code: files go missing, APIs go down, users type “abc” where you need a number.",
          "Syntax errors stop Python before anything runs; runtime errors like `ZeroDivisionError`, `NameError` and `TypeError` happen while it runs.",
          "Handling errors keeps your program running and lets it explain what went wrong instead of crashing.",
        ],
      },
      {
        id: "try-except",
        title: "Try and except",
        points: [
          "`try:` holds code that might fail; `except SomeError:` runs only if that error happens.",
          "Catch specific errors (`ValueError`, `FileNotFoundError`, `ZeroDivisionError`), each with its own message.",
          "`else:` runs only when nothing failed; `finally:` always runs, which makes it the place for clean-up.",
          "Avoid a bare `except:` and an empty `except: pass`: they hide problems. To log a critical error and still stop, `raise` it again.",
          "`input()` doesn't work in this editor, so the exercises use variables like `user_input = 'abc'`.",
        ],
        practice: {
          beginner: [
            {
              title: "Catch a bad number",
              prompt: "`int('abc')` raises `ValueError`. Wrap the conversion in `try`/`except ValueError` and print `Please enter a number` instead. A valid input like `'25'` must still work.",
              starter: py`
user_input = "abc"
age = int(user_input)
print(f"In 10 years, you'll be {age + 10}")`,
              solution: py`
user_input = "abc"
try:
    age = int(user_input)
    print(f"In 10 years, you'll be {age + 10}")
except ValueError:
    print("Please enter a number")`,
              test: all(
                CHECK.uses("except ValueError", "Catch ValueError specifically"),
                py`assert __rerun__(user_input="25") == "In 10 years, you'll be 35", "A valid number should still work"`,
              ),
            },
            {
              title: "Divide safely",
              prompt: "Splitting the bill crashes when `people` is 0. Catch `ZeroDivisionError` and print `Cannot divide by zero`. The check also tries 4 people.",
              starter: py`
total = 100
people = 0
print(f"Each pays {total / people}")`,
              solution: py`
total = 100
people = 0
try:
    print(f"Each pays {total / people}")
except ZeroDivisionError:
    print("Cannot divide by zero")`,
              test: py`assert __rerun__(people=4) == "Each pays 25.0", "With 4 people it should print Each pays 25.0"`,
            },
            {
              title: "A missing file",
              prompt: "`data.txt` doesn't exist. Catch `FileNotFoundError`: print `Could not find data.txt` and set `content` to `'default data'`. `Done!` must print either way.",
              starter: py`
with open("data.txt", "r") as f:
    content = f.read()
print("Done!")`,
              solution: py`
try:
    with open("data.txt", "r") as f:
        content = f.read()
except FileNotFoundError:
    print("Could not find data.txt")
    content = "default data"
print("Done!")`,
              test: all(
                CHECK.uses("except FileNotFoundError", "Catch FileNotFoundError"),
                py`assert content == "default data", "Set content to 'default data' when the file is missing"`,
              ),
            },
          ],
          intermediate: [
            {
              title: "Different errors, different messages",
              prompt: "Handle both failures, each in its own `except`: `ValueError` prints `Not a valid number` and `ZeroDivisionError` prints `Cannot divide by zero`. The check tries `'abc'`, `'0'` and `'4'`.",
              starter: py`
text = "0"
number = int(text)
result = 100 / number
print(f"Result: {result}")`,
              solution: py`
text = "0"
try:
    number = int(text)
    result = 100 / number
    print(f"Result: {result}")
except ValueError:
    print("Not a valid number")
except ZeroDivisionError:
    print("Cannot divide by zero")`,
              test: py`
assert __rerun__(text="abc") == "Not a valid number", "'abc' should print Not a valid number"
assert __rerun__(text="4") == "Result: 25.0", "'4' should print Result: 25.0"`,
            },
            {
              title: "else and finally",
              prompt: "Convert `value` with `int()`. On `ValueError` print `Invalid: <value>`; in `else` print `Valid: <number>`; in `finally` print `Check complete`. The check tries a bad value.",
              starter: py`
value = "42"
`,
              solution: py`
value = "42"
try:
    number = int(value)
except ValueError:
    print(f"Invalid: {value}")
else:
    print(f"Valid: {number}")
finally:
    print("Check complete")`,
              test: all(
                CHECK.uses("else:", "Print the valid number in an else block"),
                CHECK.uses("finally:", "Print Check complete in a finally block"),
                py`assert __rerun__(value="x") == "Invalid: x\nCheck complete", "A bad value should print Invalid: x, then Check complete"`,
              ),
            },
            {
              title: "Don't hide errors",
              prompt: "The bare `except: pass` silently hides bad data. Catch only `ValueError`, and print `Skipping 'abc': not a number` for each bad price before the total.",
              starter: py`
prices = ["10", "abc", "5"]
total = 0
for price in prices:
    try:
        total += int(price)
    except:
        pass
print(f"Total: {total}")`,
              solution: py`
prices = ["10", "abc", "5"]
total = 0
for price in prices:
    try:
        total += int(price)
    except ValueError:
        print(f"Skipping {price!r}: not a number")
print(f"Total: {total}")`,
              test: all(
                CHECK.avoids("except:", "Name the error instead of a bare except:"),
                py`assert __rerun__(prices=["1", "x"]) == "Skipping 'x': not a number\nTotal: 1", "Report every bad price"`,
              ),
            },
          ],
          advanced: [
            {
              title: "Collect the errors",
              prompt: "Convert each value to `int`. Keep the good ones in `parsed` and the bad ones in `errors`, then print `Parsed: [10, 5, 7]` and `Errors: ['abc', '']`. The check tries other values.",
              starter: py`
raw_values = ["10", "abc", "5", "", "7"]
`,
              solution: py`
raw_values = ["10", "abc", "5", "", "7"]
parsed = []
errors = []
for value in raw_values:
    try:
        parsed.append(int(value))
    except ValueError:
        errors.append(value)
print(f"Parsed: {parsed}")
print(f"Errors: {errors}")`,
              test: py`assert __rerun__(raw_values=["1", "z"]) == "Parsed: [1]\nErrors: ['z']", "Sort any list of values into parsed and errors"`,
            },
            {
              title: "Log and re-raise",
              prompt: "Make `load_config` print `Bad config: ` followed by the error when the JSON is invalid, then re-raise it with a bare `raise`, so callers still see the failure. Valid configs work as before.",
              starter: py`
import json


def load_config(text):
    return json.loads(text)


config = load_config('{"model": "gpt-4o"}')
print(f"Model: {config['model']}")`,
              solution: py`
import json


def load_config(text):
    try:
        return json.loads(text)
    except json.JSONDecodeError as e:
        print(f"Bad config: {e}")
        raise


config = load_config('{"model": "gpt-4o"}')
print(f"Model: {config['model']}")`,
              test: py`
import contextlib, io, json
printed = io.StringIO()
try:
    with contextlib.redirect_stdout(printed):
        load_config("{oops")
except json.JSONDecodeError:
    pass
else:
    raise AssertionError("load_config('{oops') should re-raise the JSONDecodeError")
assert printed.getvalue().startswith("Bad config: "), "Print a message starting with 'Bad config: ' before re-raising"`,
            },
            {
              title: "Raise your own error",
              prompt: "A model's temperature must be between 0 and 2. Make `set_temperature` raise `ValueError('Temperature must be between 0 and 2')` when it's outside that range, so the loop prints the error for 3.",
              starter: py`
def set_temperature(value):
    return value


for value in [0.7, 3]:
    try:
        print(f"Temperature set to {set_temperature(value)}")
    except ValueError as e:
        print(f"Error: {e}")`,
              solution: py`
def set_temperature(value):
    if value < 0 or value > 2:
        raise ValueError("Temperature must be between 0 and 2")
    return value


for value in [0.7, 3]:
    try:
        print(f"Temperature set to {set_temperature(value)}")
    except ValueError as e:
        print(f"Error: {e}")`,
              test: py`
try:
    set_temperature(-1)
except ValueError:
    pass
else:
    raise AssertionError("set_temperature(-1) should raise ValueError")
assert set_temperature(2) == 2, "2 is still allowed"`,
            },
          ],
        },
      },
      {
        id: "common-errors",
        title: "Common errors",
        points: [
          "`FileNotFoundError`: a wrong path or missing file. `ValueError`: the right type with a bad value, like `int('12.5')`.",
          "`KeyError`: a missing dictionary key (check with `in` or use `.get()`). `IndexError`: a position past the end of a list.",
          "`TypeError`: the wrong type for an operation, like `'hello' + 5`. `AttributeError`: no such method, like `append` on a string.",
          "Read a traceback from the bottom up: the error type and message, then the file and line that failed.",
        ],
        practice: {
          beginner: [
            {
              title: "Fix the TypeError",
              prompt: "You can't add a string and a number. Fix the `print` so it shows `Score: 95`.",
              starter: py`
score = 95
print("Score: " + score)`,
              solution: py`
score = 95
print("Score: " + str(score))`,
            },
            {
              title: "Fix the KeyError",
              prompt: "`user` has no `email` key. Use `.get()` with a default so it prints `no-email@example.com` instead of crashing.",
              starter: py`
user = {"name": "Alice", "age": 25}
print(user["email"])`,
              solution: py`
user = {"name": "Alice", "age": 25}
print(user.get("email", "no-email@example.com"))`,
              test: CHECK.uses(".get(", "Use .get() with a default"),
            },
            {
              title: "Fix the off-by-one",
              prompt: "Lists start at index 0, so `items[3]` is past the end. Print the third item, `c`.",
              starter: py`
items = ["a", "b", "c"]
third_item = items[3]
print(third_item)`,
              solution: py`
items = ["a", "b", "c"]
third_item = items[2]
print(third_item)`,
            },
          ],
          intermediate: [
            {
              title: "Decimals and int()",
              prompt: "`int()` can't read `'12.5'`. Convert to `float` first, then to `int`, so it prints `12`. The check tries another price.",
              starter: py`
price_text = "12.5"
price = int(price_text)
print(price)`,
              solution: py`
price_text = "12.5"
price = int(float(price_text))
print(price)`,
              test: py`assert __rerun__(price_text="3.9") == "3", "'3.9' should print 3"`,
            },
            {
              title: "Strings have no append",
              prompt: "Strings can't change and have no `append`, so this raises `AttributeError`. Build a new string with `+` so it prints `hello!`.",
              starter: py`
text = "hello"
text.append("!")
print(text)`,
              solution: py`
text = "hello"
text = text + "!"
print(text)`,
            },
            {
              title: "Name that error",
              prompt: "Each function fails differently. Call each one inside `try`, catch `Exception as e`, and print the error's type name with `type(e).__name__`.",
              starter: py`
def add_text():
    return "hello" + 5


def missing_key():
    return {"a": 1}["b"]


def past_the_end():
    return [1, 2, 3][5]


def divide():
    return 10 / 0
`,
              solution: py`
def add_text():
    return "hello" + 5


def missing_key():
    return {"a": 1}["b"]


def past_the_end():
    return [1, 2, 3][5]


def divide():
    return 10 / 0


for risky in [add_text, missing_key, past_the_end, divide]:
    try:
        risky()
    except Exception as e:
        print(type(e).__name__)`,
              test: CHECK.uses("type(", "Print type(e).__name__ instead of typing the names"),
            },
          ],
          advanced: [
            {
              title: "Follow the traceback",
              prompt: "The traceback ends inside `average()`: an empty list divides by zero. Fix `average` (not `report`) so it returns `0` for an empty list.",
              starter: py`
def average(numbers):
    return sum(numbers) / len(numbers)


def report(scores):
    print(f"Average: {average(scores):.1f}")


report([80, 90])
report([])`,
              solution: py`
def average(numbers):
    if not numbers:
        return 0
    return sum(numbers) / len(numbers)


def report(scores):
    print(f"Average: {average(scores):.1f}")


report([80, 90])
report([])`,
              test: py`
assert average([]) == 0, "average([]) should return 0"
assert average([2, 4]) == 3, "average([2, 4]) should still return 3"`,
            },
            {
              title: "Check the type first",
              prompt: "`len(42)` raises `TypeError`. Use `isinstance(value, (str, list))` so numbers print `42 has no length` instead.",
              starter: py`
def describe(value):
    return f"{value!r} has length {len(value)}"


for value in ["hello", [1, 2, 3], 42]:
    print(describe(value))`,
              solution: py`
def describe(value):
    if isinstance(value, (str, list)):
        return f"{value!r} has length {len(value)}"
    return f"{value!r} has no length"


for value in ["hello", [1, 2, 3], 42]:
    print(describe(value))`,
              test: py`assert describe(3.5) == "3.5 has no length", "describe(3.5) should return '3.5 has no length'"`,
            },
            {
              title: "Safe nested lookup",
              prompt: "Write `get_nested(data, keys, default=None)` that follows `keys` one at a time and returns `default` if any step fails (`KeyError`, `IndexError` or `TypeError`). Print the three lookups shown.",
              starter: py`
data = {"current": {"temperature_2m": 20.0}}

# print(get_nested(data, ["current", "temperature_2m"]))     -> 20.0
# print(get_nested(data, ["current", "wind_speed"], "n/a"))  -> n/a
# print(get_nested(data, ["hourly", "time"]))                -> None
`,
              solution: py`
data = {"current": {"temperature_2m": 20.0}}


def get_nested(data, keys, default=None):
    value = data
    for key in keys:
        try:
            value = value[key]
        except (KeyError, IndexError, TypeError):
            return default
    return value


print(get_nested(data, ["current", "temperature_2m"]))
print(get_nested(data, ["current", "wind_speed"], "n/a"))
print(get_nested(data, ["hourly", "time"]))`,
              test: all(
                CHECK.defines("get_nested"),
                py`
assert get_nested({"a": [1, 2]}, ["a", 1]) == 2, "get_nested() should step into lists too"
assert get_nested({"a": 1}, ["a", "b"]) is None, "Stepping into a number should return the default"`,
              ),
            },
          ],
        },
      },
    ],
  },
  {
    id: "classes",
    title: "Classes",
    concepts: [
      {
        id: "classes-intro",
        title: "What is a class?",
        points: [
          "Object-oriented programming bundles related data (attributes) and behaviour (methods) into objects.",
          "A class is the blueprint; each object (instance) you make from it holds its own data.",
          "Developers usually grow from single scripts, to functions, to several files, to classes. In AI work, classes wrap API clients, data pipelines and reusable components.",
        ],
      },
      {
        id: "first-class",
        title: "Your first class",
        points: [
          "`class Dog:` names a class in PascalCase. `__init__(self, ...)` runs when you create an object and stores its data with `self.name = name`.",
          "Create instances by calling the class: `Dog('Buddy', 'Beagle')`, with positional or named arguments.",
          "`self` is the object itself: write it first in every method, and Python passes it for you.",
          "Common mistakes: forgetting `self`, writing `name = name` instead of `self.name = name`, and leaving off the `()` when creating an instance.",
        ],
        practice: {
          beginner: [
            {
              title: "Create a Dog",
              prompt: "Write a `Dog` class whose `__init__(self, name, breed)` stores both values. Make `dog1 = Dog('Buddy', 'Golden Retriever')` and print its name, then its breed.",
              starter: py`
# class Dog: ...
`,
              solution: py`
class Dog:
    def __init__(self, name, breed):
        self.name = name
        self.breed = breed


dog1 = Dog("Buddy", "Golden Retriever")
print(dog1.name)
print(dog1.breed)`,
              test: all(
                CHECK.defines("Dog"),
                py`assert Dog("Max", "Beagle").breed == "Beagle", "Dog('Max', 'Beagle').breed should be Beagle"`,
              ),
            },
            {
              title: "The forgotten self",
              prompt: "This `__init__` has two classic mistakes: no `self` parameter, and a local variable instead of an attribute. Fix it so the program prints `Buddy`.",
              starter: py`
class Dog:
    def __init__(name):
        name = name


dog = Dog("Buddy")
print(dog.name)`,
              solution: py`
class Dog:
    def __init__(self, name):
        self.name = name


dog = Dog("Buddy")
print(dog.name)`,
              test: py`assert Dog("Rex").name == "Rex", "Dog('Rex').name should be Rex"`,
            },
            {
              title: "Create an instance",
              prompt: "`my_config = APIConfig` stores the class itself, not a configuration. Create a real instance with the API key `api-key`, so it prints `gpt-3.5-turbo`.",
              starter: py`
class APIConfig:
    def __init__(self, api_key, model="gpt-3.5-turbo"):
        self.api_key = api_key
        self.model = model


my_config = APIConfig
print(my_config.model)`,
              solution: py`
class APIConfig:
    def __init__(self, api_key, model="gpt-3.5-turbo"):
        self.api_key = api_key
        self.model = model


my_config = APIConfig(api_key="api-key")
print(my_config.model)`,
              test: py`assert isinstance(my_config, APIConfig), "my_config should be an APIConfig instance"`,
            },
          ],
          intermediate: [
            {
              title: "API configuration",
              prompt: "Write `APIConfig(api_key, model='gpt-3.5-turbo', max_tokens=100)` that also sets `base_url` to `https://api.openai.com/v1`. Print `dev_config.model`, `prod_config.model`, `prod_config.max_tokens` and `dev_config.base_url`.",
              starter: py`
# class APIConfig: ...

# dev_config = APIConfig("sk-dev-key", max_tokens=50)
# prod_config = APIConfig(api_key="sk-prod-key", model="gpt-4", max_tokens=1000)
`,
              solution: py`
class APIConfig:
    def __init__(self, api_key, model="gpt-3.5-turbo", max_tokens=100):
        self.api_key = api_key
        self.model = model
        self.max_tokens = max_tokens
        self.base_url = "https://api.openai.com/v1"


dev_config = APIConfig("sk-dev-key", max_tokens=50)
prod_config = APIConfig(api_key="sk-prod-key", model="gpt-4", max_tokens=1000)
print(dev_config.model)
print(prod_config.model)
print(prod_config.max_tokens)
print(dev_config.base_url)`,
              test: all(
                CHECK.defines("APIConfig"),
                py`
config = APIConfig("k")
assert config.max_tokens == 100, "max_tokens should default to 100"
assert config.base_url == "https://api.openai.com/v1", "Every config gets the same base_url"`,
              ),
            },
            {
              title: "Each instance has its own data",
              prompt: "`config2 = config1` doesn't make a second config: both names point to one object. Make `config2` its own instance (key `key2`, 200 tokens), so this prints `75` and `200`.",
              starter: py`
class APIConfig:
    def __init__(self, api_key, max_tokens=100):
        self.api_key = api_key
        self.max_tokens = max_tokens


config1 = APIConfig(api_key="key1", max_tokens=50)
config2 = config1
config2.api_key = "key2"
config2.max_tokens = 200

config1.max_tokens = 75
print(config1.max_tokens)
print(config2.max_tokens)`,
              solution: py`
class APIConfig:
    def __init__(self, api_key, max_tokens=100):
        self.api_key = api_key
        self.max_tokens = max_tokens


config1 = APIConfig(api_key="key1", max_tokens=50)
config2 = APIConfig(api_key="key2", max_tokens=200)

config1.max_tokens = 75
print(config1.max_tokens)
print(config2.max_tokens)`,
              test: py`assert config1 is not config2, "config1 and config2 should be two separate objects"`,
            },
            {
              title: "A list of objects",
              prompt: "Put `Student` objects for Ada (91), Alan (78) and Grace (85) in a list named `students`, then print the name of everyone scoring 80 or more.",
              starter: py`
class Student:
    def __init__(self, name, score):
        self.name = name
        self.score = score
`,
              solution: py`
class Student:
    def __init__(self, name, score):
        self.name = name
        self.score = score


students = [Student("Ada", 91), Student("Alan", 78), Student("Grace", 85)]
for student in students:
    if student.score >= 80:
        print(student.name)`,
              test: py`assert len(students) == 3 and all(isinstance(s, Student) for s in students), "students should hold three Student objects"`,
            },
          ],
          advanced: [
            {
              title: "A Product class",
              prompt: "Write `Product(name, price, quantity=1)` that also stores `total` (price × quantity) when it's created. Put a laptop (999.99 × 2), a mouse (29.99 × 5) and a monitor (299.99) in a list and print the sum of their totals, rounded to 2 decimals.",
              starter: py`
# class Product: ...
`,
              solution: py`
class Product:
    def __init__(self, name, price, quantity=1):
        self.name = name
        self.price = price
        self.quantity = quantity
        self.total = price * quantity


products = [Product("Laptop", 999.99, 2), Product("Mouse", 29.99, 5), Product("Monitor", 299.99)]
print(round(sum(product.total for product in products), 2))`,
              test: all(
                CHECK.defines("Product"),
                py`
assert Product("Pen", 2.5, 4).total == 10.0, "Product('Pen', 2.5, 4).total should be 10.0"
assert Product("Pad", 3).quantity == 1, "quantity should default to 1"`,
              ),
            },
            {
              title: "Validate in __init__",
              prompt: "Objects should never start out broken. Make `__init__` raise `ValueError('max_tokens must be positive')` when `max_tokens` is 0 or less.",
              starter: py`
class APIConfig:
    def __init__(self, api_key, max_tokens=100):
        self.api_key = api_key
        self.max_tokens = max_tokens


for tokens in [500, 0]:
    try:
        config = APIConfig("sk-key", max_tokens=tokens)
        print(f"Created with {config.max_tokens} tokens")
    except ValueError as e:
        print(f"Error: {e}")`,
              solution: py`
class APIConfig:
    def __init__(self, api_key, max_tokens=100):
        if max_tokens <= 0:
            raise ValueError("max_tokens must be positive")
        self.api_key = api_key
        self.max_tokens = max_tokens


for tokens in [500, 0]:
    try:
        config = APIConfig("sk-key", max_tokens=tokens)
        print(f"Created with {config.max_tokens} tokens")
    except ValueError as e:
        print(f"Error: {e}")`,
              test: py`
try:
    APIConfig("k", max_tokens=-5)
except ValueError:
    pass
else:
    raise AssertionError("APIConfig('k', max_tokens=-5) should raise ValueError")`,
            },
            {
              title: "Count the instances",
              prompt: "Add a class attribute `created = 0` to `APIConfig` and have `__init__` add 1 to `APIConfig.created`. Print `3 configs created`.",
              starter: py`
class APIConfig:
    def __init__(self, api_key):
        self.api_key = api_key


dev = APIConfig("sk-dev")
staging = APIConfig("sk-staging")
prod = APIConfig("sk-prod")
`,
              solution: py`
class APIConfig:
    created = 0

    def __init__(self, api_key):
        self.api_key = api_key
        APIConfig.created += 1


dev = APIConfig("sk-dev")
staging = APIConfig("sk-staging")
prod = APIConfig("sk-prod")
print(f"{APIConfig.created} configs created")`,
              test: py`
before = APIConfig.created
APIConfig("sk-new")
assert APIConfig.created == before + 1, "Each new APIConfig should add 1 to APIConfig.created"`,
            },
          ],
        },
      },
      {
        id: "methods-attributes",
        title: "Methods and attributes",
        points: [
          "Instance attributes, set on `self` in `__init__`, belong to one object; class attributes, set in the class body, are shared by all of them.",
          "Methods are functions inside a class. They take `self` first, can read and change the object's attributes, and can return values.",
          "Call them on an object, `validator.validate_email('a@b.com')`, and Python passes `self` for you.",
          "Common mistakes: a list as a class attribute (every object shares it), and using an attribute that `__init__` never set.",
        ],
        practice: {
          beginner: [
            {
              title: "Add a method",
              prompt: "Give `Dog` a `bark()` method that returns `<name> says woof!`, so the program prints `Buddy says woof!`.",
              starter: py`
class Dog:
    def __init__(self, name):
        self.name = name


dog = Dog("Buddy")
print(dog.bark())`,
              solution: py`
class Dog:
    def __init__(self, name):
        self.name = name

    def bark(self):
        return f"{self.name} says woof!"


dog = Dog("Buddy")
print(dog.bark())`,
              test: py`assert Dog("Rex").bark() == "Rex says woof!", "Dog('Rex').bark() should return 'Rex says woof!'"`,
            },
            {
              title: "Count requests",
              prompt: "Start `request_count` at 0 in `__init__` and write `make_request()`, which adds 1 to it. The program should print `3`.",
              starter: py`
class APIClient:
    def __init__(self, api_key):
        self.api_key = api_key


client = APIClient("sk-key")
client.make_request()
client.make_request()
client.make_request()
print(client.request_count)`,
              solution: py`
class APIClient:
    def __init__(self, api_key):
        self.api_key = api_key
        self.request_count = 0

    def make_request(self):
        self.request_count += 1


client = APIClient("sk-key")
client.make_request()
client.make_request()
client.make_request()
print(client.request_count)`,
              test: py`
fresh = APIClient("k")
assert fresh.request_count == 0, "A new client should start at 0 requests"
fresh.make_request()
assert fresh.request_count == 1, "make_request() should add 1"`,
            },
            {
              title: "Set it before you use it",
              prompt: "`increment()` uses `self.count`, but nothing ever set it, so this raises `AttributeError`. Add an `__init__` that starts it at 0, so the program prints `2`.",
              starter: py`
class Counter:
    def increment(self):
        self.count += 1


counter = Counter()
counter.increment()
counter.increment()
print(counter.count)`,
              solution: py`
class Counter:
    def __init__(self):
        self.count = 0

    def increment(self):
        self.count += 1


counter = Counter()
counter.increment()
counter.increment()
print(counter.count)`,
            },
          ],
          intermediate: [
            {
              title: "A data validator",
              prompt: "Write `validate_email(email)` (no `@`: add `Invalid email: <email>` to `self.errors` and return `False`, else `True`) and `validate_age(age)` (below 0 or above 150: add `Invalid age: <age>` and return `False`, else `True`).",
              starter: py`
class DataValidator:
    def __init__(self):
        self.errors = []


validator = DataValidator()
validator.validate_email("bad-email")
validator.validate_age(200)
validator.validate_email("ada@example.com")
print(validator.errors)`,
              solution: py`
class DataValidator:
    def __init__(self):
        self.errors = []

    def validate_email(self, email):
        if "@" not in email:
            self.errors.append(f"Invalid email: {email}")
            return False
        return True

    def validate_age(self, age):
        if age < 0 or age > 150:
            self.errors.append(f"Invalid age: {age}")
            return False
        return True


validator = DataValidator()
validator.validate_email("bad-email")
validator.validate_age(200)
validator.validate_email("ada@example.com")
print(validator.errors)`,
              test: py`
fresh = DataValidator()
assert fresh.validate_age(30) is True and fresh.errors == [], "A valid age should return True and add no error"
assert fresh.validate_email("nope") is False, "An email without @ should return False"`,
            },
            {
              title: "The shared list bug",
              prompt: "`items` is a class attribute, so every `TodoList` shares one list and `list2` already holds `Buy milk`. Give each list its own `items` in `__init__`, so it prints `['Buy milk']` and `[]`.",
              starter: py`
class TodoList:
    items = []

    def add(self, item):
        self.items.append(item)


list1 = TodoList()
list1.add("Buy milk")
list2 = TodoList()
print(list1.items)
print(list2.items)`,
              solution: py`
class TodoList:
    def __init__(self):
        self.items = []

    def add(self, item):
        self.items.append(item)


list1 = TodoList()
list1.add("Buy milk")
list2 = TodoList()
print(list1.items)
print(list2.items)`,
              test: py`
first = TodoList()
first.add("x")
assert TodoList().items == [], "A new TodoList should start empty"`,
            },
            {
              title: "Class attributes",
              prompt: "Add class attributes `version = '1.0'` and `max_retries = 3` to `APIClient`. Print `client1.version` and `client2.max_retries`; then set `APIClient.max_retries = 5` and print `client1.max_retries`.",
              starter: py`
class APIClient:
    def __init__(self, api_key):
        self.api_key = api_key


client1 = APIClient("key1")
client2 = APIClient("key2")
`,
              solution: py`
class APIClient:
    version = "1.0"
    max_retries = 3

    def __init__(self, api_key):
        self.api_key = api_key


client1 = APIClient("key1")
client2 = APIClient("key2")
print(client1.version)
print(client2.max_retries)
APIClient.max_retries = 5
print(client1.max_retries)`,
              test: py`
assert "max_retries" in vars(APIClient), "Define max_retries in the class body"
assert "max_retries" not in vars(client1), "max_retries should be shared, not set on each client"`,
            },
          ],
          advanced: [
            {
              title: "Method chaining",
              prompt: "`processor.clean().remove_punctuation()` fails because `clean()` returns `None`. Make both methods `return self`, so the chain prints `hello world`.",
              starter: py`
class TextProcessor:
    def __init__(self, text):
        self.text = text

    def clean(self):
        self.text = self.text.strip().lower()

    def remove_punctuation(self):
        self.text = self.text.replace(".", "").replace(",", "")


processor = TextProcessor("  Hello, World.  ")
print(processor.clean().remove_punctuation().text)`,
              solution: py`
class TextProcessor:
    def __init__(self, text):
        self.text = text

    def clean(self):
        self.text = self.text.strip().lower()
        return self

    def remove_punctuation(self):
        self.text = self.text.replace(".", "").replace(",", "")
        return self


processor = TextProcessor("  Hello, World.  ")
print(processor.clean().remove_punctuation().text)`,
              test: py`
sample = TextProcessor(" A. ")
assert sample.clean() is sample, "clean() should return self"
assert sample.remove_punctuation() is sample, "remove_punctuation() should return self"`,
            },
            {
              title: "A token budget",
              prompt: "Write `use(tokens)`: if it would go over `limit`, raise `ValueError('Not enough tokens: 500 requested, 300 left')` (with the real numbers), otherwise add to `used`. Write `remaining()` too.",
              starter: py`
class TokenBudget:
    def __init__(self, limit):
        self.limit = limit
        self.used = 0


budget = TokenBudget(1000)
budget.use(700)
print(f"Remaining: {budget.remaining()}")
try:
    budget.use(500)
except ValueError as e:
    print(e)`,
              solution: py`
class TokenBudget:
    def __init__(self, limit):
        self.limit = limit
        self.used = 0

    def remaining(self):
        return self.limit - self.used

    def use(self, tokens):
        if tokens > self.remaining():
            raise ValueError(f"Not enough tokens: {tokens} requested, {self.remaining()} left")
        self.used += tokens


budget = TokenBudget(1000)
budget.use(700)
print(f"Remaining: {budget.remaining()}")
try:
    budget.use(500)
except ValueError as e:
    print(e)`,
              test: py`
small = TokenBudget(10)
small.use(10)
assert small.remaining() == 0, "Using the whole budget should leave 0"
try:
    small.use(1)
except ValueError:
    pass
assert small.used == 10, "A refused request shouldn't change used"`,
            },
            {
              title: "Chat history",
              prompt: "Write `add(role, text)` (store `{'role': role, 'text': text}` in `self.messages`), `last(n)` (the last `n` messages) and `count(role)` (how many messages that role sent).",
              starter: py`
class Chat:
    def __init__(self):
        self.messages = []


chat = Chat()
chat.add("user", "Hi!")
chat.add("assistant", "Hello! How can I help?")
chat.add("user", "Explain classes")
print(chat.last(2))
print(chat.count("user"))`,
              solution: py`
class Chat:
    def __init__(self):
        self.messages = []

    def add(self, role, text):
        self.messages.append({"role": role, "text": text})

    def last(self, n):
        return self.messages[-n:]

    def count(self, role):
        return sum(1 for message in self.messages if message["role"] == role)


chat = Chat()
chat.add("user", "Hi!")
chat.add("assistant", "Hello! How can I help?")
chat.add("user", "Explain classes")
print(chat.last(2))
print(chat.count("user"))`,
              test: py`
fresh = Chat()
assert fresh.last(1) == [] and fresh.count("user") == 0, "A new chat has no messages"
fresh.add("system", "Be brief")
assert fresh.count("system") == 1, "count('system') should be 1 after one system message"`,
            },
          ],
        },
      },
      {
        id: "inheritance",
        title: "Inheritance",
        points: [
          "`class Dog(Animal):` makes a child class that gets everything from its parent and can add its own methods.",
          "A child's `__init__` calls `super().__init__(...)` so the parent sets up its attributes first.",
          "Override a method by defining one with the same name in the child; `super().method()` still reaches the parent's version.",
          "Use inheritance for a real “is a” relationship (a Dog is an Animal), not just to borrow a method or two.",
        ],
        practice: {
          beginner: [
            {
              title: "A child class",
              prompt: "Write `Dog`, a child of `Animal`, with a `bark()` method that returns `<name> says woof!`. `eat()` should come from `Animal`, not be copied.",
              starter: py`
class Animal:
    def __init__(self, name):
        self.name = name

    def eat(self):
        return f"{self.name} is eating"


# class Dog(Animal): ...

my_dog = Dog("Buddy")
print(my_dog.eat())
print(my_dog.bark())`,
              solution: py`
class Animal:
    def __init__(self, name):
        self.name = name

    def eat(self):
        return f"{self.name} is eating"


class Dog(Animal):
    def bark(self):
        return f"{self.name} says woof!"


my_dog = Dog("Buddy")
print(my_dog.eat())
print(my_dog.bark())`,
              test: py`
assert issubclass(Dog, Animal), "Dog should inherit from Animal"
assert "eat" not in vars(Dog), "Inherit eat() from Animal instead of copying it"`,
            },
            {
              title: "Override a method",
              prompt: "Override `make_sound()` in `Dog` to return `<name> barks: Woof!` and in `Cat` to return `<name> meows: Meow!`. `Animal` keeps its own version.",
              starter: py`
class Animal:
    def __init__(self, name):
        self.name = name

    def make_sound(self):
        return f"{self.name} makes a sound"


class Dog(Animal):
    pass


class Cat(Animal):
    pass


for animal in [Animal("Something"), Dog("Buddy"), Cat("Whiskers")]:
    print(animal.make_sound())`,
              solution: py`
class Animal:
    def __init__(self, name):
        self.name = name

    def make_sound(self):
        return f"{self.name} makes a sound"


class Dog(Animal):
    def make_sound(self):
        return f"{self.name} barks: Woof!"


class Cat(Animal):
    def make_sound(self):
        return f"{self.name} meows: Meow!"


for animal in [Animal("Something"), Dog("Buddy"), Cat("Whiskers")]:
    print(animal.make_sound())`,
              test: py`assert Dog("Rex").make_sound() == "Rex barks: Woof!", "Dog('Rex').make_sound() should return 'Rex barks: Woof!'"`,
            },
            {
              title: "Is it an Animal?",
              prompt: "A child object counts as its parent type too. Use `isinstance()` to print whether `buddy` is an `Animal`, a `Dog` and a `Cat`.",
              starter: py`
class Animal:
    pass


class Dog(Animal):
    pass


class Cat(Animal):
    pass


buddy = Dog()
`,
              solution: py`
class Animal:
    pass


class Dog(Animal):
    pass


class Cat(Animal):
    pass


buddy = Dog()
print(isinstance(buddy, Animal))
print(isinstance(buddy, Dog))
print(isinstance(buddy, Cat))`,
              test: CHECK.uses("isinstance(", "Use isinstance() for each check"),
            },
          ],
          intermediate: [
            {
              title: "Call super().__init__()",
              prompt: "`Dog.__init__` replaces the parent's, so `name` and `is_pet` are never set. Call `super().__init__(name)` first, so it prints `Buddy is a Golden Retriever` and `True`.",
              starter: py`
class Animal:
    def __init__(self, name):
        self.name = name
        self.is_pet = True


class Dog(Animal):
    def __init__(self, name, breed):
        self.breed = breed

    def describe(self):
        return f"{self.name} is a {self.breed}"


golden = Dog("Buddy", "Golden Retriever")
print(golden.describe())
print(golden.is_pet)`,
              solution: py`
class Animal:
    def __init__(self, name):
        self.name = name
        self.is_pet = True


class Dog(Animal):
    def __init__(self, name, breed):
        super().__init__(name)
        self.breed = breed

    def describe(self):
        return f"{self.name} is a {self.breed}"


golden = Dog("Buddy", "Golden Retriever")
print(golden.describe())
print(golden.is_pet)`,
              test: CHECK.uses("super().__init__(", "Call super().__init__(name)"),
            },
            {
              title: "A text model",
              prompt: "Write `TextModel(BaseModel)` with `__init__(model_name, max_length=1000)` and `process_text(text)`, which calls `load()` only if the model isn't loaded yet and returns `Processed: <text>`.",
              starter: py`
class BaseModel:
    def __init__(self, model_name):
        self.model_name = model_name
        self.is_loaded = False

    def load(self):
        print(f"Loading {self.model_name}...")
        self.is_loaded = True


# class TextModel(BaseModel): ...

model = TextModel(model_name="gpt-3.5-turbo", max_length=100)
print(model.process_text("Hello world"))
print(model.process_text("Again"))`,
              solution: py`
class BaseModel:
    def __init__(self, model_name):
        self.model_name = model_name
        self.is_loaded = False

    def load(self):
        print(f"Loading {self.model_name}...")
        self.is_loaded = True


class TextModel(BaseModel):
    def __init__(self, model_name, max_length=1000):
        super().__init__(model_name)
        self.max_length = max_length

    def process_text(self, text):
        if not self.is_loaded:
            self.load()
        return f"Processed: {text}"


model = TextModel(model_name="gpt-3.5-turbo", max_length=100)
print(model.process_text("Hello world"))
print(model.process_text("Again"))`,
              test: py`
assert issubclass(TextModel, BaseModel), "TextModel should inherit from BaseModel"
assert TextModel("m").max_length == 1000, "max_length should default to 1000"`,
            },
            {
              title: "Extend with super()",
              prompt: "`Engineer.describe()` copies the parent's sentence. Build it from `super().describe()` instead, so a change in `Employee` carries through. The output stays the same.",
              starter: py`
class Employee:
    def __init__(self, name):
        self.name = name

    def describe(self):
        return f"{self.name} works here"


class Engineer(Employee):
    def describe(self):
        return f"{self.name} works here and writes code"


print(Engineer("Ada").describe())`,
              solution: py`
class Employee:
    def __init__(self, name):
        self.name = name

    def describe(self):
        return f"{self.name} works here"


class Engineer(Employee):
    def describe(self):
        return f"{super().describe()} and writes code"


print(Engineer("Ada").describe())`,
              test: py`
Employee.describe = lambda self: f"{self.name} is on the team"
assert Engineer("Bo").describe() == "Bo is on the team and writes code", "Build Engineer.describe() from super().describe()"`,
            },
          ],
          advanced: [
            {
              title: "Fix the relationship",
              prompt: "A rectangle is not a square. Add a `Shape` parent class whose `area()` returns 0, and make both `Square` and `Rectangle` inherit from `Shape` instead. The output stays the same.",
              starter: py`
class Square:
    def __init__(self, size):
        self.size = size

    def area(self):
        return self.size * self.size


class Rectangle(Square):
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height


for shape in [Square(3), Rectangle(2, 5)]:
    print(shape.area())`,
              solution: py`
class Shape:
    def area(self):
        return 0


class Square(Shape):
    def __init__(self, size):
        self.size = size

    def area(self):
        return self.size * self.size


class Rectangle(Shape):
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height


for shape in [Square(3), Rectangle(2, 5)]:
    print(shape.area())`,
              test: py`
assert not issubclass(Rectangle, Square), "Rectangle shouldn't inherit from Square"
assert issubclass(Square, Shape) and issubclass(Rectangle, Shape), "Both should inherit from Shape"
assert Shape().area() == 0, "Shape().area() should return 0"`,
            },
            {
              title: "One loop, many providers",
              prompt: "Write `OpenAIProvider` and `AnthropicProvider`, children of `Provider`, whose `generate()` returns `[OpenAI gpt-4o] Hello` and `[Anthropic claude] Hello`. The same loop then works for both.",
              starter: py`
class Provider:
    def __init__(self, model):
        self.model = model

    def generate(self, prompt):
        return f"[{self.model}] {prompt}"


# class OpenAIProvider(Provider): ...
# class AnthropicProvider(Provider): ...

providers = [OpenAIProvider("gpt-4o"), AnthropicProvider("claude")]
for provider in providers:
    print(provider.generate("Hello"))`,
              solution: py`
class Provider:
    def __init__(self, model):
        self.model = model

    def generate(self, prompt):
        return f"[{self.model}] {prompt}"


class OpenAIProvider(Provider):
    def generate(self, prompt):
        return f"[OpenAI {self.model}] {prompt}"


class AnthropicProvider(Provider):
    def generate(self, prompt):
        return f"[Anthropic {self.model}] {prompt}"


providers = [OpenAIProvider("gpt-4o"), AnthropicProvider("claude")]
for provider in providers:
    print(provider.generate("Hello"))`,
              test: py`
assert issubclass(OpenAIProvider, Provider) and issubclass(AnthropicProvider, Provider), "Both should inherit from Provider"
assert AnthropicProvider("haiku").generate("Hi") == "[Anthropic haiku] Hi", "AnthropicProvider('haiku').generate('Hi') should return '[Anthropic haiku] Hi'"`,
            },
            {
              title: "Load once, then truncate",
              prompt: "`process_text` reloads the model on every call and ignores `max_length`. Load only when `is_loaded` is `False`, and cut the text to `max_length` characters, so it prints `Loading tiny-model...` once.",
              starter: py`
class BaseModel:
    def __init__(self, model_name):
        self.model_name = model_name
        self.is_loaded = False

    def load(self):
        print(f"Loading {self.model_name}...")
        self.is_loaded = True


class TextModel(BaseModel):
    def __init__(self, model_name, max_length=1000):
        super().__init__(model_name)
        self.max_length = max_length

    def process_text(self, text):
        self.load()
        return f"Processed: {text}"


model = TextModel("tiny-model", max_length=5)
print(model.process_text("Hello world"))
print(model.process_text("Hi"))`,
              solution: py`
class BaseModel:
    def __init__(self, model_name):
        self.model_name = model_name
        self.is_loaded = False

    def load(self):
        print(f"Loading {self.model_name}...")
        self.is_loaded = True


class TextModel(BaseModel):
    def __init__(self, model_name, max_length=1000):
        super().__init__(model_name)
        self.max_length = max_length

    def process_text(self, text):
        if not self.is_loaded:
            self.load()
        if len(text) > self.max_length:
            text = text[:self.max_length]
        return f"Processed: {text}"


model = TextModel("tiny-model", max_length=5)
print(model.process_text("Hello world"))
print(model.process_text("Hi"))`,
              test: py`
short = TextModel("x", max_length=3)
assert __printed__(short.process_text, "abcdef") == "Loading x...", "The first call should load the model"
assert short.process_text("abcdef") == "Processed: abc", "Cut the text to max_length"
assert __printed__(short.process_text, "z") == "", "Later calls shouldn't load again"`,
            },
          ],
        },
      },
      {
        id: "when-to-use-classes",
        title: "When to use classes",
        points: [
          "Python lets you write functions that transform data step by step, or classes that bundle data with behaviour. Both reach the same result.",
          "Use a class to keep state between operations, group related data and functions, or make many similar objects.",
          "Use functions for simple input → output transformations, stateless work, one-off calculations and small scripts. Start with functions.",
          "Pitfalls: a class with one method (make it a function), “god objects” that do everything, and classes of only static methods (use a module).",
        ],
      },
    ],
  },
];

const ML_SECTIONS = [
  {
    id: "ml-foundations",
    title: "ML foundations",
    concepts: [
      {
        id: "ml-intro",
        title: "What is machine learning?",
        points: [
          "Machine learning is the part of computer science where a computer learns patterns from data instead of following rules a programmer wrote.",
          "AI is the broad goal of machines acting intelligently; ML is one way to get there. Data science looks for patterns and insights in data, and often uses ML to do it.",
          "Supervised learning learns from labelled examples (inputs with known answers). Unsupervised learning finds structure in unlabelled data. Reinforcement learning learns from rewards and penalties in an environment.",
          "The course works in Colab notebooks with NumPy, pandas, scikit-learn and TensorFlow, on three UCI datasets: MAGIC gamma telescope (classification), Seoul bike sharing (regression) and wheat seeds (clustering).",
          "Here every dataset is a small, seeded stand-in built by the starter code, because the editor has no network. TensorFlow doesn't run in the browser, so the neural network exercises use NumPy and scikit-learn.",
        ],
      },
      {
        id: "features-labels",
        title: "Features and labels",
        points: [
          "Each row is one sample (example, data point). Its columns are features: the inputs a model uses. The column to predict is the label, or target.",
          "Qualitative features are categories: nominal ones have no order (countries), ordinal ones do (small < medium < large). Quantitative features are numbers.",
          "Models need numbers. One-hot encode nominal categories (`pd.get_dummies`), map ordinal ones to ordered integers, and turn a two-class label into 0/1, as the course does with `(df['class'] == 'g').astype(int)`.",
          "Classification predicts a category (binary: two classes; multiclass: more). Regression predicts a continuous number.",
          "The feature matrix `X` has one row per sample; the label vector `y` has one value per sample.",
        ],
        practice: {
          beginner: [
            {
              title: "Labels as numbers",
              prompt: "Computers prefer numbers to letters. Replace the `class` column with 1 for gammas (`g`) and 0 for hadrons (`h`), as the course does with `(df['class'] == 'g').astype(int)`, then print `df['class'].value_counts()`.",
              starter: py`${MAGIC_SETUP}
# Turn the g/h labels into 1/0, then count each label
`,
              solution: py`${MAGIC_SETUP}
df["class"] = (df["class"] == "g").astype(int)
print(df["class"].value_counts())`,
              test: py`assert set(df["class"]) == {0, 1}, "The class column should hold only 0 and 1"`,
            },
            {
              title: "Features and the label",
              prompt: "Split `df` into the features `X` (every column except the last one, `class`) and the label `y` (the `class` column), both as NumPy arrays via `.values`. Print `X.shape`, then `y.shape`.",
              starter: py`${MAGIC_SETUP}
# X = ...
# y = ...
`,
              solution: py`${MAGIC_SETUP}
X = df[df.columns[:-1]].values
y = df["class"].values
print(X.shape)
print(y.shape)`,
              test: py`
assert isinstance(X, np.ndarray) and X.shape == (300, 5), "X should be a 300 x 5 NumPy array"
assert isinstance(y, np.ndarray) and y.shape == (300,), "y should be a NumPy array of 300 labels"`,
            },
            {
              title: "Classification or regression?",
              prompt: "Predicting a category is classification; predicting a number is regression. Loop over `targets` and print `name: classification` when its example values are text, or `name: regression` when they're numbers.",
              starter: py`
targets = {
    "gamma or hadron": ["g", "h", "g"],
    "bikes rented at noon": [512, 730, 98],
    "wheat variety": ["Kama", "Rosa", "Canadian"],
    "house price": [250000.0, 310500.0],
}

# for name, values in targets.items(): ...
`,
              solution: py`
targets = {
    "gamma or hadron": ["g", "h", "g"],
    "bikes rented at noon": [512, 730, 98],
    "wheat variety": ["Kama", "Rosa", "Canadian"],
    "house price": [250000.0, 310500.0],
}

for name, values in targets.items():
    if isinstance(values[0], str):
        print(f"{name}: classification")
    else:
        print(f"{name}: regression")`,
              test: py`assert "isinstance" in __source__ or "type(" in __source__, "Decide from the type of each target's values"`,
            },
          ],
          intermediate: [
            {
              title: "One-hot encode a country",
              prompt: "Country is a nominal feature (no order), so it's one-hot encoded: one 0/1 column per country. Use `pd.get_dummies` on `people` with `columns=['country']` and `dtype=int`, store it in `encoded` and print it.",
              starter: py`
import pandas as pd

people = pd.DataFrame({
    "age": [34, 28, 45, 52],
    "country": ["USA", "India", "Canada", "India"],
})

# encoded = ...
`,
              solution: py`
import pandas as pd

people = pd.DataFrame({
    "age": [34, 28, 45, 52],
    "country": ["USA", "India", "Canada", "India"],
})

encoded = pd.get_dummies(people, columns=["country"], dtype=int)
print(encoded)`,
              test: py`assert list(encoded.columns) == ["age", "country_Canada", "country_India", "country_USA"], "encoded should have age plus one column per country"`,
            },
            {
              title: "Ordered categories",
              prompt: "Shirt sizes are ordinal: small < medium < large. Map them to 0, 1 and 2 with a dictionary and `.map()`, store the result in a new column `size_code`, and print `shirts`.",
              starter: py`
import pandas as pd

shirts = pd.DataFrame({"size": ["medium", "small", "large", "medium"]})

# shirts["size_code"] = ...
`,
              solution: py`
import pandas as pd

shirts = pd.DataFrame({"size": ["medium", "small", "large", "medium"]})

order = {"small": 0, "medium": 1, "large": 2}
shirts["size_code"] = shirts["size"].map(order)
print(shirts)`,
              test: py`assert list(shirts["size_code"]) == [1, 0, 2, 1], "size_code should be 1, 0, 2, 1"`,
            },
            {
              title: "Is the data balanced?",
              prompt: "Print the share of each class with `value_counts(normalize=True)`, rounded to 2 decimals. Unbalanced classes are why the course oversamples later.",
              starter: py`${MAGIC_SETUP}
# Print each class's share of the rows
`,
              solution: py`${MAGIC_SETUP}
print(df["class"].value_counts(normalize=True).round(2))`,
              test: CHECK.uses("normalize=True", "Use value_counts(normalize=True)"),
            },
          ],
          advanced: [
            {
              title: "One-hot from scratch",
              prompt: "Write `one_hot(values)` that returns one list per value, with a 1 at its category's position and 0 elsewhere. Order the categories alphabetically. Print `one_hot(['cat', 'dog', 'cat', 'lizard'])`.",
              starter: py`
# def one_hot(values): ...
`,
              solution: py`
def one_hot(values):
    categories = sorted(set(values))
    return [[1 if value == category else 0 for category in categories] for value in values]


print(one_hot(["cat", "dog", "cat", "lizard"]))`,
              test: all(
                CHECK.defines("one_hot"),
                py`assert one_hot(["b", "a", "b"]) == [[0, 1], [1, 0], [0, 1]], "one_hot(['b', 'a', 'b']) should be [[0, 1], [1, 0], [0, 1]]"`,
              ),
            },
            {
              title: "Number the classes",
              prompt: "A multiclass label such as the wheat variety needs one number per class. Write `encode_labels(labels)` that returns `codes, classes`: `classes` is the sorted list of distinct labels and `codes` gives each label's position in it. Print `codes`, then `classes`, for `varieties`.",
              starter: py`
varieties = ["Rosa", "Kama", "Canadian", "Kama", "Rosa"]

# def encode_labels(labels): ...
`,
              solution: py`
varieties = ["Rosa", "Kama", "Canadian", "Kama", "Rosa"]


def encode_labels(labels):
    classes = sorted(set(labels))
    codes = [classes.index(label) for label in labels]
    return codes, classes


codes, classes = encode_labels(varieties)
print(codes)
print(classes)`,
              test: all(
                CHECK.defines("encode_labels"),
                py`
_codes, _classes = encode_labels(["b", "a", "b"])
assert list(_codes) == [1, 0, 1] and list(_classes) == ["a", "b"], "encode_labels(['b', 'a', 'b']) should give [1, 0, 1] and ['a', 'b']"`,
              ),
            },
            {
              title: "Make every column numeric",
              prompt: "Prepare `orders` for a model: map `size` to 0/1/2 by order, turn `returned` into 1 for `yes` and 0 for `no`, and one-hot encode `country` (`dtype=int`). Then split it into the features `X` (everything except `returned`) and the label `y`. Print `X.columns.tolist()`, then `y.tolist()`.",
              starter: py`
import pandas as pd

orders = pd.DataFrame({
    "price": [19.5, 42.0, 25.0, 31.0],
    "size": ["small", "large", "medium", "small"],
    "country": ["USA", "India", "USA", "Canada"],
    "returned": ["no", "yes", "no", "yes"],
})

# Make every column a number, then X = ... and y = ...
`,
              solution: py`
import pandas as pd

orders = pd.DataFrame({
    "price": [19.5, 42.0, 25.0, 31.0],
    "size": ["small", "large", "medium", "small"],
    "country": ["USA", "India", "USA", "Canada"],
    "returned": ["no", "yes", "no", "yes"],
})

orders["size"] = orders["size"].map({"small": 0, "medium": 1, "large": 2})
orders["returned"] = (orders["returned"] == "yes").astype(int)
orders = pd.get_dummies(orders, columns=["country"], dtype=int)
X = orders.drop(columns="returned")
y = orders["returned"]
print(X.columns.tolist())
print(y.tolist())`,
              test: py`
assert all(pd.api.types.is_numeric_dtype(X[c]) for c in X.columns), "Every feature in X should be a number"
assert X["size"].tolist() == [0, 2, 1, 0], "size should be 0, 2, 1, 0"`,
            },
          ],
        },
      },
      {
        id: "training-model",
        title: "Training a model",
        points: [
          "Training is a loop: the model predicts, a loss function measures how far off it is, and the model adjusts to make the loss smaller.",
          "L1 loss adds up absolute errors `|y - ŷ|`. L2 loss adds up squared errors, so it punishes big misses far more. Binary cross-entropy is the loss for 0/1 labels with predicted probabilities.",
          "Split the data three ways: train (the model learns from it), validation (compare models and settings) and test (one final, honest check on data nothing was tuned on). The course uses 60/20/20.",
          "The video splits with `np.split(df.sample(frac=1), [int(0.6 * len(df)), int(0.8 * len(df))])`. Newer pandas prints a FutureWarning for that call, so these exercises slice with `iloc` instead.",
          "Accuracy is the share of predictions that are right. Choose models by validation performance; report test performance once, at the end.",
        ],
        practice: {
          beginner: [
            {
              title: "Accuracy",
              prompt: "Accuracy is the share of predictions that match the labels. Print it for `y_true` and `y_pred`.",
              starter: py`
y_true = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1]
y_pred = [1, 0, 0, 1, 0, 1, 1, 0, 1, 1]

# Print the accuracy
`,
              solution: py`
y_true = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1]
y_pred = [1, 0, 0, 1, 0, 1, 1, 0, 1, 1]

correct = sum(1 for true, pred in zip(y_true, y_pred) if true == pred)
print(correct / len(y_true))`,
              test: py`assert __rerun__(y_pred=[1] * 10) == "0.6", "Compute it from the lists: with every prediction 1 it should print 0.6"`,
            },
            {
              title: "L1 loss",
              prompt: "L1 loss adds up the absolute differences between labels and predictions. Print it for these noon bike counts.",
              starter: py`
y_true = [520, 610, 480, 700]
y_pred = [500, 640, 470, 690]

# Print the L1 loss
`,
              solution: py`
y_true = [520, 610, 480, 700]
y_pred = [500, 640, 470, 690]

print(sum(abs(true - pred) for true, pred in zip(y_true, y_pred)))`,
              test: py`assert __rerun__(y_pred=[520, 610, 480, 700]) == "0", "Perfect predictions should give an L1 loss of 0"`,
            },
            {
              title: "L2 loss",
              prompt: "L2 loss adds up the squared differences, so big misses count much more. Print it for the same bike counts.",
              starter: py`
y_true = [520, 610, 480, 700]
y_pred = [500, 640, 470, 690]

# Print the L2 loss
`,
              solution: py`
y_true = [520, 610, 480, 700]
y_pred = [500, 640, 470, 690]

print(sum((true - pred) ** 2 for true, pred in zip(y_true, y_pred)))`,
              test: py`assert __rerun__(y_pred=[523, 610, 480, 700]) == "9", "One miss of 3 bikes should give an L2 loss of 9"`,
            },
          ],
          intermediate: [
            {
              title: "Binary cross-entropy",
              prompt: "Binary cross-entropy is the loss for 0/1 labels `y` with predicted probabilities `p`: the mean of `-(y * log(p) + (1 - y) * log(1 - p))`. Print it rounded to 4 decimals.",
              starter: py`
import numpy as np

y = np.array([1, 0, 1, 1])
p = np.array([0.9, 0.2, 0.6, 0.95])

# Print the binary cross-entropy
`,
              solution: py`
import numpy as np

y = np.array([1, 0, 1, 1])
p = np.array([0.9, 0.2, 0.6, 0.95])

loss = -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))
print(round(loss, 4))`,
              test: CHECK.uses("log", "Use the logarithm, np.log"),
            },
            {
              title: "Split 60/20/20",
              prompt: "Shuffle `df` with `df.sample(frac=1, random_state=0)`, then cut it with `iloc` into `train` (the first 60%), `valid` (the next 20%) and `test` (the last 20%). Print the three lengths on one line.",
              starter: py`${MAGIC_SETUP}
# Shuffle, then train, valid, test = ...
`,
              solution: py`${MAGIC_SETUP}
df = df.sample(frac=1, random_state=0)
n = len(df)
train = df.iloc[:int(0.6 * n)]
valid = df.iloc[int(0.6 * n):int(0.8 * n)]
test = df.iloc[int(0.8 * n):]
print(len(train), len(valid), len(test))`,
              test: py`
assert [len(train), len(valid), len(test)] == [180, 60, 60], "Expected 180, 60 and 60 rows"
assert list(train.index) != sorted(train.index), "Shuffle the rows before splitting"
assert not set(train.index) & set(test.index), "train and test must not share rows"`,
            },
            {
              title: "Pick by validation",
              prompt: "Choose the model with the lowest validation loss (the test set stays out of the decision), then print its name and its test loss, separated by a space.",
              starter: py`
valid_loss = {"knn": 0.42, "naive_bayes": 0.55, "svm": 0.31, "logistic": 0.47}
test_loss = {"knn": 0.40, "naive_bayes": 0.52, "svm": 0.35, "logistic": 0.44}

# best = ...
`,
              solution: py`
valid_loss = {"knn": 0.42, "naive_bayes": 0.55, "svm": 0.31, "logistic": 0.47}
test_loss = {"knn": 0.40, "naive_bayes": 0.52, "svm": 0.35, "logistic": 0.44}

best = min(valid_loss, key=valid_loss.get)
print(best, test_loss[best])`,
              test: py`assert __rerun__(valid_loss={"knn": 0.1, "naive_bayes": 0.55, "svm": 0.31, "logistic": 0.47}) == "knn 0.4", "Pick by validation loss, then report that model's test loss"`,
            },
          ],
          advanced: [
            {
              title: "Write a splitter",
              prompt: "Write `split(dataframe, train=0.6, valid=0.2)`: shuffle with `random_state=0`, then return the train, validation and test parts (test gets the rest). Print the three lengths of `split(df)` on one line, then those of `split(df, 0.8, 0.1)`.",
              starter: py`${MAGIC_SETUP}
# def split(dataframe, train=0.6, valid=0.2): ...
`,
              solution: py`${MAGIC_SETUP}

def split(dataframe, train=0.6, valid=0.2):
    shuffled = dataframe.sample(frac=1, random_state=0)
    first = int(train * len(shuffled))
    second = first + int(valid * len(shuffled))
    return shuffled.iloc[:first], shuffled.iloc[first:second], shuffled.iloc[second:]


print(*[len(part) for part in split(df)])
print(*[len(part) for part in split(df, 0.8, 0.1)])`,
              test: all(
                CHECK.defines("split"),
                py`
assert [len(part) for part in split(df.head(10))] == [6, 2, 2], "split of 10 rows should give 6, 2 and 2"
assert sum(len(part) for part in split(df, 0.5, 0.25)) == 300, "Every row should land in exactly one part"`,
              ),
            },
            {
              title: "L1 and L2 with an outlier",
              prompt: "Write `l1(y_true, y_pred)` (mean absolute error) and `l2(y_true, y_pred)` (mean squared error) with NumPy. Print both on one line, rounded to 1, for `predictions`, then for `with_outlier`. One big miss barely moves L1 but blows up L2.",
              starter: py`
import numpy as np

y_true = np.array([10, 12, 9, 11, 10])
predictions = np.array([11, 11, 10, 10, 11])
with_outlier = np.array([11, 11, 10, 10, 30])

# def l1(y_true, y_pred): ...
# def l2(y_true, y_pred): ...
`,
              solution: py`
import numpy as np

y_true = np.array([10, 12, 9, 11, 10])
predictions = np.array([11, 11, 10, 10, 11])
with_outlier = np.array([11, 11, 10, 10, 30])


def l1(y_true, y_pred):
    return np.mean(np.abs(y_true - y_pred))


def l2(y_true, y_pred):
    return np.mean((y_true - y_pred) ** 2)


print(round(l1(y_true, predictions), 1), round(l2(y_true, predictions), 1))
print(round(l1(y_true, with_outlier), 1), round(l2(y_true, with_outlier), 1))`,
              test: all(
                CHECK.defines("l1"),
                CHECK.defines("l2"),
                py`
assert l1(np.array([0, 0]), np.array([1, 3])) == 2, "l1([0, 0], [1, 3]) should be 2"
assert l2(np.array([0, 0]), np.array([1, 3])) == 5, "l2([0, 0], [1, 3]) should be 5"`,
              ),
            },
            {
              title: "Count the outcomes",
              prompt: "With 1 as the positive class, count the true positives, false positives, false negatives and true negatives. Print them on one line as `TP 0 FP 0 FN 0 TN 0`, with your counts.",
              starter: py`
y_true = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1]
y_pred = [1, 0, 0, 1, 0, 1, 1, 0, 1, 1]

# Count TP, FP, FN and TN
`,
              solution: py`
y_true = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1]
y_pred = [1, 0, 0, 1, 0, 1, 1, 0, 1, 1]

pairs = list(zip(y_true, y_pred))
tp = pairs.count((1, 1))
fp = pairs.count((0, 1))
fn = pairs.count((1, 0))
tn = pairs.count((0, 0))
print(f"TP {tp} FP {fp} FN {fn} TN {tn}")`,
              test: py`assert __rerun__(y_pred=[1] * 10) == "TP 6 FP 4 FN 0 TN 0", "Count from the lists: all-1 predictions should give TP 6 FP 4 FN 0 TN 0"`,
            },
          ],
        },
      },
      {
        id: "preparing-data",
        title: "Preparing data",
        points: [
          "Look before you model. The course plots each feature's histogram for gammas and hadrons, with `density=True` so classes of different sizes compare fairly. Without charts, compare class averages with `groupby`.",
          "Features on very different scales (hundreds next to 0.03) distort many models. `StandardScaler().fit_transform(X)` rescales each column to mean 0 and standard deviation 1.",
          "`np.hstack((X, np.reshape(y, (-1, 1))))` puts the label back next to the features. `reshape(-1, 1)` turns a 1-D array into a column; `-1` means 'work this size out'.",
          "With about 7,000 gammas and 4,000 hadrons, the course oversamples the smaller class in the training set (imbalanced-learn's `RandomOverSampler`). That package isn't in the browser, so here scikit-learn's `resample` does the same job.",
          "Never oversample validation or test data: they must look like real, unseen data.",
        ],
        practice: {
          beginner: [
            {
              title: "Compare the classes",
              prompt: "The course compares each feature's histogram for gammas and hadrons. Compare averages instead: group `df` by `class` and print each feature's mean, rounded to 1.",
              starter: py`${MAGIC_SETUP}
# Print each feature's mean per class
`,
              solution: py`${MAGIC_SETUP}
print(df.groupby("class").mean().round(1))`,
              test: CHECK.uses("groupby", "Group the rows by class with groupby"),
            },
            {
              title: "Make it a column",
              prompt: "`y` is 1-D. Reshape it into a 2-D column with one value per row, letting NumPy work out the row count with `-1`, and store it in `column`. Print `y.shape`, then `column.shape`.",
              starter: py`
import numpy as np

y = np.array([1, 0, 1, 1])

# column = ...
`,
              solution: py`
import numpy as np

y = np.array([1, 0, 1, 1])

column = y.reshape(-1, 1)
print(y.shape)
print(column.shape)`,
              test: py`assert column.shape == (4, 1), "column should have 4 rows and 1 column"`,
            },
            {
              title: "Stack features and label",
              prompt: "Put `y` back next to `X` as its last column with `np.hstack` (reshape `y` first), store the result in `data` and print it.",
              starter: py`
import numpy as np

X = np.array([[1.5, 20], [2.1, 35], [0.7, 12]])
y = np.array([1, 0, 1])

# data = ...
`,
              solution: py`
import numpy as np

X = np.array([[1.5, 20], [2.1, 35], [0.7, 12]])
y = np.array([1, 0, 1])

data = np.hstack((X, y.reshape(-1, 1)))
print(data)`,
              test: py`assert data.shape == (3, 3) and list(data[:, -1]) == [1, 0, 1], "data should be X with y as a last column"`,
            },
          ],
          intermediate: [
            {
              title: "Scale the features",
              prompt: "Scale the five feature columns with `StandardScaler().fit_transform` into `X`. Print each column's standard deviation (`X.std(axis=0)`) rounded to 2, then the largest absolute column mean rounded to 3.",
              starter: py`${MAGIC_SETUP}
from sklearn.preprocessing import StandardScaler

# X = ...
`,
              solution: py`${MAGIC_SETUP}
from sklearn.preprocessing import StandardScaler

X = StandardScaler().fit_transform(df[df.columns[:-1]])
print(X.std(axis=0).round(2))
print(round(np.abs(X.mean(axis=0)).max(), 3))`,
              test: py`assert X.shape == (300, 5), "Scale the five feature columns, not the label"`,
            },
            {
              title: "Count each class in train",
              prompt: "How unbalanced is the training set? Print `gammas` with the number of 1s in `train['class']`, then `hadrons` with the number of 0s, like `gammas 100`.",
              starter: py`${MAGIC_SPLIT}
# Count the gammas and hadrons in train
`,
              solution: py`${MAGIC_SPLIT}
print("gammas", (train["class"] == 1).sum())
print("hadrons", (train["class"] == 0).sum())`,
            },
            {
              title: "Oversample the hadrons",
              prompt: "Balance `train` like the course's `RandomOverSampler`: draw hadron rows with replacement until there are as many as gammas (`resample(hadrons, n_samples=len(gammas), random_state=0)`), join them with the gammas into `balanced`, and print `balanced['class'].value_counts()`.",
              starter: py`${MAGIC_SPLIT}
from sklearn.utils import resample

# gammas = ..., hadrons = ..., balanced = ...
`,
              solution: py`${MAGIC_SPLIT}
from sklearn.utils import resample

gammas = train[train["class"] == 1]
hadrons = train[train["class"] == 0]
hadrons_up = resample(hadrons, n_samples=len(gammas), random_state=0)
balanced = pd.concat([gammas, hadrons_up])
print(balanced["class"].value_counts())`,
              test: py`
counts = balanced["class"].value_counts()
assert counts[0] == counts[1] == (train["class"] == 1).sum(), "balanced should have as many hadrons as gammas"`,
            },
          ],
          advanced: [
            {
              title: "The scale_dataset function",
              prompt: "Write the course's `scale_dataset(dataframe, oversample=False)`: `X` is every column but the last, `y` the last; scale `X` with `StandardScaler`; when `oversample` is True, add randomly repeated rows of the smaller class (`resample(..., random_state=0)`) until the classes are the same size; return `data, X, y`, where `data = np.hstack((X, np.reshape(y, (-1, 1))))`. Print the three shapes for `scale_dataset(train, oversample=True)` on one line, then for `scale_dataset(valid)`.",
              starter: py`${MAGIC_SPLIT}
from sklearn.preprocessing import StandardScaler
from sklearn.utils import resample

# def scale_dataset(dataframe, oversample=False): ...
`,
              solution: py`${MAGIC_SPLIT}
from sklearn.preprocessing import StandardScaler
from sklearn.utils import resample


def scale_dataset(dataframe, oversample=False):
    X = dataframe[dataframe.columns[:-1]].values
    y = dataframe[dataframe.columns[-1]].values
    X = StandardScaler().fit_transform(X)
    if oversample:
        counts = np.bincount(y)
        small = counts.argmin()
        extra_X, extra_y = resample(
            X[y == small], y[y == small],
            n_samples=counts.max() - counts.min(), random_state=0,
        )
        X = np.vstack((X, extra_X))
        y = np.concatenate((y, extra_y))
    data = np.hstack((X, np.reshape(y, (-1, 1))))
    return data, X, y


data, X, y = scale_dataset(train, oversample=True)
print(data.shape, X.shape, y.shape)
data, X, y = scale_dataset(valid)
print(data.shape, X.shape, y.shape)`,
              test: all(
                CHECK.defines("scale_dataset"),
                py`
_, _X, _y = scale_dataset(train, oversample=True)
assert (_y == 0).sum() == (_y == 1).sum(), "With oversample=True both classes should have the same count"
_, _X, _y = scale_dataset(valid)
assert len(_y) == len(valid), "Only oversample when asked"
assert np.allclose(_X.mean(axis=0), 0), "Scale the features to mean 0"`,
              ),
            },
            {
              title: "Fit the scaler on train only",
              prompt: "The course fits a new scaler on each set. A stricter habit keeps validation data from leaking into training: fit `scaler = StandardScaler()` on train's features only, then transform train and valid with it. Print the validation features' column means rounded to 2: close to 0, but not exactly.",
              starter: py`${MAGIC_SPLIT}
from sklearn.preprocessing import StandardScaler

# scaler = ..., X_train = ..., X_valid = ...
`,
              solution: py`${MAGIC_SPLIT}
from sklearn.preprocessing import StandardScaler

features = df.columns[:-1]
scaler = StandardScaler().fit(train[features])
X_train = scaler.transform(train[features])
X_valid = scaler.transform(valid[features])
print(X_valid.mean(axis=0).round(2))`,
              test: py`assert np.allclose(scaler.mean_, train[df.columns[:-1]].mean()), "Fit the scaler on the training rows only"`,
            },
            {
              title: "Which features separate the classes?",
              prompt: "Score each feature by how far apart the class averages are, in standard deviations: `abs(mean for g - mean for h) / std of the feature`. Print one line per feature, `name score`, highest score first, scores rounded to 2.",
              starter: py`${MAGIC_SETUP}
# Score every feature, then print them from best to worst
`,
              solution: py`${MAGIC_SETUP}
features = df.columns[:-1]
means = df.groupby("class")[features].mean()
gap = (means.loc["g"] - means.loc["h"]).abs() / df[features].std()
for name, score in gap.sort_values(ascending=False).items():
    print(name, round(score, 2))`,
              test: CHECK.uses("std", "Divide by each feature's standard deviation"),
            },
          ],
        },
      },
    ],
  },
  {
    id: "ml-classification",
    title: "Classification",
    concepts: [
      {
        id: "knn",
        title: "K-nearest neighbours",
        points: [
          "KNN classifies a new point by finding the `k` closest training points and taking a majority vote of their labels.",
          "Closeness is usually Euclidean distance, the straight-line distance `sqrt((x1 - x2)**2 + (y1 - y2)**2)`, extended to any number of features. That's why features must be on the same scale.",
          "In scikit-learn: `KNeighborsClassifier(n_neighbors=k)`, then `.fit(X_train, y_train)` and `.predict(X_test)`.",
          "`classification_report(y_test, y_pred)` lists precision (of the points labelled a class, how many really are), recall (of the points really in a class, how many were found), F1 (a combination of the two) and accuracy.",
          "The course gets about 82% accuracy on MAGIC with k = 1, 3 or 5. These exercises use a smaller stand-in, so the numbers differ.",
        ],
        practice: {
          beginner: [
            {
              title: "Distance between two points",
              prompt: "Print the Euclidean distance between points `a` and `b`.",
              starter: py`
import math

a = (2, 3)
b = (5, 7)

# Print the distance
`,
              solution: py`
import math

a = (2, 3)
b = (5, 7)

print(math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2))`,
              test: py`assert __rerun__(b=(2, 3)) == "0.0", "A point's distance to itself should be 0.0"`,
            },
            {
              title: "Fit a 1-neighbour model",
              prompt: "Fit a `KNeighborsClassifier` with 1 neighbour on the training set as `knn_model`, predict the test set into `y_pred`, and print the test accuracy, `(y_pred == y_test).mean()`, rounded to 3.",
              starter: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier

# knn_model = ...
`,
              solution: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier

knn_model = KNeighborsClassifier(n_neighbors=1)
knn_model.fit(X_train, y_train)
y_pred = knn_model.predict(X_test)
print(round((y_pred == y_test).mean(), 3))`,
              test: all(
                CHECK.model("knn_model", "KNeighborsClassifier"),
                py`assert knn_model.n_neighbors == 1, "Use 1 neighbour"`,
              ),
            },
            {
              title: "Predictions next to the truth",
              prompt: "Fit a 5-neighbour model, then print its first 10 test predictions and, below them, the first 10 true labels `y_test[:10]`. How many match?",
              starter: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier

# Fit with 5 neighbours, then compare predictions with the truth
`,
              solution: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier

knn_model = KNeighborsClassifier(n_neighbors=5).fit(X_train, y_train)
print(knn_model.predict(X_test[:10]))
print(y_test[:10])`,
              test: CHECK.uses("KNeighborsClassifier(", "Fit a KNeighborsClassifier"),
            },
          ],
          intermediate: [
            {
              title: "Precision and recall by hand",
              prompt: "For gammas (class 1): precision = true positives / predicted positives, recall = true positives / actual positives. Count them yourself and print precision, then recall, each rounded to 2.",
              starter: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier

knn_model = KNeighborsClassifier(n_neighbors=5).fit(X_train, y_train)
y_pred = knn_model.predict(X_test)

# precision = ...
# recall = ...
`,
              solution: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier

knn_model = KNeighborsClassifier(n_neighbors=5).fit(X_train, y_train)
y_pred = knn_model.predict(X_test)

true_positives = ((y_pred == 1) & (y_test == 1)).sum()
precision = true_positives / (y_pred == 1).sum()
recall = true_positives / (y_test == 1).sum()
print(round(precision, 2))
print(round(recall, 2))`,
              test: all(
                CHECK.avoids("precision_score", "Count it yourself this time"),
                CHECK.avoids("classification_report", "Count it yourself this time"),
              ),
            },
            {
              title: "The classification report",
              prompt: "Print `classification_report(y_test, y_pred)` (from `sklearn.metrics`) and find the precision, recall, F1 and accuracy the course explains.",
              starter: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier

knn_model = KNeighborsClassifier(n_neighbors=5).fit(X_train, y_train)
y_pred = knn_model.predict(X_test)

# Print the classification report
`,
              solution: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import classification_report

knn_model = KNeighborsClassifier(n_neighbors=5).fit(X_train, y_train)
y_pred = knn_model.predict(X_test)

print(classification_report(y_test, y_pred))`,
              test: CHECK.uses("classification_report(", "Use classification_report"),
            },
            {
              title: "Try different k",
              prompt: "Fit KNN with k = 1, 3, 5 and 7 and print each k with its test accuracy (`model.score(X_test, y_test)`) rounded to 3, like `1 0.9`.",
              starter: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier

# for k in (1, 3, 5, 7): ...
`,
              solution: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier

for k in (1, 3, 5, 7):
    model = KNeighborsClassifier(n_neighbors=k).fit(X_train, y_train)
    print(k, round(model.score(X_test, y_test), 3))`,
              test: CHECK.uses("for ", "Use a loop over the k values"),
            },
          ],
          advanced: [
            {
              title: "KNN from scratch",
              prompt: "Write `knn_predict(X_train, y_train, point, k)`: compute the distance from `point` to every training row, take the labels of the `k` nearest, and return the most common one. Print its predictions for the first 5 test events with k = 5, as a list.",
              starter: py`${MAGIC_READY}
# def knn_predict(X_train, y_train, point, k): ...
`,
              solution: py`${MAGIC_READY}

def knn_predict(X_train, y_train, point, k):
    distances = np.sqrt(((X_train - point) ** 2).sum(axis=1))
    nearest = y_train[np.argsort(distances)[:k]]
    return int(np.bincount(nearest).argmax())


print([knn_predict(X_train, y_train, x, 5) for x in X_test[:5]])`,
              test: all(
                CHECK.defines("knn_predict"),
                py`
from sklearn.neighbors import KNeighborsClassifier as _KNN
_expected = _KNN(n_neighbors=5).fit(X_train, y_train).predict(X_test[:20])
assert [knn_predict(X_train, y_train, x, 5) for x in X_test[:20]] == list(_expected), "knn_predict should agree with scikit-learn's KNN"`,
              ),
            },
            {
              title: "Choose k with validation",
              prompt: "For k = 1, 3, 5, ..., 15, fit KNN and score it on the validation set. Keep the k with the best validation accuracy (the smallest k on a tie), then print `best k:` with that k, and `test accuracy:` with its test accuracy rounded to 3.",
              starter: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier

# Score each k on the validation set, then test the best one
`,
              solution: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier

scores = {}
for k in range(1, 16, 2):
    model = KNeighborsClassifier(n_neighbors=k).fit(X_train, y_train)
    scores[k] = model.score(X_valid, y_valid)
best = max(scores, key=scores.get)
final = KNeighborsClassifier(n_neighbors=best).fit(X_train, y_train)
print("best k:", best)
print("test accuracy:", round(final.score(X_test, y_test), 3))`,
              test: CHECK.uses("X_valid", "Choose k with the validation set"),
            },
            {
              title: "F1 by hand",
              prompt: "F1 combines precision `p` and recall `r`: `2 * p * r / (p + r)`. Compute it by hand for class 0 and class 1, and print `class 0` and `class 1` lines with F1 rounded to 2. They match `f1_score(y_test, y_pred, average=None)`.",
              starter: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier

knn_model = KNeighborsClassifier(n_neighbors=5).fit(X_train, y_train)
y_pred = knn_model.predict(X_test)

# for label in (0, 1): ...
`,
              solution: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier

knn_model = KNeighborsClassifier(n_neighbors=5).fit(X_train, y_train)
y_pred = knn_model.predict(X_test)

for label in (0, 1):
    true_positives = ((y_pred == label) & (y_test == label)).sum()
    p = true_positives / (y_pred == label).sum()
    r = true_positives / (y_test == label).sum()
    print("class", label, round(2 * p * r / (p + r), 2))`,
              test: CHECK.uses("for ", "Loop over both classes"),
            },
          ],
        },
      },
      {
        id: "naive-bayes",
        title: "Naive Bayes",
        points: [
          "Conditional probability `P(A | B)` is the chance of A given that B happened: the cases where both happen, divided by the cases where B happens.",
          "Bayes' rule flips the condition: `P(A | B) = P(B | A) * P(A) / P(B)`. In the course's example, a test with 99% sensitivity and 5% false positives, for a disease 10% of people have, gives only a 68.75% chance of disease after a positive test.",
          "Naive Bayes picks the class with the highest posterior: the prior `P(class)` times the likelihood of each feature given the class. It's 'naive' because it assumes the features are independent of each other.",
          "`GaussianNB()` assumes each feature is normally distributed within each class. On MAGIC the course gets about 72%: worse than KNN.",
        ],
        practice: {
          beginner: [
            {
              title: "Probability from a table",
              prompt: "In the course's table, 531 people with COVID tested positive, out of 551 positive tests in total. Print P(COVID | positive test) rounded to 3.",
              starter: py`
covid_and_positive = 531
positive_tests = 551

# Print P(COVID | positive)
`,
              solution: py`
covid_and_positive = 531
positive_tests = 551

print(round(covid_and_positive / positive_tests, 3))`,
              test: py`assert __rerun__(covid_and_positive=551) == "1.0", "Compute it from the variables"`,
            },
            {
              title: "Bayes' rule",
              prompt: "Print P(disease | positive) rounded to 4 with Bayes' rule. P(positive) covers both cases: `p_pos_given_disease * p_disease + p_pos_given_healthy * (1 - p_disease)`.",
              starter: py`
p_pos_given_disease = 0.99
p_pos_given_healthy = 0.05
p_disease = 0.1

# Print P(disease | positive)
`,
              solution: py`
p_pos_given_disease = 0.99
p_pos_given_healthy = 0.05
p_disease = 0.1

p_positive = p_pos_given_disease * p_disease + p_pos_given_healthy * (1 - p_disease)
print(round(p_pos_given_disease * p_disease / p_positive, 4))`,
              test: py`assert __rerun__(p_disease=0.5) == "0.9519", "Compute it from the variables: with p_disease = 0.5 it should print 0.9519"`,
            },
            {
              title: "Gaussian naive Bayes",
              prompt: "Fit `GaussianNB()` on the training set as `nb_model` and print its test accuracy (`.score`) rounded to 3.",
              starter: py`${MAGIC_READY}
from sklearn.naive_bayes import GaussianNB

# nb_model = ...
`,
              solution: py`${MAGIC_READY}
from sklearn.naive_bayes import GaussianNB

nb_model = GaussianNB().fit(X_train, y_train)
print(round(nb_model.score(X_test, y_test), 3))`,
              test: CHECK.model("nb_model", "GaussianNB"),
            },
          ],
          intermediate: [
            {
              title: "A bayes() function",
              prompt: "Write `bayes(p_b_given_a, p_a, p_b)` that returns P(A | B). Use it for the disease example, where P(positive) is `0.99 * 0.1 + 0.05 * 0.9`, and print the answer rounded to 4.",
              starter: py`
# def bayes(p_b_given_a, p_a, p_b): ...
`,
              solution: py`
def bayes(p_b_given_a, p_a, p_b):
    return p_b_given_a * p_a / p_b


print(round(bayes(0.99, 0.1, 0.99 * 0.1 + 0.05 * 0.9), 4))`,
              test: all(
                CHECK.defines("bayes"),
                py`assert abs(bayes(0.5, 0.2, 0.25) - 0.4) < 1e-9, "bayes(0.5, 0.2, 0.25) should be 0.4"`,
              ),
            },
            {
              title: "Class priors",
              prompt: "The prior is how common each class is in the training set. Print the shares of 0s and 1s in `y_train` on one line, each rounded to 3, then `nb_model.class_prior_.round(3)`: the model learned the same numbers.",
              starter: py`${MAGIC_READY}
from sklearn.naive_bayes import GaussianNB

nb_model = GaussianNB().fit(X_train, y_train)

# Print the two shares, then the model's priors
`,
              solution: py`${MAGIC_READY}
from sklearn.naive_bayes import GaussianNB

nb_model = GaussianNB().fit(X_train, y_train)

print(round((y_train == 0).mean(), 3), round((y_train == 1).mean(), 3))
print(nb_model.class_prior_.round(3))`,
              test: CHECK.uses("class_prior_", "Print nb_model.class_prior_ too"),
            },
            {
              title: "How sure is the model?",
              prompt: "`predict_proba` gives each class's probability. Print the gamma probability (column 1) of the first 5 test events rounded to 2, then the model's predictions for them.",
              starter: py`${MAGIC_READY}
from sklearn.naive_bayes import GaussianNB

nb_model = GaussianNB().fit(X_train, y_train)

# Print the gamma probabilities, then the predictions
`,
              solution: py`${MAGIC_READY}
from sklearn.naive_bayes import GaussianNB

nb_model = GaussianNB().fit(X_train, y_train)

print(nb_model.predict_proba(X_test[:5])[:, 1].round(2))
print(nb_model.predict(X_test[:5]))`,
              test: CHECK.uses("predict_proba", "Use predict_proba"),
            },
          ],
          advanced: [
            {
              title: "Naive Bayes by hand",
              prompt: "For each class (`yes`, `no`), score `new_day` as prior × P(outlook | class) × P(windy | class), counted from `days`. Print `yes` and `no` lines with their scores rounded to 3, then `predicted:` and the higher-scoring class.",
              starter: py`
# Did people play tennis? (outlook, windy, play)
days = [
    ("sunny", "no", "yes"),
    ("sunny", "yes", "no"),
    ("rainy", "yes", "no"),
    ("sunny", "no", "yes"),
    ("cloudy", "no", "yes"),
    ("rainy", "no", "yes"),
    ("cloudy", "yes", "yes"),
    ("rainy", "yes", "no"),
]
new_day = ("sunny", "yes")

# Score each class, then predict
`,
              solution: py`
# Did people play tennis? (outlook, windy, play)
days = [
    ("sunny", "no", "yes"),
    ("sunny", "yes", "no"),
    ("rainy", "yes", "no"),
    ("sunny", "no", "yes"),
    ("cloudy", "no", "yes"),
    ("rainy", "no", "yes"),
    ("cloudy", "yes", "yes"),
    ("rainy", "yes", "no"),
]
new_day = ("sunny", "yes")

scores = {}
for label in ("yes", "no"):
    rows = [day for day in days if day[2] == label]
    prior = len(rows) / len(days)
    p_outlook = sum(1 for day in rows if day[0] == new_day[0]) / len(rows)
    p_windy = sum(1 for day in rows if day[1] == new_day[1]) / len(rows)
    scores[label] = prior * p_outlook * p_windy
    print(label, round(scores[label], 3))
print("predicted:", max(scores, key=scores.get))`,
              test: py`assert __rerun__(new_day=("cloudy", "no")).splitlines()[-1] == "predicted: yes", "Score from the data: a calm, cloudy day should predict yes"`,
            },
            {
              title: "Naive Bayes vs KNN",
              prompt: "Fit KNN (k = 5) and Gaussian naive Bayes. Print `knn` and `naive bayes` lines with each test accuracy rounded to 3, then `better:` and the name of the more accurate one.",
              starter: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB

# Fit both, print both, then the better one
`,
              solution: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB

scores = {
    "knn": KNeighborsClassifier(n_neighbors=5).fit(X_train, y_train).score(X_test, y_test),
    "naive bayes": GaussianNB().fit(X_train, y_train).score(X_test, y_test),
}
for name, score in scores.items():
    print(name, round(score, 3))
print("better:", max(scores, key=scores.get))`,
              test: CHECK.uses("GaussianNB(", "Fit a GaussianNB model"),
            },
            {
              title: "Confident mistakes",
              prompt: "Find the test events the model gets wrong. For each, print the true label and the probability the model gave its (wrong) prediction, with `round(..., 2)`, like `true 0, confidence 0.97`.",
              starter: py`${MAGIC_READY}
from sklearn.naive_bayes import GaussianNB

nb_model = GaussianNB().fit(X_train, y_train)

# Print each mistake with the model's confidence
`,
              solution: py`${MAGIC_READY}
from sklearn.naive_bayes import GaussianNB

nb_model = GaussianNB().fit(X_train, y_train)

proba = nb_model.predict_proba(X_test)
pred = nb_model.predict(X_test)
for i in np.flatnonzero(pred != y_test):
    print(f"true {y_test[i]}, confidence {round(proba[i, pred[i]], 2)}")`,
              test: CHECK.uses("predict_proba", "Use predict_proba for the confidence"),
            },
          ],
        },
      },
      {
        id: "logistic-regression",
        title: "Logistic regression",
        points: [
          "Logistic regression fits an S-shaped sigmoid, `1 / (1 + e^(-x))`, instead of a straight line, so its output is a probability between 0 and 1.",
          "Underneath, it models the log-odds `ln(p / (1 - p))` as a linear function of the features. A probability above 0.5 means the positive class.",
          "One feature is simple logistic regression; several features make multiple logistic regression.",
          "`LogisticRegression()` adds an L2 penalty by default, which keeps the weights small (`C` sets the strength: smaller `C` means a stronger penalty). The course gets about 77% on MAGIC: better than naive Bayes, below KNN.",
        ],
        practice: {
          beginner: [
            {
              title: "The sigmoid",
              prompt: "Write `sigmoid(x)` = `1 / (1 + math.exp(-x))` and print it for -2, 0 and 2, rounded to 3, one per line.",
              starter: py`
import math

# def sigmoid(x): ...
`,
              solution: py`
import math


def sigmoid(x):
    return 1 / (1 + math.exp(-x))


for x in (-2, 0, 2):
    print(round(sigmoid(x), 3))`,
              test: all(
                CHECK.defines("sigmoid"),
                py`assert abs(sigmoid(1) - 0.7311) < 1e-3, "sigmoid(1) should be about 0.731"`,
              ),
            },
            {
              title: "Fit logistic regression",
              prompt: "Fit `LogisticRegression()` on the training set as `lg_model` and print its test accuracy rounded to 3.",
              starter: py`${MAGIC_READY}
from sklearn.linear_model import LogisticRegression

# lg_model = ...
`,
              solution: py`${MAGIC_READY}
from sklearn.linear_model import LogisticRegression

lg_model = LogisticRegression().fit(X_train, y_train)
print(round(lg_model.score(X_test, y_test), 3))`,
              test: CHECK.model("lg_model", "LogisticRegression"),
            },
            {
              title: "Odds and log-odds",
              prompt: "For probability `p`, print the odds `p / (1 - p)` rounded to 2, then the log-odds `math.log(odds)` rounded to 3.",
              starter: py`
import math

p = 0.8

# odds = ...
`,
              solution: py`
import math

p = 0.8

odds = p / (1 - p)
print(round(odds, 2))
print(round(math.log(odds), 3))`,
              test: py`assert __rerun__(p=0.5) == "1.0\n0.0", "With p = 0.5 the odds are 1.0 and the log-odds 0.0"`,
            },
          ],
          intermediate: [
            {
              title: "Probabilities to classes",
              prompt: "Get the gamma probabilities with `lg_model.predict_proba(X_test)[:, 1]`, turn them into classes yourself with a 0.5 threshold (store them in `manual`), and print whether they equal `lg_model.predict(X_test)` with `np.array_equal`.",
              starter: py`${MAGIC_READY}
from sklearn.linear_model import LogisticRegression

lg_model = LogisticRegression().fit(X_train, y_train)

# manual = ...
`,
              solution: py`${MAGIC_READY}
from sklearn.linear_model import LogisticRegression

lg_model = LogisticRegression().fit(X_train, y_train)

proba = lg_model.predict_proba(X_test)[:, 1]
manual = (proba > 0.5).astype(int)
print(np.array_equal(manual, lg_model.predict(X_test)))`,
              test: py`assert np.array_equal(manual, lg_model.predict(X_test)), "manual should be the 0/1 classes from the probabilities"`,
            },
            {
              title: "Which features matter?",
              prompt: "Print each feature name (`df.columns[:-1]`) with its weight from `lg_model.coef_[0]`, rounded to 2, one per line. A positive weight pushes towards gamma.",
              starter: py`${MAGIC_READY}
from sklearn.linear_model import LogisticRegression

lg_model = LogisticRegression().fit(X_train, y_train)

# Print each feature with its weight
`,
              solution: py`${MAGIC_READY}
from sklearn.linear_model import LogisticRegression

lg_model = LogisticRegression().fit(X_train, y_train)

for name, weight in zip(df.columns[:-1], lg_model.coef_[0]):
    print(name, round(weight, 2))`,
              test: CHECK.uses("coef_", "Read the weights from lg_model.coef_"),
            },
            {
              title: "Regularisation strength",
              prompt: "Fit `LogisticRegression(C=c)` for C = 0.01, 1 and 100, and print each C with its validation accuracy rounded to 3. A small C forces small weights.",
              starter: py`${MAGIC_READY}
from sklearn.linear_model import LogisticRegression

# for c in (0.01, 1, 100): ...
`,
              solution: py`${MAGIC_READY}
from sklearn.linear_model import LogisticRegression

for c in (0.01, 1, 100):
    model = LogisticRegression(C=c).fit(X_train, y_train)
    print(c, round(model.score(X_valid, y_valid), 3))`,
              test: CHECK.uses("X_valid", "Score on the validation set"),
            },
          ],
          advanced: [
            {
              title: "Probabilities by hand",
              prompt: "Compute the gamma probabilities yourself from the weights: the sigmoid of `X_test @ lg_model.coef_[0] + lg_model.intercept_[0]`. Store them in `probs` and print the first 5 rounded to 3. They equal `predict_proba`.",
              starter: py`${MAGIC_READY}
from sklearn.linear_model import LogisticRegression

lg_model = LogisticRegression().fit(X_train, y_train)

# probs = ...
`,
              solution: py`${MAGIC_READY}
from sklearn.linear_model import LogisticRegression

lg_model = LogisticRegression().fit(X_train, y_train)

z = X_test @ lg_model.coef_[0] + lg_model.intercept_[0]
probs = 1 / (1 + np.exp(-z))
print(probs[:5].round(3))`,
              test: all(
                CHECK.avoids("predict_proba", "Compute it from coef_ and intercept_ yourself"),
                py`assert np.allclose(probs, lg_model.predict_proba(X_test)[:, 1]), "probs should equal the model's gamma probabilities"`,
              ),
            },
            {
              title: "Move the threshold",
              prompt: "Raising the threshold makes the model more careful about calling something a gamma. For thresholds 0.5 and 0.8, print the threshold, how many test events are predicted gamma, and the gamma precision (`precision_score`) rounded to 3.",
              starter: py`${MAGIC_READY}
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import precision_score

lg_model = LogisticRegression().fit(X_train, y_train)

# for threshold in (0.5, 0.8): ...
`,
              solution: py`${MAGIC_READY}
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import precision_score

lg_model = LogisticRegression().fit(X_train, y_train)

proba = lg_model.predict_proba(X_test)[:, 1]
for threshold in (0.5, 0.8):
    pred = (proba > threshold).astype(int)
    print(threshold, pred.sum(), round(precision_score(y_test, pred), 3))`,
              test: CHECK.uses("precision_score(", "Use precision_score"),
            },
            {
              title: "A brand-new event",
              prompt: "A new event arrives: fLength 30, fWidth 12, fSize 2.6, fAlpha 8, fDist 150. Put it in a one-row DataFrame with the feature columns, scale it with the same `scaler`, then print the gamma probability rounded to 3 and the predicted class.",
              starter: py`${MAGIC_READY}
from sklearn.linear_model import LogisticRegression

lg_model = LogisticRegression().fit(X_train, y_train)

# event = pd.DataFrame(...)
`,
              solution: py`${MAGIC_READY}
from sklearn.linear_model import LogisticRegression

lg_model = LogisticRegression().fit(X_train, y_train)

event = pd.DataFrame([[30, 12, 2.6, 8, 150]], columns=df.columns[:-1])
x = scaler.transform(event)
print(round(lg_model.predict_proba(x)[0, 1], 3))
print(lg_model.predict(x)[0])`,
              test: CHECK.uses("scaler.transform", "Scale the event with the same scaler"),
            },
          ],
        },
      },
      {
        id: "svm",
        title: "Support vector machines",
        points: [
          "An SVM finds the line (in 2-D) or hyperplane (in more dimensions) that separates two classes with the widest margin. The points on the edge of the margin are the support vectors.",
          "A point is classified by the side it falls on: the sign of `w · x + b`.",
          "SVMs are sensitive to outliers, because one point near the boundary can move the margin.",
          "The kernel trick: when no straight line separates the classes, map the data to more dimensions (for example `x → (x, x²)`) where one does. `SVC()` uses the RBF kernel by default.",
          "In the course the SVM is the best of the classic models on MAGIC, at about 87% accuracy.",
        ],
        practice: {
          beginner: [
            {
              title: "Fit an SVM",
              prompt: "Fit `SVC()` on the training set as `svm_model` and print its test accuracy rounded to 3.",
              starter: py`${MAGIC_READY}
from sklearn.svm import SVC

# svm_model = ...
`,
              solution: py`${MAGIC_READY}
from sklearn.svm import SVC

svm_model = SVC().fit(X_train, y_train)
print(round(svm_model.score(X_test, y_test), 3))`,
              test: CHECK.model("svm_model", "SVC"),
            },
            {
              title: "Which side of the line?",
              prompt: "A linear classifier puts point `x` on side `+1` when `w · x + b` is positive and `-1` otherwise. Print each point with its side, like `(1, 0) +1`.",
              starter: py`
w = (2, -1)
b = -1
points = [(1, 0), (0, 2), (3, 4), (1, 1)]

# for point in points: ...
`,
              solution: py`
w = (2, -1)
b = -1
points = [(1, 0), (0, 2), (3, 4), (1, 1)]

for point in points:
    score = w[0] * point[0] + w[1] * point[1] + b
    print(point, "+1" if score > 0 else "-1")`,
              test: py`assert __rerun__(b=-10).split("\n") == [f"{p} -1" for p in points], "Compute each side from w and b"`,
            },
            {
              title: "The kernel trick",
              prompt: "Class 0 sits in the middle of the line, so no single cut separates the classes. Map each x to `(x, x ** 2)` and print the new points as a list. Then print whether every class-1 point has `x ** 2` above 2 and every class-0 point below 2: in 2-D a straight line now splits them.",
              starter: py`
xs = [-3, -2, -1, 0, 1, 2, 3]
labels = [1, 1, 0, 0, 0, 1, 1]

# mapped = ...
`,
              solution: py`
xs = [-3, -2, -1, 0, 1, 2, 3]
labels = [1, 1, 0, 0, 0, 1, 1]

mapped = [(x, x ** 2) for x in xs]
print(mapped)
print(all((x2 > 2) == (label == 1) for (x, x2), label in zip(mapped, labels)))`,
              test: py`assert mapped == [(x, x ** 2) for x in xs], "mapped should hold (x, x ** 2) for every x"`,
            },
          ],
          intermediate: [
            {
              title: "Report for the SVM",
              prompt: "Print the classification report for the SVM's test predictions and compare it with KNN's.",
              starter: py`${MAGIC_READY}
from sklearn.svm import SVC
from sklearn.metrics import classification_report

svm_model = SVC().fit(X_train, y_train)

# Print the report
`,
              solution: py`${MAGIC_READY}
from sklearn.svm import SVC
from sklearn.metrics import classification_report

svm_model = SVC().fit(X_train, y_train)

print(classification_report(y_test, svm_model.predict(X_test)))`,
              test: CHECK.uses("classification_report(", "Use classification_report"),
            },
            {
              title: "Count the support vectors",
              prompt: "Only the support vectors decide the boundary. Print `svm_model.n_support_` (support vectors per class), then their total.",
              starter: py`${MAGIC_READY}
from sklearn.svm import SVC

svm_model = SVC().fit(X_train, y_train)

# Print the support vectors per class, then the total
`,
              solution: py`${MAGIC_READY}
from sklearn.svm import SVC

svm_model = SVC().fit(X_train, y_train)

print(svm_model.n_support_)
print(svm_model.n_support_.sum())`,
              test: CHECK.uses("n_support_", "Use svm_model.n_support_"),
            },
            {
              title: "Linear or RBF?",
              prompt: "Fit `SVC(kernel='linear')` and `SVC(kernel='rbf')` and print each kernel name with its validation accuracy rounded to 3.",
              starter: py`${MAGIC_READY}
from sklearn.svm import SVC

# for kernel in ("linear", "rbf"): ...
`,
              solution: py`${MAGIC_READY}
from sklearn.svm import SVC

for kernel in ("linear", "rbf"):
    model = SVC(kernel=kernel).fit(X_train, y_train)
    print(kernel, round(model.score(X_valid, y_valid), 3))`,
              test: CHECK.uses("X_valid", "Score on the validation set"),
            },
          ],
          advanced: [
            {
              title: "The width of the margin",
              prompt: "Fit `SVC(kernel='linear', C=1000)` (a large C means a hard margin) on this tiny dataset as `model`. The margin is `2 / ||w||` with `w = model.coef_[0]`. Print `w` rounded to 2, the margin (`np.linalg.norm`) rounded to 3, then `model.support_vectors_`.",
              starter: py`
import numpy as np
from sklearn.svm import SVC

X = np.array([[1, 1], [2, 1], [1, 2], [4, 4], [5, 4], [4, 5]])
y = np.array([0, 0, 0, 1, 1, 1])

# model = ...
`,
              solution: py`
import numpy as np
from sklearn.svm import SVC

X = np.array([[1, 1], [2, 1], [1, 2], [4, 4], [5, 4], [4, 5]])
y = np.array([0, 0, 0, 1, 1, 1])

model = SVC(kernel="linear", C=1000).fit(X, y)
w = model.coef_[0]
print(w.round(2))
print(round(2 / np.linalg.norm(w), 3))
print(model.support_vectors_)`,
              test: CHECK.model("model", "SVC"),
            },
            {
              title: "Compare the four models",
              prompt: "Put KNN (k = 5), Gaussian naive Bayes, logistic regression and `SVC()` in a dict `{name: model}`. In one loop, fit each and print its name with its test accuracy rounded to 3; then print `best:` and the best model's name.",
              starter: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC

# models = {"knn": ..., ...}
`,
              solution: py`${MAGIC_READY}
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC

models = {
    "knn": KNeighborsClassifier(n_neighbors=5),
    "naive bayes": GaussianNB(),
    "logistic regression": LogisticRegression(),
    "svm": SVC(),
}
scores = {}
for name, model in models.items():
    scores[name] = model.fit(X_train, y_train).score(X_test, y_test)
    print(name, round(scores[name], 3))
print("best:", max(scores, key=scores.get))`,
              test: py`assert isinstance(models, dict) and len(models) == 4, "Put the four models in a dict called models"`,
            },
            {
              title: "Why scaling matters",
              prompt: "Train `SVC()` on the unscaled features (`train.iloc[:, :-1]`, scored on `test.iloc[:, :-1]`) and on the scaled ones. Print `unscaled` and `scaled` lines with each test accuracy rounded to 3.",
              starter: py`${MAGIC_READY}
from sklearn.svm import SVC

# Compare unscaled and scaled
`,
              solution: py`${MAGIC_READY}
from sklearn.svm import SVC

raw = SVC().fit(train.iloc[:, :-1], y_train)
print("unscaled", round(raw.score(test.iloc[:, :-1], y_test), 3))
scaled = SVC().fit(X_train, y_train)
print("scaled", round(scaled.score(X_test, y_test), 3))`,
              test: CHECK.uses("iloc", "Train one model on the unscaled columns"),
            },
          ],
        },
      },
      {
        id: "neural-networks",
        title: "Neural networks",
        points: [
          "A neuron multiplies each input by a weight, adds them up with a bias, and passes the sum through an activation function. Layers of neurons feed into each other.",
          "Without a non-linear activation (sigmoid, tanh, ReLU `max(0, x)`), stacked layers collapse into a single linear model.",
          "Training: compute the loss, use backpropagation to get each weight's gradient, then step against it with `w = w - learning_rate * gradient` (gradient descent). An epoch is one pass over the training data.",
          "The course builds the network in TensorFlow/Keras: `Dense(32, activation='relu')` layers with `Dropout`, a sigmoid output, the Adam optimizer and binary cross-entropy, then grid-searches nodes, dropout, learning rate and batch size, keeping the lowest validation loss.",
          "TensorFlow doesn't run in the browser, so here scikit-learn's `MLPClassifier(hidden_layer_sizes=(32, 32))` plays its part: the same ReLU layers and Adam optimizer.",
        ],
        practice: {
          beginner: [
            {
              title: "One neuron",
              prompt: "Compute the neuron's weighted sum plus bias, then apply ReLU (`max(0, total)`). Print the sum rounded to 2, then the output rounded to 2.",
              starter: py`
inputs = [0.5, -1.2, 3.0]
weights = [0.8, 0.1, -0.4]
bias = 1.5

# total = ...
`,
              solution: py`
inputs = [0.5, -1.2, 3.0]
weights = [0.8, 0.1, -0.4]
bias = 1.5

total = sum(x * w for x, w in zip(inputs, weights)) + bias
print(round(total, 2))
print(round(max(0, total), 2))`,
              test: py`assert __rerun__(bias=-5).split("\n")[-1] in ("0", "0.0"), "ReLU should turn a negative sum into 0"`,
            },
            {
              title: "Activation functions",
              prompt: "Print three arrays, one per line: ReLU (`np.maximum(0, values)`), sigmoid and tanh (`np.tanh`) of `values`, each rounded to 3.",
              starter: py`
import numpy as np

values = np.array([-2.0, 0.0, 1.5])

# Print ReLU, sigmoid and tanh
`,
              solution: py`
import numpy as np

values = np.array([-2.0, 0.0, 1.5])

print(np.maximum(0, values).round(3))
print((1 / (1 + np.exp(-values))).round(3))
print(np.tanh(values).round(3))`,
              test: CHECK.uses("tanh", "Use np.tanh for the third line"),
            },
            {
              title: "A small network",
              prompt: "Fit `MLPClassifier(hidden_layer_sizes=(32, 32), max_iter=1000, random_state=0)` (two ReLU layers of 32 like the course's) as `nn_model`, and print its test accuracy rounded to 3.",
              starter: py`${MAGIC_READY}
from sklearn.neural_network import MLPClassifier

# nn_model = ...
`,
              solution: py`${MAGIC_READY}
from sklearn.neural_network import MLPClassifier

nn_model = MLPClassifier(hidden_layer_sizes=(32, 32), max_iter=1000, random_state=0)
nn_model.fit(X_train, y_train)
print(round(nn_model.score(X_test, y_test), 3))`,
              test: all(
                CHECK.model("nn_model", "MLPClassifier"),
                py`assert nn_model.hidden_layer_sizes == (32, 32), "Use two hidden layers of 32"`,
              ),
            },
          ],
          intermediate: [
            {
              title: "Gradient descent",
              prompt: "Minimise `loss(w) = (w - 3) ** 2`, whose gradient is `2 * (w - 3)`. Start at `w = 0` and take 25 steps of `w = w - learning_rate * gradient`, printing `w` rounded to 3 after every 5th step.",
              starter: py`
w = 0
learning_rate = 0.1

# for step in range(1, 26): ...
`,
              solution: py`
w = 0
learning_rate = 0.1

for step in range(1, 26):
    w = w - learning_rate * 2 * (w - 3)
    if step % 5 == 0:
        print(round(w, 3))`,
              test: py`assert __rerun__(learning_rate=0.5).split() == ["3.0"] * 5, "With learning_rate 0.5 it should jump straight to 3.0"`,
            },
            {
              title: "A layer with NumPy",
              prompt: "A dense layer computes `X @ W + b` for every sample at once, then applies ReLU. Print the layer's output (3 samples × 3 neurons) rounded to 2.",
              starter: py`
import numpy as np

X = np.array([[1.0, 2.0], [0.5, -1.0], [-1.5, 0.5]])
W = np.array([[0.2, -0.5, 1.0], [0.4, 0.3, -0.2]])
b = np.array([0.1, 0.0, -0.3])

# Print the layer's output
`,
              solution: py`
import numpy as np

X = np.array([[1.0, 2.0], [0.5, -1.0], [-1.5, 0.5]])
W = np.array([[0.2, -0.5, 1.0], [0.4, 0.3, -0.2]])
b = np.array([0.1, 0.0, -0.3])

print(np.maximum(0, X @ W + b).round(2))`,
              test: CHECK.uses("@", "Multiply with the @ operator"),
            },
            {
              title: "Watch the loss fall",
              prompt: "Like the course's loss plots, check training progress: print how many epochs `nn_model` ran (`n_iter_`), then the first and last values of `nn_model.loss_curve_`, each rounded to 3.",
              starter: py`${MAGIC_READY}
from sklearn.neural_network import MLPClassifier

nn_model = MLPClassifier(hidden_layer_sizes=(32, 32), max_iter=1000, random_state=0)
nn_model.fit(X_train, y_train)

# Print the epochs, the first loss and the last loss
`,
              solution: py`${MAGIC_READY}
from sklearn.neural_network import MLPClassifier

nn_model = MLPClassifier(hidden_layer_sizes=(32, 32), max_iter=1000, random_state=0)
nn_model.fit(X_train, y_train)

print(nn_model.n_iter_)
print(round(nn_model.loss_curve_[0], 3))
print(round(nn_model.loss_curve_[-1], 3))`,
              test: CHECK.uses("loss_curve_", "Read nn_model.loss_curve_"),
            },
          ],
          advanced: [
            {
              title: "Train a neuron",
              prompt: "Train one sigmoid neuron with NumPy. Start with `w = np.zeros(5)` and `b = 0.0`, then repeat 300 times: `p = 1 / (1 + np.exp(-(X_train @ w + b)))`, `w -= 0.5 * X_train.T @ (p - y_train) / len(y_train)` and `b -= 0.5 * np.mean(p - y_train)`. Print the final training binary cross-entropy and the test accuracy (0.5 threshold), each rounded to 3.",
              starter: py`${MAGIC_READY}
w = np.zeros(5)
b = 0.0

# for epoch in range(300): ...
`,
              solution: py`${MAGIC_READY}
w = np.zeros(5)
b = 0.0

for epoch in range(300):
    p = 1 / (1 + np.exp(-(X_train @ w + b)))
    w -= 0.5 * X_train.T @ (p - y_train) / len(y_train)
    b -= 0.5 * np.mean(p - y_train)

p = 1 / (1 + np.exp(-(X_train @ w + b)))
loss = -np.mean(y_train * np.log(p) + (1 - y_train) * np.log(1 - p))
print(round(loss, 3))
test_pred = (1 / (1 + np.exp(-(X_test @ w + b))) > 0.5).astype(int)
print(round((test_pred == y_test).mean(), 3))`,
              test: py`assert w.shape == (5,) and np.abs(w).sum() > 0, "Train w, one weight per feature"`,
            },
            {
              title: "Grid search",
              prompt: "Like the course, try every combination of nodes (16, 32) and learning rate (0.01, 0.005) with `MLPClassifier(hidden_layer_sizes=(nodes, nodes), learning_rate_init=lr, max_iter=1000, random_state=0)`. Print each `nodes lr` pair with its validation accuracy rounded to 3, then `best:` with the best pair (the first one on a tie) and `test:` with its test accuracy rounded to 3.",
              starter: py`${MAGIC_READY}
from sklearn.neural_network import MLPClassifier

# for nodes in (16, 32): for lr in (0.01, 0.005): ...
`,
              solution: py`${MAGIC_READY}
from sklearn.neural_network import MLPClassifier

best, best_score, best_model = None, -1, None
for nodes in (16, 32):
    for lr in (0.01, 0.005):
        model = MLPClassifier(hidden_layer_sizes=(nodes, nodes), learning_rate_init=lr,
                              max_iter=1000, random_state=0).fit(X_train, y_train)
        score = model.score(X_valid, y_valid)
        print(nodes, lr, round(score, 3))
        if score > best_score:
            best, best_score, best_model = (nodes, lr), score, model
print("best:", *best)
print("test:", round(best_model.score(X_test, y_test), 3))`,
              test: CHECK.uses("X_valid", "Pick the best combination on the validation set"),
            },
            {
              title: "Early stopping",
              prompt: "`MLPClassifier(..., early_stopping=True, validation_fraction=0.2)` holds back 20% of the training data and stops when its score stops improving, like the course's `validation_split=0.2`. Fit one with `hidden_layer_sizes=(32, 32), max_iter=1000, random_state=0` and print `n_iter_`, `best_validation_score_` rounded to 3, and the test accuracy rounded to 3.",
              starter: py`${MAGIC_READY}
from sklearn.neural_network import MLPClassifier

# nn_model = MLPClassifier(..., early_stopping=True, validation_fraction=0.2)
`,
              solution: py`${MAGIC_READY}
from sklearn.neural_network import MLPClassifier

nn_model = MLPClassifier(hidden_layer_sizes=(32, 32), max_iter=1000, random_state=0,
                         early_stopping=True, validation_fraction=0.2)
nn_model.fit(X_train, y_train)
print(nn_model.n_iter_)
print(round(nn_model.best_validation_score_, 3))
print(round(nn_model.score(X_test, y_test), 3))`,
              test: py`assert nn_model.early_stopping, "Turn on early_stopping"`,
            },
          ],
        },
      },
    ],
  },
  {
    id: "ml-regression",
    title: "Regression",
    concepts: [
      {
        id: "linear-regression",
        title: "Linear regression",
        points: [
          "Linear regression fits a line `ŷ = b0 + b1·x` through the data. With several features it's `ŷ = b0 + b1·x1 + b2·x2 + ...` (multiple linear regression).",
          "A residual (error) is `y - ŷ`, the vertical distance from a point to the line. The best-fit line makes the sum of squared residuals as small as possible.",
          "Its assumptions: a linear relationship, independent samples, normally distributed residuals, and homoscedasticity (residuals spread evenly along the line).",
          "Metrics: MAE (mean absolute error, in the label's units), MSE (mean squared error, punishes big misses), RMSE (the square root of MSE, back in the label's units) and R² (`1 - RSS / TSS`: the share of variance explained; 1 is perfect, 0 is no better than predicting the mean).",
        ],
        practice: {
          beginner: [
            {
              title: "Residuals",
              prompt: "Print the residuals `y - ŷ` for these bike counts as a list.",
              starter: py`
y = [520, 610, 480, 700]
y_hat = [500, 640, 470, 690]

# residuals = ...
`,
              solution: py`
y = [520, 610, 480, 700]
y_hat = [500, 640, 470, 690]

residuals = [actual - predicted for actual, predicted in zip(y, y_hat)]
print(residuals)`,
              test: py`assert __rerun__(y_hat=[520, 610, 480, 700]) == "[0, 0, 0, 0]", "Perfect predictions should leave residuals of 0"`,
            },
            {
              title: "Predict with a line",
              prompt: "This line was fitted to noon rentals: `bikes = b0 + b1 * temperature`. Print the predicted bikes for each temperature, one per line.",
              starter: py`
b0 = 330.0
b1 = 28.5
temperatures = [-5, 0, 10, 25]

# for t in temperatures: ...
`,
              solution: py`
b0 = 330.0
b1 = 28.5
temperatures = [-5, 0, 10, 25]

for t in temperatures:
    print(b0 + b1 * t)`,
              test: py`assert __rerun__(b1=0.0).split() == ["330.0"] * 4, "Use b0 and b1 from the variables"`,
            },
            {
              title: "MAE, MSE and RMSE",
              prompt: "Print the MAE, the MSE and the RMSE of `y_hat`, each rounded to 2, one per line.",
              starter: py`
import math

y = [520, 610, 480, 700]
y_hat = [500, 640, 470, 690]

# mae = ..., mse = ..., rmse = ...
`,
              solution: py`
import math

y = [520, 610, 480, 700]
y_hat = [500, 640, 470, 690]

errors = [actual - predicted for actual, predicted in zip(y, y_hat)]
mae = sum(abs(e) for e in errors) / len(errors)
mse = sum(e ** 2 for e in errors) / len(errors)
rmse = math.sqrt(mse)
print(round(mae, 2))
print(round(mse, 2))
print(round(rmse, 2))`,
              test: py`assert __rerun__(y_hat=[520, 610, 480, 700]).split() == ["0.0"] * 3, "Perfect predictions should give 0.0 for all three"`,
            },
          ],
          intermediate: [
            {
              title: "R² by hand",
              prompt: "R² = 1 - RSS / TSS, where RSS sums the squared residuals and TSS sums the squared distances of `y` from its mean. Print R² rounded to 3.",
              starter: py`
y = [520, 610, 480, 700]
y_hat = [500, 640, 470, 690]

# rss = ..., tss = ...
`,
              solution: py`
y = [520, 610, 480, 700]
y_hat = [500, 640, 470, 690]

mean = sum(y) / len(y)
rss = sum((actual - predicted) ** 2 for actual, predicted in zip(y, y_hat))
tss = sum((actual - mean) ** 2 for actual in y)
print(round(1 - rss / tss, 3))`,
              test: py`assert __rerun__(y_hat=[577.5] * 4) == "0.0", "Predicting the mean every time should give R² 0.0"`,
            },
            {
              title: "Fit a line by hand",
              prompt: "The least-squares line has slope `sum((x - x̄) * (y - ȳ)) / sum((x - x̄) ** 2)` and intercept `ȳ - slope * x̄`. Print the slope, then the intercept, each rounded to 2.",
              starter: py`
x = [2, 8, 15, 22, 30]
y = [380, 560, 750, 980, 1200]

# slope = ..., intercept = ...
`,
              solution: py`
x = [2, 8, 15, 22, 30]
y = [380, 560, 750, 980, 1200]

x_mean = sum(x) / len(x)
y_mean = sum(y) / len(y)
slope = sum((a - x_mean) * (b - y_mean) for a, b in zip(x, y)) / sum((a - x_mean) ** 2 for a in x)
intercept = y_mean - slope * x_mean
print(round(slope, 2))
print(round(intercept, 2))`,
              test: py`assert __rerun__(y=[5, 17, 31, 45, 61]).split() == ["2.0", "1.0"], "For y = 2x + 1 the slope should be 2.0 and the intercept 1.0"`,
            },
            {
              title: "Compare candidate lines",
              prompt: "Each line in `lines` is `(b0, b1)`. Print every line's name with its MSE on the data rounded to 1, then `best:` and the name of the line with the lowest MSE. Training picks the line the same way.",
              starter: py`
x = [2, 8, 15, 22, 30]
y = [380, 560, 750, 980, 1200]
lines = {"steep": (300, 32), "flat": (500, 20), "middle": (320, 29)}

# for name, (b0, b1) in lines.items(): ...
`,
              solution: py`
x = [2, 8, 15, 22, 30]
y = [380, 560, 750, 980, 1200]
lines = {"steep": (300, 32), "flat": (500, 20), "middle": (320, 29)}

mses = {}
for name, (b0, b1) in lines.items():
    mses[name] = sum((b - (b0 + b1 * a)) ** 2 for a, b in zip(x, y)) / len(x)
    print(name, round(mses[name], 1))
print("best:", min(mses, key=mses.get))`,
              test: py`assert __rerun__(lines={"zero": (0, 0), "good": (320, 29)}).split("\n")[-1] == "best: good", "Pick the line with the lowest MSE"`,
            },
          ],
          advanced: [
            {
              title: "A metrics function",
              prompt: "Write `regression_metrics(y, y_hat)` that returns a dict with `mae`, `mse`, `rmse` and `r2`, using NumPy. Print it for the bike example with every value rounded to 3: `{name: round(value, 3) for ...}`.",
              starter: py`
import numpy as np

y = np.array([520, 610, 480, 700])
y_hat = np.array([500, 640, 470, 690])

# def regression_metrics(y, y_hat): ...
`,
              solution: py`
import numpy as np

y = np.array([520, 610, 480, 700])
y_hat = np.array([500, 640, 470, 690])


def regression_metrics(y, y_hat):
    errors = y - y_hat
    mse = np.mean(errors ** 2)
    return {
        "mae": np.mean(np.abs(errors)),
        "mse": mse,
        "rmse": np.sqrt(mse),
        "r2": 1 - np.sum(errors ** 2) / np.sum((y - y.mean()) ** 2),
    }


print({name: round(value, 3) for name, value in regression_metrics(y, y_hat).items()})`,
              test: all(
                CHECK.defines("regression_metrics"),
                py`
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
_y, _p = np.array([3.0, 5.0, 2.5, 7.0]), np.array([2.5, 5.0, 4.0, 8.0])
_m = regression_metrics(_y, _p)
assert abs(_m["mae"] - mean_absolute_error(_y, _p)) < 1e-9, "mae is off"
assert abs(_m["mse"] - mean_squared_error(_y, _p)) < 1e-9, "mse is off"
assert abs(_m["rmse"] - mean_squared_error(_y, _p) ** 0.5) < 1e-9, "rmse is off"
assert abs(_m["r2"] - r2_score(_y, _p)) < 1e-9, "r2 is off"`,
              ),
            },
            {
              title: "Solve a multiple regression",
              prompt: "Find `b0`, `b1` (temperature) and `b2` (humidity) for these days. Build `X` from a column of ones, `temp` and `humidity` (`np.column_stack`), solve with `np.linalg.lstsq(X, bikes, rcond=None)[0]` and print the coefficients rounded to 2.",
              starter: py`
import numpy as np

temp = np.array([5, 12, 18, 25, 30, 8])
humidity = np.array([80, 60, 55, 40, 35, 70])
bikes = np.array([185, 420, 585, 805, 945, 290])

# X = ...
`,
              solution: py`
import numpy as np

temp = np.array([5, 12, 18, 25, 30, 8])
humidity = np.array([80, 60, 55, 40, 35, 70])
bikes = np.array([185, 420, 585, 805, 945, 290])

X = np.column_stack((np.ones(len(temp)), temp, humidity))
coefficients = np.linalg.lstsq(X, bikes, rcond=None)[0]
print(coefficients.round(2))`,
              test: py`assert X.shape == (6, 3), "X should have a column of ones, temp and humidity"`,
            },
            {
              title: "One outlier moves the line",
              prompt: "Squared errors make the line chase outliers. Print the slope of `np.polyfit(x, y, 1)` rounded to 2, then add the point x = 35, y = 300 with `np.append` and print the new slope rounded to 2.",
              starter: py`
import numpy as np

x = np.array([2, 8, 15, 22, 30])
y = np.array([380, 560, 750, 980, 1200])

# slope, intercept = np.polyfit(x, y, 1)
`,
              solution: py`
import numpy as np

x = np.array([2, 8, 15, 22, 30])
y = np.array([380, 560, 750, 980, 1200])

slope, intercept = np.polyfit(x, y, 1)
print(round(slope, 2))
x = np.append(x, 35)
y = np.append(y, 300)
slope, intercept = np.polyfit(x, y, 1)
print(round(slope, 2))`,
              test: CHECK.uses("polyfit", "Fit the lines with np.polyfit"),
            },
          ],
        },
      },
      {
        id: "bike-regression",
        title: "Bike rentals with linear regression",
        points: [
          "The course predicts Seoul's hourly bike rentals. It drops columns it won't use (date, holiday, seasons), turns `functional` Yes/No into 1/0, and keeps a single hour (noon) to keep the example simple.",
          "Scatter plots of each feature against the bike count show a clear relationship with temperature; wind, visibility and functional are dropped.",
          "`LinearRegression().fit(X, y)` learns `coef_` (one slope per feature) and `intercept_`; `.score(X_test, y_test)` returns R².",
          "With temperature alone the course gets R² ≈ 0.38; with all features, about 0.52. More relevant features usually help.",
          "scikit-learn wants a 2-D `X`, even for one feature: `df[['temp']]` or `.reshape(-1, 1)`.",
        ],
        practice: {
          beginner: [
            {
              title: "Clean the columns",
              prompt: "Turn `functional` into 1 for `Yes` and 0 otherwise, keep only the noon rows (`hour == 12`) and drop the `hour` column. Print the number of rows, then `df.columns.tolist()`.",
              starter: py`${BIKES_SETUP}
# Convert functional, keep noon, drop hour
`,
              solution: py`${BIKES_SETUP}
df["functional"] = (df["functional"] == "Yes").astype(int)
df = df[df["hour"] == 12].drop(columns="hour")
print(len(df))
print(df.columns.tolist())`,
              test: py`
assert df["functional"].isin([0, 1]).all(), "functional should hold only 0 and 1"
assert "hour" not in df.columns, "Drop the hour column"`,
            },
            {
              title: "What moves the bike count?",
              prompt: "The course plots each feature against the bike count. Print the correlations instead: `df.corr()['bike_count']` without the `bike_count` row itself, sorted from highest to lowest and rounded to 2.",
              starter: py`${BIKES_SETUP}
# From the last exercise
df["functional"] = (df["functional"] == "Yes").astype(int)
df = df[df["hour"] == 12].drop(columns="hour")

# Print each feature's correlation with bike_count
`,
              solution: py`${BIKES_SETUP}
# From the last exercise
df["functional"] = (df["functional"] == "Yes").astype(int)
df = df[df["hour"] == 12].drop(columns="hour")

correlations = df.corr()["bike_count"].drop("bike_count")
print(correlations.sort_values(ascending=False).round(2))`,
              test: CHECK.uses("corr(", "Use df.corr()"),
            },
            {
              title: "Temperature only",
              prompt: "Fit `LinearRegression()` on temperature alone (`train[['temp']]`, a 2-D table) to predict `train['bike_count']`, as `temp_reg`. Print `temp_reg.coef_.round(2)`, then `round(temp_reg.intercept_, 2)`, then the test R² (`.score`) rounded to 3.",
              starter: py`${BIKES_READY}
from sklearn.linear_model import LinearRegression

# temp_reg = ...
`,
              solution: py`${BIKES_READY}
from sklearn.linear_model import LinearRegression

temp_reg = LinearRegression().fit(train[["temp"]], train["bike_count"])
print(temp_reg.coef_.round(2))
print(round(temp_reg.intercept_, 2))
print(round(temp_reg.score(test[["temp"]], test["bike_count"]), 3))`,
              test: all(
                CHECK.model("temp_reg", "LinearRegression"),
                py`assert temp_reg.coef_.shape == (1,), "Fit on temperature alone"`,
              ),
            },
          ],
          intermediate: [
            {
              title: "Predict a warm day",
              prompt: "Predict noon rentals at 25°C and at 0°C with `temp_reg`. Pass a DataFrame with a `temp` column, `pd.DataFrame({'temp': [25, 0]})`, and print the predictions rounded to whole bikes with `.round()`.",
              starter: py`${BIKES_READY}
from sklearn.linear_model import LinearRegression

temp_reg = LinearRegression().fit(train[["temp"]], train["bike_count"])

# Predict 25°C and 0°C
`,
              solution: py`${BIKES_READY}
from sklearn.linear_model import LinearRegression

temp_reg = LinearRegression().fit(train[["temp"]], train["bike_count"])

print(temp_reg.predict(pd.DataFrame({"temp": [25, 0]})).round())`,
              test: CHECK.uses("predict(", "Use temp_reg.predict"),
            },
            {
              title: "All the features",
              prompt: "Fit `all_reg` on every column of `train` except `bike_count` (multiple linear regression). Print `temp only` and `all features` lines with each model's test R² rounded to 3.",
              starter: py`${BIKES_READY}
from sklearn.linear_model import LinearRegression

temp_reg = LinearRegression().fit(train[["temp"]], train["bike_count"])

# all_reg = ...
`,
              solution: py`${BIKES_READY}
from sklearn.linear_model import LinearRegression

temp_reg = LinearRegression().fit(train[["temp"]], train["bike_count"])

features = [c for c in train.columns if c != "bike_count"]
all_reg = LinearRegression().fit(train[features], train["bike_count"])
print("temp only", round(temp_reg.score(test[["temp"]], test["bike_count"]), 3))
print("all features", round(all_reg.score(test[features], test["bike_count"]), 3))`,
              test: all(
                CHECK.model("all_reg", "LinearRegression"),
                py`assert all_reg.coef_.shape == (6,), "Fit on all six features"`,
              ),
            },
            {
              title: "The get_xy helper",
              prompt: "Write the course's `get_xy(dataframe, y_label, x_labels=None)`: `X` comes from the `x_labels` columns (every column except `y_label` when it's None), `y` is the label as a column (`reshape(-1, 1)`), and it returns `data, X, y` with `data = np.hstack((X, y))`. Print the three shapes on one line for `get_xy(train, 'bike_count', x_labels=['temp'])`, then for `get_xy(train, 'bike_count')`.",
              starter: py`${BIKES_READY}
# def get_xy(dataframe, y_label, x_labels=None): ...
`,
              solution: py`${BIKES_READY}

def get_xy(dataframe, y_label, x_labels=None):
    if x_labels is None:
        x_labels = [c for c in dataframe.columns if c != y_label]
    X = dataframe[x_labels].values
    y = dataframe[y_label].values.reshape(-1, 1)
    data = np.hstack((X, y))
    return data, X, y


data, X, y = get_xy(train, "bike_count", x_labels=["temp"])
print(data.shape, X.shape, y.shape)
data, X, y = get_xy(train, "bike_count")
print(data.shape, X.shape, y.shape)`,
              test: all(
                CHECK.defines("get_xy"),
                py`assert get_xy(test, "bike_count", ["temp", "rain"])[1].shape == (40, 2), "X should have one column per x_label"`,
              ),
            },
          ],
          advanced: [
            {
              title: "Choose features with validation",
              prompt: "Compare three feature sets on the validation set: `['temp']`, `['temp', 'humidity']` and all six features. Print each set's size and validation R² rounded to 3 (like `1 0.6`), then `test R2:` with the test R² of the best set, rounded to 3.",
              starter: py`${BIKES_READY}
from sklearn.linear_model import LinearRegression

# feature_sets = [["temp"], ["temp", "humidity"], ...]
`,
              solution: py`${BIKES_READY}
from sklearn.linear_model import LinearRegression

feature_sets = [["temp"], ["temp", "humidity"], [c for c in train.columns if c != "bike_count"]]
scores = []
for features in feature_sets:
    model = LinearRegression().fit(train[features], train["bike_count"])
    scores.append(model.score(valid[features], valid["bike_count"]))
    print(len(features), round(scores[-1], 3))
best = feature_sets[int(np.argmax(scores))]
model = LinearRegression().fit(train[best], train["bike_count"])
print("test R2:", round(model.score(test[best], test["bike_count"]), 3))`,
              test: CHECK.uses("valid", "Compare the feature sets on the validation set"),
            },
            {
              title: "RMSE in bikes",
              prompt: "R² has no units; RMSE is in bikes. Print `temp only` and `all features` lines with each model's test RMSE (`mean_squared_error`, then a square root) rounded to 1.",
              starter: py`${BIKES_READY}
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error

# Fit both models, then print their test RMSE
`,
              solution: py`${BIKES_READY}
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error

features = [c for c in train.columns if c != "bike_count"]
for name, columns in (("temp only", ["temp"]), ("all features", features)):
    model = LinearRegression().fit(train[columns], train["bike_count"])
    mse = mean_squared_error(test["bike_count"], model.predict(test[columns]))
    print(name, round(np.sqrt(mse), 1))`,
              test: CHECK.uses("mean_squared_error(", "Use mean_squared_error"),
            },
            {
              title: "Read the coefficients",
              prompt: "Fit on all six features and print each feature with its coefficient rounded to 2, largest absolute value first. Each coefficient is the change in bikes for one more unit of that feature, the others held still.",
              starter: py`${BIKES_READY}
from sklearn.linear_model import LinearRegression

# Fit on all features, then print the coefficients by size
`,
              solution: py`${BIKES_READY}
from sklearn.linear_model import LinearRegression

features = [c for c in train.columns if c != "bike_count"]
model = LinearRegression().fit(train[features], train["bike_count"])
for name, coef in sorted(zip(features, model.coef_), key=lambda pair: -abs(pair[1])):
    print(name, round(coef, 2))`,
              test: CHECK.uses("coef_", "Read the coefficients from coef_"),
            },
          ],
        },
      },
      {
        id: "regression-neural-net",
        title: "Regression with neural networks",
        points: [
          "A single neuron with no activation computes `w·x + b`: that's linear regression. The course trains one in TensorFlow (a `Normalization` layer, then `Dense(1)`, Adam, mean squared error loss, 1000 epochs) and gets a line close to scikit-learn's.",
          "The two lines differ slightly: the neuron learns by gradient descent (backpropagation), while `LinearRegression` solves for the best line directly.",
          "Normalising inputs (mean 0, standard deviation 1) helps gradient descent converge. Too high a learning rate makes the loss blow up instead.",
          "With hidden ReLU layers (`Dense(32, activation='relu')` twice) the network can fit curves. The course compares test MSE: a neural net can beat linear regression, but isn't guaranteed to.",
          "Here NumPy trains the single neuron and scikit-learn's `MLPRegressor` stands in for TensorFlow.",
        ],
        practice: {
          beginner: [
            {
              title: "Normalise a column",
              prompt: "Normalise the training temperatures, `(x - mean) / std`, using the Series' own `.mean()` and `.std()`, and store them in `temp_z`. Print `temp_z.head().round(2)`, then `round(temp_z.std(), 3)`.",
              starter: py`${BIKES_READY}
# temp_z = ...
`,
              solution: py`${BIKES_READY}
temp_z = (train["temp"] - train["temp"].mean()) / train["temp"].std()
print(temp_z.head().round(2))
print(round(temp_z.std(), 3))`,
              test: py`assert abs(temp_z.mean()) < 1e-9 and abs(temp_z.std() - 1) < 1e-9, "temp_z should have mean 0 and standard deviation 1"`,
            },
            {
              title: "A neuron is a line",
              prompt: "A neuron with no activation predicts `w * x + b`. With `w = 28.5` and `b = 330`, predict `bike_count` from `temp` for the training rows and print the mean squared error rounded to a whole number (`round(mse)`).",
              starter: py`${BIKES_READY}
w = 28.5
b = 330

# predictions = ...
`,
              solution: py`${BIKES_READY}
w = 28.5
b = 330

predictions = w * train["temp"] + b
mse = ((train["bike_count"] - predictions) ** 2).mean()
print(round(mse))`,
              test: py`assert __rerun__(w=0).isdigit(), "Compute the MSE from w and b"`,
            },
            {
              title: "Fit an MLPRegressor",
              prompt: "Fit `MLPRegressor(hidden_layer_sizes=(32, 32), learning_rate_init=0.05, max_iter=2000, random_state=0)` on the scaled training features as `nn_reg` (two ReLU layers of 32, like the course's), and print its test R² rounded to 3.",
              starter: py`${BIKES_SCALED}
from sklearn.neural_network import MLPRegressor

# nn_reg = ...
`,
              solution: py`${BIKES_SCALED}
from sklearn.neural_network import MLPRegressor

nn_reg = MLPRegressor(hidden_layer_sizes=(32, 32), learning_rate_init=0.05,
                      max_iter=2000, random_state=0)
nn_reg.fit(X_train, y_train)
print(round(nn_reg.score(X_test, y_test), 3))`,
              test: CHECK.model("nn_reg", "MLPRegressor"),
            },
          ],
          intermediate: [
            {
              title: "One gradient step",
              prompt: "With `pred = w * x + b`, the MSE gradients are `dw = -2 * mean(x * (y - pred))` and `db = -2 * mean(y - pred)`. Take one step (`w -= lr * dw`, `b -= lr * db`) and print `w` and `b` rounded to 2, on one line.",
              starter: py`${BIKES_READY}
x = ((train["temp"] - train["temp"].mean()) / train["temp"].std()).values
y = train["bike_count"].values
w, b = 0.0, 0.0
lr = 0.1

# One gradient descent step
`,
              solution: py`${BIKES_READY}
x = ((train["temp"] - train["temp"].mean()) / train["temp"].std()).values
y = train["bike_count"].values
w, b = 0.0, 0.0
lr = 0.1

pred = w * x + b
dw = -2 * np.mean(x * (y - pred))
db = -2 * np.mean(y - pred)
w -= lr * dw
b -= lr * db
print(round(w, 2), round(b, 2))`,
              test: py`assert __rerun__(lr=0.0) == "0.0 0.0", "With lr = 0 nothing should move"`,
            },
            {
              title: "Train the neuron",
              prompt: "Repeat the gradient step 1000 times and print `w` and `b` rounded to 1. Then fit `LinearRegression` on the same `x` (as a column, `x.reshape(-1, 1)`) and `y`, and print its `coef_[0]` and `intercept_` rounded to 1: the neuron found the same line.",
              starter: py`${BIKES_READY}
from sklearn.linear_model import LinearRegression

x = ((train["temp"] - train["temp"].mean()) / train["temp"].std()).values
y = train["bike_count"].values
w, b = 0.0, 0.0
lr = 0.1

# for epoch in range(1000): ...
`,
              solution: py`${BIKES_READY}
from sklearn.linear_model import LinearRegression

x = ((train["temp"] - train["temp"].mean()) / train["temp"].std()).values
y = train["bike_count"].values
w, b = 0.0, 0.0
lr = 0.1

for epoch in range(1000):
    pred = w * x + b
    w -= lr * -2 * np.mean(x * (y - pred))
    b -= lr * -2 * np.mean(y - pred)
print(round(w, 1), round(b, 1))
line = LinearRegression().fit(x.reshape(-1, 1), y)
print(round(line.coef_[0], 1), round(line.intercept_, 1))`,
              test: CHECK.uses("LinearRegression(", "Compare with LinearRegression"),
            },
            {
              title: "Too high a learning rate",
              prompt: "Train the neuron for 50 steps with `lr = 0.1`, then from scratch with `lr = 1.1`. For each, print the learning rate and the final training MSE rounded to a whole number. With 1.1 every step overshoots further and the loss explodes.",
              starter: py`${BIKES_READY}
x = ((train["temp"] - train["temp"].mean()) / train["temp"].std()).values
y = train["bike_count"].values

# for lr in (0.1, 1.1): ...
`,
              solution: py`${BIKES_READY}
x = ((train["temp"] - train["temp"].mean()) / train["temp"].std()).values
y = train["bike_count"].values

for lr in (0.1, 1.1):
    w, b = 0.0, 0.0
    for epoch in range(50):
        pred = w * x + b
        w -= lr * -2 * np.mean(x * (y - pred))
        b -= lr * -2 * np.mean(y - pred)
    print(lr, round(np.mean((y - (w * x + b)) ** 2)))`,
              test: CHECK.uses("for ", "Loop over both learning rates"),
            },
          ],
          advanced: [
            {
              title: "Network vs line",
              prompt: "Fit `LinearRegression` and the `MLPRegressor` from before on the scaled training features. Print `linear` and `neural net` lines with each test MSE rounded to a whole number, then `lower:` and the name of the model with the lower MSE.",
              starter: py`${BIKES_SCALED}
from sklearn.linear_model import LinearRegression
from sklearn.neural_network import MLPRegressor
from sklearn.metrics import mean_squared_error

# Fit both, then compare their test MSE
`,
              solution: py`${BIKES_SCALED}
from sklearn.linear_model import LinearRegression
from sklearn.neural_network import MLPRegressor
from sklearn.metrics import mean_squared_error

models = {
    "linear": LinearRegression(),
    "neural net": MLPRegressor(hidden_layer_sizes=(32, 32), learning_rate_init=0.05,
                               max_iter=2000, random_state=0),
}
mses = {}
for name, model in models.items():
    model.fit(X_train, y_train)
    mses[name] = mean_squared_error(y_test, model.predict(X_test))
    print(name, round(mses[name]))
print("lower:", min(mses, key=mses.get))`,
              test: CHECK.uses("MLPRegressor(", "Fit an MLPRegressor"),
            },
            {
              title: "Multiple regression with a neuron",
              prompt: "The course leaves this one as an exercise: train one neuron on all six scaled features. Start with `w = np.zeros(6)` and `b = 0.0`, then repeat 500 times: `pred = X_train @ w + b`, `w -= 0.05 * -2 * X_train.T @ (y_train - pred) / len(y_train)` and `b -= 0.05 * -2 * np.mean(y_train - pred)`. Print `neuron` and `linear` lines with the test R² (`r2_score`) of the neuron and of `LinearRegression`, rounded to 3.",
              starter: py`${BIKES_SCALED}
from sklearn.linear_model import LinearRegression
from sklearn.metrics import r2_score

w = np.zeros(6)
b = 0.0

# for epoch in range(500): ...
`,
              solution: py`${BIKES_SCALED}
from sklearn.linear_model import LinearRegression
from sklearn.metrics import r2_score

w = np.zeros(6)
b = 0.0

for epoch in range(500):
    pred = X_train @ w + b
    w -= 0.05 * -2 * X_train.T @ (y_train - pred) / len(y_train)
    b -= 0.05 * -2 * np.mean(y_train - pred)
print("neuron", round(r2_score(y_test, X_test @ w + b), 3))
line = LinearRegression().fit(X_train, y_train)
print("linear", round(r2_score(y_test, line.predict(X_test)), 3))`,
              test: py`assert w.shape == (6,), "Train one weight per feature"`,
            },
            {
              title: "Predict tomorrow at noon",
              prompt: "Tomorrow at noon: temp 25, humidity 40, dew_pt_temp 13, radiation 2.5, rain 0, snow 0. Put it in a one-row DataFrame with the `features` columns, scale it with `scaler`, and print `linear` and `neural net` lines with each model's prediction rounded to a whole number of bikes.",
              starter: py`${BIKES_SCALED}
from sklearn.linear_model import LinearRegression
from sklearn.neural_network import MLPRegressor

line = LinearRegression().fit(X_train, y_train)
nn_reg = MLPRegressor(hidden_layer_sizes=(32, 32), learning_rate_init=0.05,
                      max_iter=2000, random_state=0).fit(X_train, y_train)

# day = pd.DataFrame(...)
`,
              solution: py`${BIKES_SCALED}
from sklearn.linear_model import LinearRegression
from sklearn.neural_network import MLPRegressor

line = LinearRegression().fit(X_train, y_train)
nn_reg = MLPRegressor(hidden_layer_sizes=(32, 32), learning_rate_init=0.05,
                      max_iter=2000, random_state=0).fit(X_train, y_train)

day = pd.DataFrame([[25, 40, 13, 2.5, 0, 0]], columns=features)
x = scaler.transform(day)
print("linear", round(line.predict(x)[0]))
print("neural net", round(nn_reg.predict(x)[0]))`,
              test: CHECK.uses("scaler.transform", "Scale the day with the same scaler"),
            },
          ],
        },
      },
    ],
  },
  {
    id: "ml-unsupervised",
    title: "Unsupervised learning",
    concepts: [
      {
        id: "k-means",
        title: "K-means clustering",
        points: [
          "Unsupervised learning has no labels: the model finds structure on its own. Clustering groups similar points.",
          "K-means: place `k` centroids at random, assign every point to its closest centroid, move each centroid to the mean of its points, and repeat until nothing changes (expectation-maximisation).",
          "`KMeans(n_clusters=3).fit(X)`, then `labels_` holds each point's cluster. Cluster numbers are arbitrary: cluster 0 isn't class 1.",
          "The course clusters wheat kernels into the three varieties (Kama, Rosa, Canadian) without looking at the class. Two features such as perimeter and asymmetry already separate them; all seven do better.",
          "Set `n_init` and `random_state` so the random starts are repeatable.",
        ],
        practice: {
          beginner: [
            {
              title: "The closest centroid",
              prompt: "For each point, print the point and the index of its nearest centroid (Euclidean distance), like `(2, 1) 0`.",
              starter: py`
import math

centroids = [(1, 1), (5, 5), (9, 1)]
points = [(2, 1), (6, 4), (8, 2), (4, 4)]

# for point in points: ...
`,
              solution: py`
import math

centroids = [(1, 1), (5, 5), (9, 1)]
points = [(2, 1), (6, 4), (8, 2), (4, 4)]

for point in points:
    distances = [math.dist(point, c) for c in centroids]
    print(point, distances.index(min(distances)))`,
              test: py`assert __rerun__(centroids=[(4, 4), (1, 1), (9, 1)]).split("\n")[3] == "(4, 4) 0", "Compute the distances to the centroids in the list"`,
            },
            {
              title: "Move the centroids",
              prompt: "After assigning points, each centroid moves to the mean of its points. For clusters 0 and 1, print the cluster and its new centroid with both coordinates rounded to 2, like `0 (1.5, 1.5)`.",
              starter: py`
points = [(2, 1), (1, 2), (6, 5), (5, 6), (6, 6)]
labels = [0, 0, 1, 1, 1]

# for cluster in (0, 1): ...
`,
              solution: py`
points = [(2, 1), (1, 2), (6, 5), (5, 6), (6, 6)]
labels = [0, 0, 1, 1, 1]

for cluster in (0, 1):
    members = [p for p, label in zip(points, labels) if label == cluster]
    x = sum(p[0] for p in members) / len(members)
    y = sum(p[1] for p in members) / len(members)
    print(cluster, (round(x, 2), round(y, 2)))`,
              test: py`assert __rerun__(labels=[0, 1, 1, 1, 1]).split("\n")[0] == "0 (2.0, 1.0)", "Average the points of each cluster"`,
            },
            {
              title: "Cluster the seeds",
              prompt: "Cluster the kernels on `perimeter` and `asymmetry` only (the course's first try) with `KMeans(n_clusters=3, n_init=10, random_state=0)` as `kmeans`, then print how many kernels landed in each cluster with `np.bincount(kmeans.labels_)`.",
              starter: py`${SEEDS_SETUP}
from sklearn.cluster import KMeans

# kmeans = ...
`,
              solution: py`${SEEDS_SETUP}
from sklearn.cluster import KMeans

kmeans = KMeans(n_clusters=3, n_init=10, random_state=0).fit(df[["perimeter", "asymmetry"]])
print(np.bincount(kmeans.labels_))`,
              test: all(
                CHECK.model("kmeans", "KMeans"),
                py`assert kmeans.n_features_in_ == 2, "Cluster on perimeter and asymmetry only"`,
              ),
            },
          ],
          intermediate: [
            {
              title: "Clusters vs varieties",
              prompt: "The course compares the clusters with the true classes. Print `pd.crosstab(kmeans.labels_, df['class'])`: clusters as rows, varieties as columns. Each cluster should be mostly one variety.",
              starter: py`${SEEDS_SETUP}
from sklearn.cluster import KMeans

kmeans = KMeans(n_clusters=3, n_init=10, random_state=0).fit(df[["perimeter", "asymmetry"]])

# Print the crosstab
`,
              solution: py`${SEEDS_SETUP}
from sklearn.cluster import KMeans

kmeans = KMeans(n_clusters=3, n_init=10, random_state=0).fit(df[["perimeter", "asymmetry"]])

print(pd.crosstab(kmeans.labels_, df["class"]))`,
              test: CHECK.uses("crosstab", "Use pd.crosstab"),
            },
            {
              title: "Two features or seven?",
              prompt: "Score a clustering by adding up each cluster's most common variety count (`crosstab.max(axis=1).sum()`) and dividing by the number of kernels. Print `two features` and `all features` lines with the scores for perimeter + asymmetry and for all seven features (`cols`), rounded to 3.",
              starter: py`${SEEDS_SETUP}
from sklearn.cluster import KMeans

# Score clustering on two features, then on all seven
`,
              solution: py`${SEEDS_SETUP}
from sklearn.cluster import KMeans

for name, features in (("two features", ["perimeter", "asymmetry"]), ("all features", cols)):
    kmeans = KMeans(n_clusters=3, n_init=10, random_state=0).fit(df[features])
    table = pd.crosstab(kmeans.labels_, df["class"])
    print(name, round(table.max(axis=1).sum() / len(df), 3))`,
              test: CHECK.uses("crosstab", "Use pd.crosstab"),
            },
            {
              title: "The elbow method",
              prompt: "Without labels, how do you choose k? Fit KMeans (`n_init=10, random_state=0`) on all seven features for k = 1 to 6 and print each k with its `inertia_` (the sum of squared distances to the centroids) rounded to 1. Look for the elbow where it stops dropping fast.",
              starter: py`${SEEDS_SETUP}
from sklearn.cluster import KMeans

# for k in range(1, 7): ...
`,
              solution: py`${SEEDS_SETUP}
from sklearn.cluster import KMeans

for k in range(1, 7):
    kmeans = KMeans(n_clusters=k, n_init=10, random_state=0).fit(df[cols])
    print(k, round(kmeans.inertia_, 1))`,
              test: CHECK.uses("inertia_", "Print each model's inertia_"),
            },
          ],
          advanced: [
            {
              title: "K-means from scratch",
              prompt: "Implement k-means on `X = df[['perimeter', 'asymmetry']].values`. Start the centroids at rows 0, 70 and 140 (`X[[0, 70, 140]]`), then repeat 10 times: assign every point to its nearest centroid, and move each centroid to the mean of its points. Print the final centroids rounded to 2, then `np.bincount` of the assignments.",
              starter: py`${SEEDS_SETUP}
X = df[["perimeter", "asymmetry"]].values
centroids = X[[0, 70, 140]]

# for step in range(10): ...
`,
              solution: py`${SEEDS_SETUP}
X = df[["perimeter", "asymmetry"]].values
centroids = X[[0, 70, 140]]

for step in range(10):
    distances = np.linalg.norm(X[:, None, :] - centroids[None, :, :], axis=2)
    assignments = distances.argmin(axis=1)
    centroids = np.array([X[assignments == k].mean(axis=0) for k in range(3)])
print(centroids.round(2))
print(np.bincount(assignments))`,
              test: CHECK.avoids("KMeans", "Write the loop yourself, without KMeans"),
            },
            {
              title: "Name the clusters",
              prompt: "Cluster all seven features (`n_init=10, random_state=0`). Map each cluster to its most common variety with the crosstab's `idxmax(axis=1)`, then use `names` to print a dict `{cluster: variety name}`. Finally print the share of kernels whose cluster's variety matches their `class`, rounded to 3.",
              starter: py`${SEEDS_SETUP}
from sklearn.cluster import KMeans

names = {1: "Kama", 2: "Rosa", 3: "Canadian"}

# kmeans = ...
`,
              solution: py`${SEEDS_SETUP}
from sklearn.cluster import KMeans

names = {1: "Kama", 2: "Rosa", 3: "Canadian"}

kmeans = KMeans(n_clusters=3, n_init=10, random_state=0).fit(df[cols])
mapping = pd.crosstab(kmeans.labels_, df["class"]).idxmax(axis=1)
print({int(cluster): names[variety] for cluster, variety in mapping.items()})
predicted = mapping.loc[kmeans.labels_].values
print(round((predicted == df["class"].values).mean(), 3))`,
              test: CHECK.uses("idxmax", "Map each cluster with idxmax"),
            },
            {
              title: "Scale before clustering?",
              prompt: "K-means measures distances, so big-valued features like area dominate. Score the 7-feature clustering (majority-variety share, as before) on the raw features and on `StandardScaler().fit_transform(df[cols])`. Print `raw` and `scaled` lines with each score rounded to 3.",
              starter: py`${SEEDS_SETUP}
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

# Score raw and scaled clustering
`,
              solution: py`${SEEDS_SETUP}
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

for name, X in (("raw", df[cols].values), ("scaled", StandardScaler().fit_transform(df[cols]))):
    kmeans = KMeans(n_clusters=3, n_init=10, random_state=0).fit(X)
    table = pd.crosstab(kmeans.labels_, df["class"])
    print(name, round(table.max(axis=1).sum() / len(df), 3))`,
              test: CHECK.uses("StandardScaler()", "Scale the features with StandardScaler"),
            },
          ],
        },
      },
      {
        id: "pca",
        title: "Principal component analysis",
        points: [
          "PCA reduces the number of dimensions. It finds the directions (principal components) along which the data varies most, and projects every point onto them.",
          "The first component captures the most variance; each next one captures the most of what's left, at right angles to the ones before. Keeping the projection error small is the same as keeping the variance large.",
          "`PCA(n_components=2).fit_transform(X)` turns the 210 × 7 seeds data into 210 × 2, small enough to plot, cluster or feed to a model.",
          "`explained_variance_ratio_` says how much of the variance each component keeps.",
          "The course clusters the two PCA dimensions with k-means and finds the three wheat varieties without any labels: the gist of unsupervised learning.",
        ],
        practice: {
          beginner: [
            {
              title: "Down to two dimensions",
              prompt: "Fit `PCA(n_components=2)` as `pca` on the seven features (`X = df[cols].values`) and store `pca.fit_transform(X)` in `transformed_x`. Print `X.shape`, then `transformed_x.shape`.",
              starter: py`${SEEDS_SETUP}
from sklearn.decomposition import PCA

X = df[cols].values

# pca = ..., transformed_x = ...
`,
              solution: py`${SEEDS_SETUP}
from sklearn.decomposition import PCA

X = df[cols].values

pca = PCA(n_components=2)
transformed_x = pca.fit_transform(X)
print(X.shape)
print(transformed_x.shape)`,
              test: py`assert transformed_x.shape == (210, 2), "transformed_x should be 210 x 2"`,
            },
            {
              title: "Explained variance",
              prompt: "Print `pca.explained_variance_ratio_` rounded to 3, then their sum rounded to 3: the share of the variance two dimensions keep.",
              starter: py`${SEEDS_SETUP}
from sklearn.decomposition import PCA

pca = PCA(n_components=2)
transformed_x = pca.fit_transform(df[cols].values)

# Print the ratios, then their sum
`,
              solution: py`${SEEDS_SETUP}
from sklearn.decomposition import PCA

pca = PCA(n_components=2)
transformed_x = pca.fit_transform(df[cols].values)

print(pca.explained_variance_ratio_.round(3))
print(round(pca.explained_variance_ratio_.sum(), 3))`,
              test: CHECK.uses("explained_variance_ratio_", "Use pca.explained_variance_ratio_"),
            },
            {
              title: "The first five points",
              prompt: "Each kernel is now a 2-D point. Print the first five rows of `transformed_x` rounded to 2, as the course does.",
              starter: py`${SEEDS_SETUP}
from sklearn.decomposition import PCA

pca = PCA(n_components=2)
transformed_x = pca.fit_transform(df[cols].values)

# Print the first five rows
`,
              solution: py`${SEEDS_SETUP}
from sklearn.decomposition import PCA

pca = PCA(n_components=2)
transformed_x = pca.fit_transform(df[cols].values)

print(transformed_x[:5].round(2))`,
              test: CHECK.uses("transformed_x", "Print rows of transformed_x"),
            },
          ],
          intermediate: [
            {
              title: "How many components?",
              prompt: "Fit `PCA()` with all seven components and print the running total of `explained_variance_ratio_` (`np.cumsum`) rounded to 3. Then print the smallest number of components that keeps at least 95% of the variance.",
              starter: py`${SEEDS_SETUP}
from sklearn.decomposition import PCA

# pca = PCA().fit(df[cols].values)
`,
              solution: py`${SEEDS_SETUP}
from sklearn.decomposition import PCA

pca = PCA().fit(df[cols].values)
cumulative = np.cumsum(pca.explained_variance_ratio_)
print(cumulative.round(3))
print(int(np.argmax(cumulative >= 0.95)) + 1)`,
              test: CHECK.uses("cumsum", "Use np.cumsum"),
            },
            {
              title: "A PCA DataFrame",
              prompt: "Like the course's 'truth' DataFrame, put the two PCA dimensions next to the true class: `pd.DataFrame(np.hstack((transformed_x, df['class'].values.reshape(-1, 1))), columns=['pca1', 'pca2', 'class'])`. Store it as `pca_df` and print `pca_df.head().round(2)`.",
              starter: py`${SEEDS_SETUP}
from sklearn.decomposition import PCA

transformed_x = PCA(n_components=2).fit_transform(df[cols].values)

# pca_df = ...
`,
              solution: py`${SEEDS_SETUP}
from sklearn.decomposition import PCA

transformed_x = PCA(n_components=2).fit_transform(df[cols].values)

data = np.hstack((transformed_x, df["class"].values.reshape(-1, 1)))
pca_df = pd.DataFrame(data, columns=["pca1", "pca2", "class"])
print(pca_df.head().round(2))`,
              test: py`assert list(pca_df.columns) == ["pca1", "pca2", "class"] and len(pca_df) == 210, "pca_df should have pca1, pca2 and class for all 210 kernels"`,
            },
            {
              title: "Cluster in two dimensions",
              prompt: "Run `KMeans(n_clusters=3, n_init=10, random_state=0)` on `transformed_x` and print the crosstab of its labels against `df['class']`.",
              starter: py`${SEEDS_SETUP}
from sklearn.decomposition import PCA
from sklearn.cluster import KMeans

transformed_x = PCA(n_components=2).fit_transform(df[cols].values)

# kmeans = ...
`,
              solution: py`${SEEDS_SETUP}
from sklearn.decomposition import PCA
from sklearn.cluster import KMeans

transformed_x = PCA(n_components=2).fit_transform(df[cols].values)

kmeans = KMeans(n_clusters=3, n_init=10, random_state=0).fit(transformed_x)
print(pd.crosstab(kmeans.labels_, df["class"]))`,
              test: py`assert kmeans.n_features_in_ == 2, "Cluster the two PCA dimensions"`,
            },
          ],
          advanced: [
            {
              title: "PCA by hand",
              prompt: "Centre `X` (subtract each column's mean), compute its covariance matrix with `np.cov(Xc, rowvar=False)`, and get the eigenvalues with `np.linalg.eigvalsh`. Print the two largest eigenvalues divided by the sum of all of them, rounded to 3: the same as `explained_variance_ratio_`.",
              starter: py`${SEEDS_SETUP}
X = df[cols].values

# Xc = ...
`,
              solution: py`${SEEDS_SETUP}
X = df[cols].values

Xc = X - X.mean(axis=0)
eigenvalues = np.linalg.eigvalsh(np.cov(Xc, rowvar=False))
largest = np.sort(eigenvalues)[::-1][:2]
print((largest / eigenvalues.sum()).round(3))`,
              test: CHECK.avoids("PCA(", "Compute it with NumPy, without PCA"),
            },
            {
              title: "Compress and restore",
              prompt: "PCA can map points back with `inverse_transform`, losing what the dropped components held. For 2 and 4 components, fit PCA, transform, restore, and print the number of components with the mean squared reconstruction error rounded to 4.",
              starter: py`${SEEDS_SETUP}
from sklearn.decomposition import PCA

X = df[cols].values

# for n in (2, 4): ...
`,
              solution: py`${SEEDS_SETUP}
from sklearn.decomposition import PCA

X = df[cols].values

for n in (2, 4):
    pca = PCA(n_components=n)
    restored = pca.inverse_transform(pca.fit_transform(X))
    print(n, round(np.mean((X - restored) ** 2), 4))`,
              test: CHECK.uses("inverse_transform", "Restore the points with inverse_transform"),
            },
            {
              title: "Scale before PCA?",
              prompt: "Area has by far the largest variance, so unscaled PCA is mostly area. Print the first component's loadings (`pca.components_[0]`) rounded to 2 for the raw features, then for `StandardScaler().fit_transform(df[cols])`.",
              starter: py`${SEEDS_SETUP}
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler

# Print the first component for raw, then scaled, features
`,
              solution: py`${SEEDS_SETUP}
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler

raw = PCA(n_components=2).fit(df[cols].values)
print(raw.components_[0].round(2))
scaled = PCA(n_components=2).fit(StandardScaler().fit_transform(df[cols]))
print(scaled.components_[0].round(2))`,
              test: CHECK.uses("components_", "Print pca.components_[0]"),
            },
          ],
        },
      },
    ],
  },
];

// `upcoming` lists the course's topics not covered yet, in the course's order.
export const COURSES = [
  {
    id: "python-for-ai",
    title: "Python for AI",
    provider: "Datalumina",
    url: "https://python.datalumina.com/",
    sections: PYTHON_SECTIONS,
    upcoming: ["Essential tools"],
  },
  {
    id: "ml-for-everybody",
    title: "Machine Learning for Everybody",
    provider: "freeCodeCamp (Kylie Ying)",
    url: "https://www.youtube.com/watch?v=i_LwzRVP7bg",
    sections: ML_SECTIONS,
    upcoming: [],
  },
];

export const SECTIONS = COURSES.flatMap((course) => course.sections);

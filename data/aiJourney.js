// AI Engineer Journey: what has been studied so far, plus practice sets.
// To add a day: append to LOG, add/extend a section in SECTIONS, and move the
// topic out of UPCOMING. A concept without `practice` is shown as reading only.
// Each practice level holds 3 questions: { title, prompt, starter, solution, test?, open? }.
// A question passes when the learner's code runs, prints the same output as the
// solution (skipped when `open`), and its `test` asserts hold. Tests run after the
// learner's code with __source__ (their code), __output__ (what it printed),
// __rerun__(name=value) (re-run their code with another starting value) and
// __printed__(function, *args) (what calling one of their functions prints).
// Each run starts in an empty folder, so file exercises create what they need;
// pandas works (it downloads on first import). There is no network.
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

export const COURSE = {
  title: "Python for AI",
  provider: "Datalumina",
  url: "https://python.datalumina.com/",
};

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
];

// The rest of the course, in its own order.
export const UPCOMING = ["Essential tools"];

export const SECTIONS = [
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

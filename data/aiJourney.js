// AI Engineer Journey: what has been studied so far, plus practice sets.
// To add a day: append to LOG, add/extend a section in SECTIONS, and move the
// topic out of UPCOMING. A concept without `practice` is shown as reading only.
// Each practice level holds 3 questions: { title, prompt, starter, solution, test?, open? }.
// A question passes when the learner's code runs, prints the same output as the
// solution (skipped when `open`), and its `test` asserts hold. Tests run after the
// learner's code with __source__ (their code), __output__ (what it printed) and
// __rerun__(name=value) (re-run their code with another starting value).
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
};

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
];

// The rest of the course, in its own order.
export const UPCOMING = [
  "Functions",
  "External tools & APIs",
  "Practical Python",
  "Error handling",
  "Classes",
  "Essential tools",
];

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
];

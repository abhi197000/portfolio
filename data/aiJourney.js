// AI Engineer Journey: what has been studied so far, plus practice sets.
// To add a day: append to LOG, add/extend a section in SECTIONS, and move the
// topic out of UPCOMING. A concept without `practice` is shown as reading only.
// Each practice level holds 3 questions: { title, prompt, starter, solution }.
// Backticks inside prompt/points render as inline code. Run `npm run journey:check`.

// Python source is written with String.raw so "\n" stays a Python escape.
const py = (strings, ...values) => String.raw(strings, ...values).replace(/^\n/, "");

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
];

// The rest of the course, in its own order.
export const UPCOMING = [
  "Control flow",
  "Loops",
  "Data structures",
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
            },
            {
              title: "print() takes many values",
              prompt: "`print(\"Python\", \"for\", \"AI\")` separates the values with spaces. Use the `sep` argument so it prints `Python-for-AI`.",
              starter: py`
print("Python", "for", "AI")`,
              solution: py`
print("Python", "for", "AI", sep="-")`,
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
            },
            {
              title: "One print, many lines",
              prompt: "Print a 3-line banner (`=====`, `AI Lab`, `=====`) using a single `print()` call and the `\\n` newline escape.",
              starter: py`
# One print() call only
`,
              solution: py`
print("=====\nAI Lab\n=====")`,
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
              prompt: "A year is a leap year if it is divisible by 4 but not by 100, unless it is divisible by 400. Write one boolean expression with `%`, `and` and `or` and print it. Check 1900 → False, 2000 → True, 2024 → True.",
              starter: py`
year = 2024
`,
              solution: py`
year = 2024
is_leap = (year % 4 == 0 and year % 100 != 0) or year % 400 == 0
print(year, is_leap)`,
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
];

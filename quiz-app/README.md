# EdBytes Milestone 4: Three-Question Quiz Application

A clean, responsive HTML5, CSS3, and Vanilla JavaScript quiz application built for the EdBytes Full Stack Development Internship (`TASK-FSD-03`, revision `beginner-20261028`).

## Project Structure

```text
EdBytes_Three_Question_Quiz/
├── starter/                 # Untouched original files from starter.zip
│   ├── START-HERE.md
│   ├── guide.md
│   ├── PASS-CHECKLIST.md
│   ├── EXAMPLE-OUTPUT.md
│   ├── LICENSE.txt
│   ├── index.html
│   ├── style.css
│   └── app.js
└── quiz-app/                # Working copy with completed implementation
    ├── index.html
    ├── style.css
    ├── app.js
    └── README.md
```

## How to Run

Open `quiz-app/index.html` directly in any modern browser, or serve the `quiz-app` folder with any static HTTP server. No build step, Node.js, or external dependencies are required.

## Required Checks (`PASS-CHECKLIST.md`)

- [x] Read the provided question array.
- [x] Show one question and its answer buttons.
- [x] Count each question only once and show correct/incorrect text.
- [x] Show the score out of three after the final answer.

## Supplied Question Array

The original `questions` array from `starter/app.js` is preserved verbatim:

1. `Which tag is a heading?` — Choices: `h1`, `p`, `div` — Correct: `h1` (index `0`)
2. `Which language styles a page?` — Choices: `CSS`, `SQL`, `C++` — Correct: `CSS` (index `0`)
3. `How many days in a week?` — Choices: `5`, `7`, `9` — Correct: `7` (index `1`)

## Key Implementation Decisions

- **Single-submission lock:** Each question uses both an `answered` boolean guard in `handleAnswerSelection()` and button disabling (`button.disabled = true`) so repeated clicks cannot modify the score more than once.
- **Safe DOM rendering:** All dynamic text (question text, answer choices, feedback messages, and review entries) uses `textContent` rather than `innerHTML`.
- **Controlled navigation:** The `Next Question` button stays disabled until the current question is answered and also guards against skipped clicks inside `handleNext()`. On Question 3, the label updates to `View Final Score` and transitions to the final summary screen with no fourth question.
- **Zero-dependency responsive UI:** Styled with a navy/blue palette, high-contrast green/red feedback states, accessible ARIA labels/live regions, and mobile/tablet breakpoints using system fonts.

## Optional Features Included

- Visual progress bar (`Question X of 3`)
- Answer review breakdown on the results screen
- `Restart Quiz` button

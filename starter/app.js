const questions = [
  { text: 'Which tag is a heading?', choices: ['h1', 'p', 'div'], answer: 0 },
  { text: 'Which language styles a page?', choices: ['CSS', 'SQL', 'C++'], answer: 0 },
  { text: 'How many days in a week?', choices: ['5', '7', '9'], answer: 1 },
];

const questionEl = document.getElementById('question');
const answersEl = document.getElementById('answers');
const feedbackEl = document.getElementById('feedback');
const nextEl = document.getElementById('next');
const scoreEl = document.getElementById('score');

let index = 0;
let score = 0;
let answered = false;
let finished = false;

function handleAnswer(selectedIndex, selectedButton) {
  if (answered || finished) return;
  answered = true;

  const current = questions[index];
  const buttons = answersEl.querySelectorAll('button');
  buttons.forEach((btn, i) => {
    btn.disabled = true;
    if (i === current.answer) {
      btn.classList.add('correct');
    }
  });

  if (selectedIndex === current.answer) {
    score += 1;
    feedbackEl.textContent = 'Correct!';
    feedbackEl.className = 'correct';
  } else {
    selectedButton.classList.add('incorrect');
    feedbackEl.textContent = `Incorrect. The correct answer is ${current.choices[current.answer]}.`;
    feedbackEl.className = 'incorrect';
  }

  if (index === questions.length - 1) {
    scoreEl.textContent = `Final score: ${score} out of ${questions.length}`;
    nextEl.textContent = 'Finish';
  }
}

function render() {
  const current = questions[index];
  questionEl.textContent = `Question ${index + 1} of ${questions.length}: ${current.text}`;
  feedbackEl.textContent = '';
  feedbackEl.className = '';
  scoreEl.textContent = '';
  answersEl.replaceChildren();
  answered = false;
  nextEl.textContent = index === questions.length - 1 ? 'Show final score' : 'Next';
  nextEl.disabled = false;

  current.choices.forEach((choice, choiceIndex) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = choice;
    button.addEventListener('click', () => handleAnswer(choiceIndex, button));
    answersEl.appendChild(button);
  });
}

nextEl.addEventListener('click', () => {
  if (finished) return;
  if (!answered) {
    feedbackEl.textContent = 'Please select an answer first.';
    feedbackEl.className = '';
    return;
  }

  if (index < questions.length - 1) {
    index += 1;
    render();
  } else {
    finished = true;
    questionEl.textContent = 'Quiz complete!';
    answersEl.replaceChildren();
    feedbackEl.textContent = '';
    feedbackEl.className = '';
    scoreEl.textContent = `Final score: ${score} out of ${questions.length}`;
    nextEl.disabled = true;
  }
});

render();
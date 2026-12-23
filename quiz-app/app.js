'use strict';

// Supplied EdBytes Milestone 4 question array (preserved verbatim)
const questions = [
  { text: 'Which tag is a heading?', choices: ['h1', 'p', 'div'], answer: 0 },
  { text: 'Which language styles a page?', choices: ['CSS', 'SQL', 'C++'], answer: 0 },
  { text: 'How many days in a week?', choices: ['5', '7', '9'], answer: 1 }
];

const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];

// Quiz state
let index = 0;
let score = 0;
let answered = false;
let userResponses = [];

// Cached DOM references
const questionEl = document.getElementById('question');
const answersEl = document.getElementById('answers');
const feedbackEl = document.getElementById('feedback');
const nextBtn = document.getElementById('next');
const scoreEl = document.getElementById('score');
const counterEl = document.getElementById('question-counter');
const progressTrackEl = document.getElementById('progress-bar-container');
const progressFillEl = document.getElementById('progress-fill');
const navHintEl = document.getElementById('nav-hint');
const quizSectionEl = document.getElementById('quiz-section');
const resultsSectionEl = document.getElementById('results-section');
const completionMessageEl = document.getElementById('completion-message');
const statTotalEl = document.getElementById('stat-total');
const statCorrectEl = document.getElementById('stat-correct');
const statIncorrectEl = document.getElementById('stat-incorrect');
const reviewListEl = document.getElementById('review-list');
const restartBtn = document.getElementById('restart');
const errorMessageEl = document.getElementById('error-message');

/**
 * Validates that the supplied question array contains usable entries.
 */
function isValidQuestionArray(list) {
  if (!Array.isArray(list) || list.length === 0) {
    return false;
  }
  return list.every((item) => {
    return (
      item &&
      typeof item.text === 'string' &&
      item.text.trim().length > 0 &&
      Array.isArray(item.choices) &&
      item.choices.length > 0 &&
      Number.isInteger(item.answer) &&
      item.answer >= 0 &&
      item.answer < item.choices.length
    );
  });
}

/**
 * Updates the progress bar and accessible values based on completed questions.
 */
function updateProgress(completedCount) {
  const total = questions.length;
  const clamped = Math.max(0, Math.min(completedCount, total));
  const percent = total > 0 ? Math.round((clamped / total) * 100) : 0;

  progressFillEl.style.width = `${percent}%`;
  progressTrackEl.setAttribute('aria-valuemax', String(total));
  progressTrackEl.setAttribute('aria-valuenow', String(clamped));
}

/**
 * Displays a non-fatal error state inside the card if initialization fails.
 */
function showError(message) {
  quizSectionEl.hidden = true;
  resultsSectionEl.hidden = true;
  errorMessageEl.textContent = message;
  errorMessageEl.hidden = false;
}

/**
 * Renders the current question and its clickable answer buttons.
 */
function render() {
  const currentQuestion = questions[index];
  if (!currentQuestion) {
    showResults();
    return;
  }

  answered = false;
  quizSectionEl.hidden = false;
  resultsSectionEl.hidden = true;
  errorMessageEl.hidden = true;

  counterEl.textContent = `Question ${index + 1} of ${questions.length}`;
  updateProgress(index);

  questionEl.textContent = currentQuestion.text;
  answersEl.innerHTML = '';

  feedbackEl.textContent = '';
  feedbackEl.className = 'feedback';
  feedbackEl.hidden = true;

  nextBtn.disabled = true;
  nextBtn.textContent =
    index === questions.length - 1 ? 'View Final Score' : 'Next Question';
  navHintEl.textContent = 'Select an answer to continue.';

  currentQuestion.choices.forEach((choiceText, choiceIndex) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'answer-btn';
    button.dataset.choiceIndex = String(choiceIndex);

    const keySpan = document.createElement('span');
    keySpan.className = 'option-key';
    keySpan.setAttribute('aria-hidden', 'true');
    keySpan.textContent = OPTION_KEYS[choiceIndex] || String(choiceIndex + 1);

    const labelSpan = document.createElement('span');
    labelSpan.className = 'option-label';
    labelSpan.textContent = choiceText;

    button.appendChild(keySpan);
    button.appendChild(labelSpan);

    button.addEventListener('click', () => handleAnswerSelection(choiceIndex));
    answersEl.appendChild(button);
  });
}

/**
 * Evaluates a user's first answer choice for the current question.
 * Subsequent clicks are ignored so each question can only be counted once.
 */
function handleAnswerSelection(selectedIndex) {
  if (answered) {
    return;
  }

  const currentQuestion = questions[index];
  if (!currentQuestion) {
    return;
  }

  answered = true;

  const isCorrect = selectedIndex === currentQuestion.answer;
  const correctChoiceText = currentQuestion.choices[currentQuestion.answer];
  const selectedChoiceText = currentQuestion.choices[selectedIndex];

  if (isCorrect) {
    score += 1;
  }

  userResponses.push({
    questionText: currentQuestion.text,
    selectedText: selectedChoiceText,
    correctText: correctChoiceText,
    isCorrect
  });

  // Disable all answer buttons and highlight correct/incorrect choices
  const buttons = answersEl.querySelectorAll('button.answer-btn');
  buttons.forEach((btn) => {
    const btnIndex = Number(btn.dataset.choiceIndex);
    btn.disabled = true;
    btn.setAttribute('aria-disabled', 'true');

    if (btnIndex === selectedIndex) {
      const tag = document.createElement('span');
      tag.className = 'option-tag';

      if (isCorrect) {
        btn.classList.add('is-correct');
        tag.textContent = 'Correct';
      } else {
        btn.classList.add('is-incorrect');
        tag.textContent = 'Incorrect';
      }
      btn.appendChild(tag);
    } else if (!isCorrect && btnIndex === currentQuestion.answer) {
      btn.classList.add('is-revealed-correct');
      const tag = document.createElement('span');
      tag.className = 'option-tag';
      tag.textContent = 'Correct Answer';
      btn.appendChild(tag);
    }
  });

  // Show immediate feedback message
  if (isCorrect) {
    feedbackEl.textContent = `Correct! "${correctChoiceText}" is the right answer.`;
    feedbackEl.className = 'feedback feedback-correct';
  } else {
    feedbackEl.textContent = `Incorrect. You selected "${selectedChoiceText}". The correct answer is "${correctChoiceText}".`;
    feedbackEl.className = 'feedback feedback-incorrect';
  }
  feedbackEl.hidden = false;

  updateProgress(index + 1);

  nextBtn.disabled = false;
  navHintEl.textContent =
    index === questions.length - 1
      ? 'All questions answered. Click to view your final score.'
      : 'Click Next Question to continue.';
  nextBtn.focus();
}

/**
 * Returns an encouraging completion message based on the final score.
 */
function getCompletionMessage(finalScore, total) {
  if (finalScore === total) {
    return 'Excellent work! You answered all three questions correctly.';
  }
  if (finalScore === total - 1) {
    return 'Great job! You got most of the questions right.';
  }
  if (finalScore > 0) {
    return 'Good effort! Review the answers below and try again to improve your score.';
  }
  return 'Keep practicing! Review the correct answers below and give it another shot.';
}

/**
 * Displays the final results screen after all questions have been answered.
 */
function showResults() {
  const total = questions.length;
  const incorrectCount = total - score;

  quizSectionEl.hidden = true;
  resultsSectionEl.hidden = false;
  errorMessageEl.hidden = true;

  counterEl.textContent = 'Completed';
  updateProgress(total);

  scoreEl.textContent = `Your Score: ${score} / ${total}`;
  completionMessageEl.textContent = getCompletionMessage(score, total);

  statTotalEl.textContent = String(total);
  statCorrectEl.textContent = String(score);
  statIncorrectEl.textContent = String(incorrectCount);

  reviewListEl.innerHTML = '';
  userResponses.forEach((response, i) => {
    const item = document.createElement('li');
    item.className = `review-item ${
      response.isCorrect ? 'review-correct' : 'review-incorrect'
    }`;

    const qLine = document.createElement('p');
    qLine.className = 'review-question';
    qLine.textContent = `Q${i + 1}: ${response.questionText}`;

    const detailLine = document.createElement('p');
    detailLine.className = 'review-detail';

    const statusSpan = document.createElement('span');
    statusSpan.className = response.isCorrect
      ? 'review-status-correct'
      : 'review-status-incorrect';
    statusSpan.textContent = response.isCorrect ? 'Correct' : 'Incorrect';

    detailLine.appendChild(statusSpan);
    if (response.isCorrect) {
      detailLine.appendChild(
        document.createTextNode(` — Your answer: "${response.selectedText}"`)
      );
    } else {
      detailLine.appendChild(
        document.createTextNode(
          ` — Your answer: "${response.selectedText}" | Correct answer: "${response.correctText}"`
        )
      );
    }

    item.appendChild(qLine);
    item.appendChild(detailLine);
    reviewListEl.appendChild(item);
  });

  restartBtn.focus();
}

/**
 * Resets quiz state and starts again from Question 1.
 */
function restartQuiz() {
  index = 0;
  score = 0;
  answered = false;
  userResponses = [];
  render();
}

/**
 * Handles Next Question / View Final Score navigation.
 */
function handleNext() {
  if (!answered) {
    feedbackEl.textContent = 'Please select an answer before moving to the next question.';
    feedbackEl.className = 'feedback feedback-incorrect';
    feedbackEl.hidden = false;
    return;
  }

  if (index < questions.length - 1) {
    index += 1;
    render();
  } else {
    showResults();
  }
}

/**
 * Bootstraps the quiz application with basic defensive checks.
 */
function init() {
  if (
    !questionEl ||
    !answersEl ||
    !feedbackEl ||
    !nextBtn ||
    !scoreEl ||
    !quizSectionEl ||
    !resultsSectionEl
  ) {
    return;
  }

  if (!isValidQuestionArray(questions)) {
    showError('Quiz data could not be loaded. Please check the question array.');
    return;
  }

  nextBtn.addEventListener('click', handleNext);
  if (restartBtn) {
    restartBtn.addEventListener('click', restartQuiz);
  }

  render();
}

init();

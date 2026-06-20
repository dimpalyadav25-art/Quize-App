let questions = [];
let currentQuestionIndex = 0;
let score = 0;

const questionEl = document.getElementById("question");
const optionsGrid = document.getElementById("options-grid");
const nextBtn = document.getElementById("next-btn");
const scoreEl = document.getElementById("score");
const progressText = document.getElementById("progress-text");
const progressBar = document.getElementById("progress-bar");
const quizCard = document.getElementById("quiz-card");
const resultCard = document.getElementById("result-card");
const finalScoreVal = document.getElementById("final-score-val");
const totalQuestionsEl = document.getElementById("total-questions");
const feedbackMsg = document.getElementById("feedback-msg");

async function fetchQuestions() {
    try {
        const response = await fetch(
            "https://opentdb.com/api.php?amount=10&category=18&type=multiple"
        );
        const data = await response.json();
        questions = data.results;
        
        if (questions.length > 0) {
            loadQuestion();
        } else {
            questionEl.innerHTML = "Failed to load questions. Please try again.";
        }
    } catch (error) {
        console.error("Error fetching questions:", error);
        questionEl.innerHTML = "Error loading questions. Check your connection.";
    }
}

function loadQuestion() {
    // Reset state for new question
    nextBtn.classList.add("hidden");
    optionsGrid.innerHTML = "";
    
    const currentQuestion = questions[currentQuestionIndex];
    
    // Set question text
    questionEl.innerHTML = decodeHtml(currentQuestion.question);
    
    // Prepare answers
    const answers = [
        ...currentQuestion.incorrect_answers.map(a => decodeHtml(a)),
        decodeHtml(currentQuestion.correct_answer)
    ];
    
    // Shuffle answers
    answers.sort(() => Math.random() - 0.5);
    
    // Update progress
    progressText.innerText = `Question ${currentQuestionIndex + 1} of ${questions.length}`;
    progressBar.style.width = `${((currentQuestionIndex + 1) / questions.length) * 100}%`;
    
    // Create option buttons
    answers.forEach(answer => {
        const button = document.createElement("div");
        button.classList.add("option");
        button.innerHTML = answer;
        button.addEventListener("click", () => checkAnswer(button, answer, currentQuestion.correct_answer));
        optionsGrid.appendChild(button);
    });
}

function checkAnswer(selectedOption, selectedAnswer, correctAnswer) {
    const allOptions = document.querySelectorAll(".option");
    const decodedCorrectAnswer = decodeHtml(correctAnswer);
    
    // Prevent further clicks
    allOptions.forEach(option => option.classList.add("disabled"));
    
    if (selectedAnswer === decodedCorrectAnswer) {
        selectedOption.classList.add("correct");
        score++;
        scoreEl.innerText = score;
    } else {
        selectedOption.classList.add("incorrect");
        // Highlight the correct one
        allOptions.forEach(option => {
            if (option.innerHTML === decodedCorrectAnswer) {
                option.classList.add("correct");
            }
        });
    }
    
    // Show next button or finish
    nextBtn.classList.remove("hidden");
    if (currentQuestionIndex === questions.length - 1) {
        nextBtn.innerText = "See Results";
    }
}

nextBtn.addEventListener("click", () => {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        loadQuestion();
    } else {
        showResults();
    }
});

function showResults() {
    quizCard.classList.add("hidden");
    resultCard.classList.remove("hidden");
    
    finalScoreVal.innerText = score;
    totalQuestionsEl.innerText = questions.length;
    
    if (score === questions.length) {
        feedbackMsg.innerText = "Perfect! You're a tech genius!";
    } else if (score > questions.length / 2) {
        feedbackMsg.innerText = "Great job! You know your stuff.";
    } else {
        feedbackMsg.innerText = "Keep practicing! You'll get better.";
    }
}

// Utility to decode HTML entities from API
function decodeHtml(html) {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
}

// Start the quiz
fetchQuestions();

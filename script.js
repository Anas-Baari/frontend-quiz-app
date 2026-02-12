/* =========================================
   1. SELECTORS
   ========================================= */
const startScreen = document.querySelector("#start-screen");
const quizScreen = document.querySelector("#quiz-screen");
const resultsScreen = document.querySelector("#results-screen");

// Navigation & Interactive Elements
const subjectButtons = document.querySelectorAll(".choice-btn");
const submitBtn = document.querySelector(".submit-btn");
const playAgainBtn = document.querySelector(".play-again-btn");
const themeToggle = document.querySelector("#theme-toggle");

// Quiz Display Elements
const questionText = document.querySelector("#question-text");
const questionNumber = document.querySelector(".question-count");
const progressBarFill = document.querySelector(".progress-fill");
const optionsContainer = document.querySelector(".options-menu");
const errorMessage = document.querySelector(".error-message");

// Result Display Elements
const finalScoreDisplay = document.querySelector(".final-score");
const totalQuestionsDisplay = document.querySelector(".score-total-text");

/* =========================================
   2. STATE VARIABLES
   ========================================= */
let allData = [];
let selectedQuiz = null;
let currentIndex = 0;
let score = 0;
let isAnswered = false; 
let selectedAnswer = null;

/* =========================================
   3. DATA FETCHING
   ========================================= */
fetch("./data.json")
    .then(response => response.json())
    .then(data => {
        allData = data.quizzes; 
        
        // Initialize Subject Click Listeners
        subjectButtons.forEach(button => {
            button.addEventListener("click", () => {
                const subject = button.querySelector("span").textContent;
                startQuiz(subject);
            });
        });
    })
    .catch(err => console.error("Error loading JSON:", err));

/* =========================================
   4. QUIZ LOGIC FUNCTIONS
   ========================================= */

// Transition from Start to Quiz
function startQuiz(subject) {
    startScreen.classList.add("hidden");
    quizScreen.classList.remove("hidden");
    
    selectedQuiz = allData.find(quiz => quiz.title.trim() === subject.trim());

    // Update Header Identity
    const headerIdentity = document.querySelector("#quiz-header-identity");
    headerIdentity.innerHTML = `
        <div class="icon-box" style="background-color: ${getIconBgColor(subject)}">
            <img src="${selectedQuiz.icon}" alt="${subject}">
        </div>
        <span>${selectedQuiz.title}</span>
    `;
    
    showQuestion();
}

// Display Question and Reset Option States
function showQuestion() {
    isAnswered = false;
    selectedAnswer = null; 
    submitBtn.textContent = "Submit Answer"; 
    errorMessage.style.visibility = "hidden";

    const question = selectedQuiz.questions[currentIndex];
    questionText.textContent = question.question;
    questionNumber.querySelector("span").textContent = currentIndex + 1;

    // Clear and build options
    const optionButtons = optionsContainer.querySelectorAll(".option-btn");
    const optionTexts = optionsContainer.querySelectorAll(".option-btn p");
    
    question.options.forEach((option, index) => {
        optionTexts[index].textContent = option;
        optionButtons[index].style.pointerEvents = "auto";
        optionButtons[index].classList.remove("active", "correct", "incorrect", "show-correct");
    });

    // Handle Option Selection
    optionButtons.forEach(btn => {
        btn.onclick = () => {
            if (isAnswered) return; 
            optionButtons.forEach(button => button.classList.remove("active"));
            btn.classList.add("active");
            selectedAnswer = btn.querySelector("p").textContent.trim();
            errorMessage.style.visibility = "hidden";
        };
    });
    
    // Update Progress Bar
    const progressPercent = ((currentIndex + 1) / selectedQuiz.questions.length) * 100;
    progressBarFill.style.width = `${progressPercent}%`;
}

// Evaluate the selected answer
function checkAnswer() {
    isAnswered = true; 
    const question = selectedQuiz.questions[currentIndex];
    const optionButtons = optionsContainer.querySelectorAll(".option-btn");

    optionButtons.forEach(btn => {
        btn.style.pointerEvents = "none";
        const btnText = btn.querySelector("p").textContent.trim();

        if (btnText === selectedAnswer) {
            if (selectedAnswer === question.answer) {
                btn.classList.add("correct");
                score++;
            } else {
                btn.classList.add("incorrect");
            }
        }
        // Always reveal the correct answer
        if (btnText === question.answer) {
            btn.classList.add("show-correct");
        }
    });

    submitBtn.textContent = "Next Question";
}

// Move to next question or show results
function nextQuestion() {
    currentIndex++;
    if (currentIndex < selectedQuiz.questions.length) {
        showQuestion();
    } else {
        showResults();
    }
}

/* =========================================
   5. RESULTS & RESTART
   ========================================= */
function showResults() {
    quizScreen.classList.add("hidden");
    resultsScreen.classList.remove("hidden");

    finalScoreDisplay.textContent = score;
    totalQuestionsDisplay.textContent = `out of ${selectedQuiz.questions.length}`;

    const resultCategory = document.querySelector("#result-category");
    resultCategory.innerHTML = `
        <div class="icon-box" style="background-color: ${getIconBgColor(selectedQuiz.title)}">
            <img src="${selectedQuiz.icon}" alt="">
        </div>
        <span>${selectedQuiz.title}</span>
    `;
}

playAgainBtn.addEventListener("click", () => {
    currentIndex = 0;
    score = 0;
    selectedAnswer = null;
    isAnswered = false;

    resultsScreen.classList.add("hidden");
    startScreen.classList.remove("hidden");

    const quizHeaderIdentity = document.querySelector("#quiz-header-identity");
    if(quizHeaderIdentity) quizHeaderIdentity.innerHTML = "";
});

/* =========================================
   6. HELPER FUNCTIONS & EVENT LISTENERS
   ========================================= */

// Primary Button Action (Submit or Next)
submitBtn.addEventListener("click", () => {
    if (selectedAnswer === null) {
        errorMessage.style.visibility = "visible";
        return;
    }

    if (isAnswered) {
        nextQuestion();
    } else {
        checkAnswer();
    }
});

function getIconBgColor(subject) {
    const colors = {
        'HTML': '#FFF1E9',
        'CSS': '#E0FDEF',
        'JavaScript': '#EBF0FF',
        'Accessibility': '#F6E7FF'
    };
    return colors[subject] || '#F4F6FA';
}

/* =========================================
   7. THEME MANAGEMENT
   ========================================= */
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");
    localStorage.setItem("theme", document.body.classList.contains("light-mode") ? "light" : "dark");
});

// Load saved theme
if (localStorage.getItem("theme") === "light") {
    document.body.classList.add("light-mode");
}
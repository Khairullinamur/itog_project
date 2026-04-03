// Бургер-меню
document.addEventListener('DOMContentLoaded', () => {
    const burger = document.querySelector('.burger');
    const navLinks = document.querySelector('.nav-links');
    if (burger) {
        burger.addEventListener('click', () => {
            navLinks.classList.toggle('show');
        });
    }
    
    if (document.getElementById('quiz-container')) {
        loadQuiz();
        loadInputExercises();
        loadSavedResults();
    }
    
    if (window.location.pathname.includes('progress.html') || window.location.pathname.includes('/progress.html')) {
        displayProgress();
        const resetBtn = document.getElementById('reset-progress');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                localStorage.clear();
                location.reload();
            });
        }
    }
    
    if (window.location.pathname.includes('glossary.html') || window.location.pathname.includes('/glossary.html')) {
        loadGlossary();
    }
});

// 10 ТЕСТОВЫХ ВОПРОСОВ
const quizQuestions = [
    { text: "Что означает аббревиатура CPU?", options: ["Центральный процессор", "Графический процессор", "Оперативная память", "Блок питания"], correct: 0 },
    { text: "What does 'RAM' stand for?", options: ["Readily Available Memory", "Random Access Memory", "Rapid Action Module", "Runtime Allocation Manager"], correct: 1 },
    { text: "Как переводится 'Firewall'?", options: ["Брандмауэр", "Маршрутизатор", "Коммутатор", "Сервер"], correct: 0 },
    { text: "Что такое 'Bandwidth'?", options: ["Задержка", "Пропускная способность", "Скорость процессора", "Объем памяти"], correct: 1 },
    { text: "Выберите правильный перевод 'Материнская плата':", options: ["Motherboard", "Mainboard", "Both A and B", "CPU Board"], correct: 2 },
    { text: "What is the function of a 'compiler'?", options: ["Executes code line by line", "Translates code to machine language", "Manages memory", "Handles network requests"], correct: 1 },
    { text: "Что такое 'latency' в компьютерных сетях?", options: ["Скорость передачи", "Задержка", "Потеря пакетов", "Пропускная способность"], correct: 1 },
    { text: "What does 'SSD' stand for?", options: ["Solid State Drive", "Super Speed Disk", "System Storage Device", "Serial Sata Drive"], correct: 0 },
    { text: "Как переводится 'cloud computing'?", options: ["Облачные вычисления", "Туманные технологии", "Сетевые хранилища", "Виртуальные серверы"], correct: 0 },
    { text: "What is an 'API'?", options: ["Application Programming Interface", "Advanced Programming Integration", "Application Protocol Interface", "Automated Program Instruction"], correct: 0 }
];

function loadQuiz() {
    const container = document.getElementById('quiz-container');
    if (!container) return;
    
    let html = '';
    quizQuestions.forEach((q, idx) => {
        html += `
            <div class="question-card" data-qidx="${idx}">
                <div class="question-text">${idx+1}. ${q.text}</div>
                <div class="options">
                    ${q.options.map((opt, optIdx) => `
                        <label class="option">
                            <input type="radio" name="q${idx}" value="${optIdx}">
                            <span>${opt}</span>
                        </label>
                    `).join('')}
                </div>
            </div>
        `;
    });
    container.innerHTML = html;
    
    const saved = localStorage.getItem('quizAnswers');
    if (saved) {
        const answers = JSON.parse(saved);
        answers.forEach((ans, idx) => {
            if (ans !== undefined && ans !== -1) {
                const radio = document.querySelector(`input[name="q${idx}"][value="${ans}"]`);
                if (radio) radio.checked = true;
            }
        });
    }
}

function saveQuizAnswers() {
    const answers = [];
    for (let i = 0; i < quizQuestions.length; i++) {
        const selected = document.querySelector(`input[name="q${i}"]:checked`);
        answers.push(selected ? parseInt(selected.value) : -1);
    }
    localStorage.setItem('quizAnswers', JSON.stringify(answers));
    return answers;
}

function checkQuiz() {
    const answers = saveQuizAnswers();
    let correct = 0;
    answers.forEach((ans, idx) => {
        if (ans === quizQuestions[idx].correct) correct++;
    });
    const percent = Math.round((correct / quizQuestions.length) * 100);
    const resultDiv = document.getElementById('quiz-result');
    resultDiv.innerHTML = `<strong>Результат:</strong> ${correct} из ${quizQuestions.length} (${percent}%)`;
    
    localStorage.setItem('quizScore', JSON.stringify({ correct, total: quizQuestions.length, percent }));
    updateProgressStats();
}

// 10 УПРАЖНЕНИЙ С ВВОДОМ ОТВЕТА
const inputExercisesData = [
    { question: "Переведите на английский: <strong>Операционная система</strong>", correct: "operating system", hint: "OS" },
    { question: "Как будет по-английски <strong>Маршрутизатор</strong>?", correct: "router", hint: "Устройство для сети" },
    { question: "Переведите: <strong>Облачные вычисления</strong>", correct: "cloud computing", hint: "Cloud ..." },
    { question: "Как сказать <strong>Жесткий диск</strong>?", correct: "hard drive", hint: "HDD" },
    { question: "Переведите термин: <strong>Драйвер</strong>", correct: "driver", hint: "Software component" },
    { question: "Английский эквивалент: <strong>Материнская плата</strong>", correct: "motherboard", hint: "Main circuit board" },
    { question: "Переведите: <strong>Пропускная способность</strong>", correct: "bandwidth", hint: "Network term" },
    { question: "Как будет <strong>Задержка (в сети)</strong>?", correct: "latency", hint: "Opposite of speed" },
    { question: "Переведите термин: <strong>Брандмауэр</strong>", correct: "firewall", hint: "Network security" },
    { question: "Английский вариант: <strong>Твердотельный накопитель</strong>", correct: "ssd", hint: "Solid State ___" }
];

function loadInputExercises() {
    const container = document.getElementById('input-exercises');
    if (!container) return;
    
    let html = '';
    inputExercisesData.forEach((ex, idx) => {
        html += `
            <div class="input-card" data-idx="${idx}">
                <div class="question-text">${idx+1}. ${ex.question}</div>
                <input type="text" class="answer-input" placeholder="Введите ответ на английском..." data-idx="${idx}">
                <div class="hint" style="font-size:0.8rem; color:#71717a; margin-top:0.3rem;">💡 Подсказка: ${ex.hint}</div>
            </div>
        `;
    });
    container.innerHTML = html;
    
    const savedInputs = localStorage.getItem('inputAnswers');
    if (savedInputs) {
        const answers = JSON.parse(savedInputs);
        const inputs = document.querySelectorAll('.answer-input');
        inputs.forEach((input, idx) => {
            if (answers[idx]) input.value = answers[idx];
        });
    }
}

function saveInputAnswers() {
    const inputs = document.querySelectorAll('.answer-input');
    const answers = [];
    inputs.forEach(input => answers.push(input.value.trim().toLowerCase()));
    localStorage.setItem('inputAnswers', JSON.stringify(answers));
    return answers;
}

function checkInputExercises() {
    const answers = saveInputAnswers();
    let correctCount = 0;
    answers.forEach((ans, idx) => {
        const correctAns = inputExercisesData[idx].correct.toLowerCase();
        if (ans === correctAns) correctCount++;
        else if (correctAns.includes(ans) && ans.length > 3) correctCount += 0.5;
    });
    const percent = Math.round((correctCount / inputExercisesData.length) * 100);
    const resultDiv = document.getElementById('input-result');
    resultDiv.innerHTML = `<strong>Результат:</strong> ${correctCount} из ${inputExercisesData.length} (${percent}%)<br>
    <small>📌 За каждый ответ — 1 балл</small>`;
    
    localStorage.setItem('inputScore', JSON.stringify({ correct: correctCount, total: inputExercisesData.length, percent }));
    updateProgressStats();
}

function updateProgressStats() {
    const quizScore = JSON.parse(localStorage.getItem('quizScore')) || { correct: 0, total: 0 };
    const inputScore = JSON.parse(localStorage.getItem('inputScore')) || { correct: 0, total: 0 };
    
    const totalTasks = quizScore.total + inputScore.total;
    const totalCorrect = quizScore.correct + inputScore.correct;
    const overallPercent = totalTasks > 0 ? Math.round((totalCorrect / totalTasks) * 100) : 0;
    
    localStorage.setItem('overallProgress', JSON.stringify({
        totalCorrect, totalTasks, overallPercent,
        quizCorrect: quizScore.correct, quizTotal: quizScore.total,
        inputCorrect: inputScore.correct, inputTotal: inputScore.total
    }));
}

function displayProgress() {
    const stats = JSON.parse(localStorage.getItem('overallProgress'));
    if (!stats || stats.totalTasks === 0) {
        const container = document.getElementById('progress-stats');
        if (container) {
            container.innerHTML = '<div class="result-box">📭 Пока нет результатов. Пройдите тесты на странице "Задачи".</div>';
        }
        return;
    }
    
    const html = `
        <div class="stats-cards">
            <div class="stat-card"><div class="stat-number">${stats.quizCorrect}/${stats.quizTotal}</div><div>Тестовые задания (10)</div></div>
            <div class="stat-card"><div class="stat-number">${stats.inputCorrect}/${stats.inputTotal}</div><div>Упражнения с вводом (10)</div></div>
            <div class="stat-card"><div class="stat-number">${stats.overallPercent}%</div><div>Общий прогресс</div></div>
        </div>
        <div class="result-box">🏆 Общий результат: ${stats.totalCorrect} из ${stats.totalTasks} верных ответов</div>
    `;
    const container = document.getElementById('progress-stats');
    if (container) container.innerHTML = html;
}

// ГЛОССАРИЙ (24 термина)
function loadGlossary() {
    const glossary = [
        { term: "API", def: "Application Programming Interface — интерфейс для взаимодействия программ" },
        { term: "CPU", def: "Central Processing Unit — центральный процессор" },
        { term: "DNS", def: "Domain Name System — система доменных имен" },
        { term: "Firewall", def: "Межсетевой экран для защиты сети" },
        { term: "GPU", def: "Graphics Processing Unit — видеокарта" },
        { term: "RAM", def: "Random Access Memory — оперативная память" },
        { term: "SSD", def: "Solid State Drive — твердотельный накопитель" },
        { term: "Router", def: "Маршрутизатор, направляющий трафик в сети" },
        { term: "Bandwidth", def: "Пропускная способность канала" },
        { term: "Latency", def: "Задержка передачи данных" },
        { term: "Compiler", def: "Программа, переводящая код в машинный язык" },
        { term: "Framework", def: "Набор библиотек для разработки" },
        { term: "IDE", def: "Integrated Development Environment — среда разработки" },
        { term: "HTTP", def: "HyperText Transfer Protocol — протокол передачи данных" },
        { term: "HTTPS", def: "Защищенная версия HTTP с шифрованием" },
        { term: "JSON", def: "JavaScript Object Notation — формат обмена данными" },
        { term: "XML", def: "Extensible Markup Language — язык разметки" },
        { term: "SQL", def: "Structured Query Language — язык запросов к базам данных" },
        { term: "NoSQL", def: "Нереляционная база данных" },
        { term: "Cache", def: "Кэш — промежуточное хранилище для ускорения доступа" },
        { term: "Debugging", def: "Отладка — поиск и исправление ошибок" },
        { term: "Repository", def: "Репозиторий — хранилище кода" },
        { term: "Virtualization", def: "Виртуализация — создание виртуальных версий ресурсов" },
        { term: "Encryption", def: "Шифрование данных для защиты" }
    ];
    
    const container = document.getElementById('glossary-container');
    if (!container) return;
    
    let html = '<div class="glossary-list">';
    glossary.forEach(item => {
        html += `<div class="glossary-item"><strong>${item.term}</strong> — ${item.def}</div>`;
    });
    html += '</div>';
    container.innerHTML = html;
}

// Привязка кнопок
document.addEventListener('DOMContentLoaded', () => {
    const submitQuiz = document.getElementById('submit-quiz');
    if (submitQuiz) submitQuiz.addEventListener('click', checkQuiz);
    
    const submitInput = document.getElementById('submit-input');
    if (submitInput) submitInput.addEventListener('click', checkInputExercises);
});

function loadSavedResults() {
    const savedQuiz = localStorage.getItem('quizScore');
    const savedInput = localStorage.getItem('inputScore');
    if (savedQuiz && document.getElementById('quiz-result')) {
        const q = JSON.parse(savedQuiz);
        document.getElementById('quiz-result').innerHTML = `<strong>Предыдущий результат:</strong> ${q.correct} из ${q.total}`;
    }
    if (savedInput && document.getElementById('input-result')) {
        const inp = JSON.parse(savedInput);
        document.getElementById('input-result').innerHTML = `<strong>Предыдущий результат:</strong> ${inp.correct} из ${inp.total}`;
    }
}
const ADMIN_CREDENTIALS = {
  username: "serera.s",
  password: "serera12ad"
};

const DEFAULT_USERS = {
  "ashanafi.l": {
    name: "Ashanafi Lerago",
    password: "serera12a",
    stream: "Natural Science"
  },
  "dubale.g": {
    name: "Dubale Gegebriel",
    password: "serera12b",
    stream: "Social Science"
  },
  "habitamu.a": {
    name: "Habitamu Adise",
    password: "serera12c",
    stream: "Natural Science"
  },
  "feleke.a": {
    name: "Feleke Anshiso",
    password: "serera12d",
    stream: "Social Science"
  },
  "birtukan.l": {
    name: "Birtukan Lemma",
    password: "serera12e",
    stream: "Natural Science"
  },
  "tirunesh.p": {
    name: "Tirunesh Petros",
    password: "serera12f",
    stream: "Social Science"
  },
  "samuel.h": {
    name: "Samuel Haile",
    password: "serera12g",
    stream: "Natural Science"
  },
  "rahel.d": {
    name: "Rahel Desta",
    password: "serera12h",
    stream: "Social Science"
  },
  "nahom.w": {
    name: "Nahom Worku",
    password: "serera12i",
    stream: "Natural Science"
  }
};

const STORAGE_KEYS = {
  users: "serera_bio_users_v1",
  examAllowed: "serera_bio_exam_allowed_v1",
  submissions: "serera_bio_submissions_v1",
  attendance: "serera_bio_attendance_v1",
  examConfig: "serera_bio_exam_config_v1",
  attempts: "serera_bio_attempts_v1",
  questions: "serera_bio_questions_v1"
};

function cloneDefaults() {
  return JSON.parse(JSON.stringify(DEFAULT_USERS));
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getUsers() {
  const existing = localStorage.getItem(STORAGE_KEYS.users);

  if (!existing) {
    const defaults = cloneDefaults();
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(defaults));
    return defaults;
  }

  return readStorage(STORAGE_KEYS.users, cloneDefaults());
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
}

function isExamAllowed() {
  return localStorage.getItem(STORAGE_KEYS.examAllowed) === "true";
}

function setExamAllowed(value) {
  localStorage.setItem(STORAGE_KEYS.examAllowed, value ? "true" : "false");
}

function getSubmissions() {
  return readStorage(STORAGE_KEYS.submissions, {});
}

function saveSubmissions(submissions) {
  localStorage.setItem(STORAGE_KEYS.submissions, JSON.stringify(submissions));
}

function getAttendance() {
  return readStorage(STORAGE_KEYS.attendance, {});
}

function saveAttendance(attendance) {
  localStorage.setItem(STORAGE_KEYS.attendance, JSON.stringify(attendance));
}

const DEFAULT_EXAM_CONFIG = {
  title: "Biology Mock Final Examination",
  durationMinutes: 30,
  questionCount: 30,
  marksPerQuestion: 2
};

function getExamConfig() {
  return {
    ...DEFAULT_EXAM_CONFIG,
    ...readStorage(STORAGE_KEYS.examConfig, {})
  };
}

function saveExamConfig(config) {
  localStorage.setItem(STORAGE_KEYS.examConfig, JSON.stringify(config));
}

function getAttempts() {
  return readStorage(STORAGE_KEYS.attempts, {});
}

function saveAttempts(data) {
  localStorage.setItem(STORAGE_KEYS.attempts, JSON.stringify(data));
}

/* QUESTION BANK */

function getQuestionBank() {
  const saved = readStorage(STORAGE_KEYS.questions, null);
  const source = Array.isArray(saved) ? saved : QUESTIONS;

  return source.map((question, index) => ({
    ...question,
    id: question.id || `question-${index + 1}`
  }));
}

function saveQuestionBank(items) {
  localStorage.setItem(STORAGE_KEYS.questions, JSON.stringify(items));
}

/* RANDOM QUESTION ORDER */

function shuffleArray(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

/* GET A RANDOM QUESTION SET FOR EACH STUDENT */

function getQuestionSet(username) {
  const bank = getQuestionBank();
  const config = getExamConfig();
  const attempts = getAttempts();

  if (attempts[username]?.questions?.length) {
    return attempts[username].questions;
  }

  if (attempts[username]?.questionIds?.length) {
    return attempts[username].questionIds
      .map(id => bank[Number(id)])
      .filter(Boolean);
  }

  const count = Math.min(
    Math.max(1, Number(config.questionCount) || bank.length),
    bank.length
  );

  const ids = shuffleArray(
    bank.map((_, index) => index)
  ).slice(0, count);

  const selected = ids.map(id => bank[id]);

  attempts[username] = {
    questionIds: ids,
    questions: selected,
    startedAt: null
  };

  saveAttempts(attempts);

  return selected;
}

/* CURRENT EXAM STATE */

let currentUser = null;
let currentIndex = 0;
let answers = [];
let currentQuestions = [];
let examTimerId = null;
let preExamTimerId = null;
let pollId = null;
let remainingExamSec = 30 * 60;

/* SCREEN CONTROL */

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.remove("active");
  });

  document.getElementById(id).classList.add("active");
}

/* TIMER FORMAT */

function formatClock(seconds) {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  return `${minutes}:${secs}`;
}

/* EXAM PERMISSION STATUS */

function updateExamStatusPill() {
  const allowed = isExamAllowed();

  const pill = document.getElementById("admin-exam-status");

  if (pill) {
    pill.textContent = allowed
      ? "Allowed (2-Min Countdown Active)"
      : "Locked";

    pill.className = `status-pill ${
      allowed ? "status-open" : "status-locked"
    }`;
  }

  const notice = document.getElementById("start-permission-notice");

  if (notice) {
    notice.textContent = allowed
      ? "Admin has allowed the exam. Click Start Exam to begin the 2-minute countdown."
      : "Waiting for admin to allow exam start. Once allowed, a 2-minute countdown runs before the exam begins.";
  }
}

/* LOGIN */

function handleLogin() {
  const username = document
    .getElementById("username-input")
    .value
    .trim()
    .toLowerCase();

  const password = document.getElementById("password-input").value;
  const errorElement = document.getElementById("login-error");

  errorElement.textContent = "";

  if (
    username === ADMIN_CREDENTIALS.username &&
    password === ADMIN_CREDENTIALS.password
  ) {
    currentUser = null;
    refreshAdminDashboard();
    showScreen("admin-screen");
    return;
  }

  const users = getUsers();
  const student = users[username];

  if (!student || student.password !== password) {
    errorElement.textContent = "Invalid username or password.";
    return;
  }

  currentUser = {
    username,
    ...student
  };

  const attendance = getAttendance();

  attendance[username] = {
    status: "Present",
    at: new Date().toISOString()
  };

  saveAttendance(attendance);

  const submissions = getSubmissions();

  if (submissions[username]) {
    renderStudentResultScreen(username);
    showScreen("result-screen");
    return;
  }

  document.getElementById("profile-name").textContent = student.name;
  document.getElementById("profile-username").textContent = username;
  document.getElementById("profile-stream").textContent = student.stream;

  const config = getExamConfig();

  const totalQuestions = Math.min(
    config.questionCount,
    getQuestionBank().length
  );

  document.getElementById("profile-total-q").textContent = totalQuestions;
  document.getElementById("profile-duration").textContent =
    `${config.durationMinutes} Minutes`;

  document.getElementById("profile-total-marks").textContent =
    totalQuestions * config.marksPerQuestion;

  const examTitleElement = document.querySelector(
    "#welcome-screen .school-name"
  );

  if (examTitleElement) {
    examTitleElement.textContent = config.title;
  }

  updateExamStatusPill();
  showScreen("welcome-screen");
}

/* TWO-MINUTE COUNTDOWN */

function startPreExamCountdown() {
  if (!isExamAllowed()) {
    alert("Exam start is currently locked by the administrator.");
    return;
  }

  if (preExamTimerId) return;

  document.getElementById("start-exam-btn").disabled = true;
  document.getElementById("pre-exam-countdown-box").classList.remove("hidden");

  let seconds = 120;

  document.getElementById("pre-exam-timer").textContent =
    formatClock(seconds);

  preExamTimerId = setInterval(() => {
    seconds--;

    document.getElementById("pre-exam-timer").textContent =
      formatClock(Math.max(0, seconds));

    if (seconds <= 0) {
      clearInterval(preExamTimerId);
      preExamTimerId = null;
      beginExam();
    }
  }, 1000);
}

/* BEGIN EXAM */

function beginExam() {
  const config = getExamConfig();

  currentQuestions = getQuestionSet(currentUser.username);
  currentIndex = 0;
  answers = new Array(currentQuestions.length).fill(null);

  remainingExamSec =
    Math.max(1, Number(config.durationMinutes) || 30) * 60;

  const attempts = getAttempts();

  attempts[currentUser.username] = {
    ...(attempts[currentUser.username] || {}),
    startedAt: new Date().toISOString()
  };

  saveAttempts(attempts);

  document.getElementById("q-total").textContent =
    currentQuestions.length;

  document.getElementById("timer-display").textContent =
    formatClock(remainingExamSec);

  showScreen("quiz-screen");
  renderQuestion();

  clearInterval(examTimerId);

  examTimerId = setInterval(() => {
    remainingExamSec--;

    const timerElement = document.getElementById("timer-display");

    timerElement.textContent =
      formatClock(Math.max(0, remainingExamSec));

    timerElement.className =
      remainingExamSec <= 60
        ? "danger"
        : remainingExamSec <= 300
          ? "warn"
          : "";

    if (remainingExamSec <= 0) {
      submitExam(true);
    }
  }, 1000);
}

/* DISPLAY QUESTION */

function renderQuestion() {
  const item = currentQuestions[currentIndex];

  if (!item) return;

  const answeredTotal = answers.filter(
    answer => answer !== null
  ).length;

  document.getElementById("q-num").textContent =
    currentIndex + 1;

  document.getElementById("answered-count").textContent =
    `Answered: ${answeredTotal} / ${currentQuestions.length}`;

  document.getElementById("prog-fill").style.width =
    `${((currentIndex + 1) / currentQuestions.length) * 100}%`;

  document.getElementById("question-text").textContent =
    `${currentIndex + 1}. ${item.q}`;

  const container = document.getElementById("answers-container");

  container.innerHTML = "";

  item.options.forEach((option, index) => {
    const label = document.createElement("label");

    label.className =
      `answer-label ${
        answers[currentIndex] === index ? "selected" : ""
      }`;

    label.innerHTML = `
      <input
        type="radio"
        name="opt"
        value="${index}"
        ${answers[currentIndex] === index ? "checked" : ""}
      >
      <span class="custom-check"></span>
      <span>${option}</span>
    `;

    label.addEventListener("click", () => {
      answers[currentIndex] = index;
      renderQuestion();
    });

    container.appendChild(label);
  });

  /* QUESTION NUMBER NAVIGATION */

  const navigationGrid = document.getElementById("question-nav-grid");

  navigationGrid.innerHTML = "";

  currentQuestions.forEach((question, index) => {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = index + 1;

    button.className =
      `q-jump-btn ${
        answers[index] !== null ? "answered" : ""
      } ${
        index === currentIndex ? "current" : ""
      }`;

    button.addEventListener("click", () => {
      currentIndex = index;
      renderQuestion();
    });

    navigationGrid.appendChild(button);
  });

  document.getElementById("prev-btn").disabled =
    currentIndex === 0;

  document.getElementById("next-btn").textContent =
    currentIndex === currentQuestions.length - 1
      ? "Submit Exam"
      : "Next →";
}

/* SUBMIT EXAM */

function submitExam(auto = false) {
  if (!auto) {
    const unanswered = answers.filter(
      answer => answer === null
    ).length;

    if (
      unanswered > 0 &&
      !confirm(
        `You have ${unanswered} unanswered question(s). Submit anyway?`
      )
    ) {
      return;
    }
  }

  clearInterval(examTimerId);

  const config = getExamConfig();

  let score = 0;

  currentQuestions.forEach((question, index) => {
    if (answers[index] === question.answer) {
      score += config.marksPerQuestion;
    }
  });

  const submissions = getSubmissions();

  submissions[currentUser.username] = {
    score,

    total:
      currentQuestions.length * config.marksPerQuestion,

    questionIds:
      getAttempts()[currentUser.username]?.questionIds || [],

    questions: currentQuestions.map(question => ({
      ...question
    })),

    answers: [...answers],

    released: false,

    submittedAt: new Date().toISOString()
  };

  saveSubmissions(submissions);

  renderStudentResultScreen(currentUser.username);
  showScreen("result-screen");
}

/* STUDENT RESULT SCREEN */

function renderStudentResultScreen(username) {
  const users = getUsers();
  const submission = getSubmissions()[username];
  const savedAttempt = getAttempts()[username];

  const resultQuestions = submission?.questions?.length
    ? submission.questions
    : (
        savedAttempt?.questions?.length
          ? savedAttempt.questions
          : (
              submission?.questionIds
                ? submission.questionIds
                    .map(id => getQuestionBank()[Number(id)])
                    .filter(Boolean)
                : getQuestionBank()
            )
      );

  document.getElementById("result-student-name").textContent =
    `${users[username]?.name || username} (${username})`;

  const resultButton = document.getElementById("check-result-btn");
  const reviewButton = document.getElementById("toggle-review-btn");
  const reviewList = document.getElementById("review-list");

  if (submission && submission.released) {
    const percentage = (
      (submission.score / submission.total) * 100
    ).toFixed(1);

    document.getElementById("waiting-box").classList.add("hidden");
    document.getElementById("score-panel").classList.remove("hidden");

    document.getElementById("final-score").textContent =
      submission.score;

    document.getElementById("score-denom").textContent =
      `OUT OF ${submission.total}`;

    document.getElementById("score-pct").textContent =
      `${percentage}%`;

    resultButton.disabled = false;
    resultButton.textContent = "Result Released";

    reviewButton.classList.remove("hidden");

    reviewList.innerHTML = resultQuestions.map((question, index) => {
      const chosenAnswer = submission.answers?.[index];
      const correct = chosenAnswer === question.answer;

      return `
        <div class="review-item ${correct ? "ok" : "bad"}">
          <strong>Q${index + 1}:</strong> ${question.q}<br>

          <span>
            Your answer:
            ${
              chosenAnswer !== null && chosenAnswer !== undefined
                ? question.options[chosenAnswer]
                : "Unanswered"
            }
          </span>

          |

          <span>
            Correct:
            <strong>${question.options[question.answer]}</strong>
          </span>

          ${
            question.explanation
              ? `<p class="review-explanation">Explanation: ${question.explanation}</p>`
              : ""
          }
        </div>
      `;
    }).join("");

  } else {
    document.getElementById("waiting-box").classList.remove("hidden");
    document.getElementById("score-panel").classList.add("hidden");

    resultButton.disabled = true;
    resultButton.textContent = "Waiting for Admin Release";

    reviewButton.classList.add("hidden");
    reviewList.classList.add("hidden");
  }
}

/* REFRESH ADMIN DASHBOARD */

function refreshAdminDashboard() {
  updateExamStatusPill();
  renderAdminKpis();
  renderStudentsTable();
  renderSubmissionsTable();
  renderQuestionBank();
}

/* ADMIN DASHBOARD STATISTICS */

function renderAdminKpis() {
  const users = getUsers();
  const submissions = getSubmissions();
  const attendance = getAttendance();

  const totalStudents = Object.keys(users).length;
  const config = getExamConfig();

  const presentCount = Object.keys(users).filter(
    username => Boolean(attendance[username])
  ).length;

  const submitted = Object.values(submissions);

  const releasedCount = submitted.filter(
    submission => submission.released
  ).length;

  const average = submitted.length
    ? (
        submitted.reduce(
          (total, submission) => total + submission.score,
          0
        ) / submitted.length
      ).toFixed(1)
    : "0.0";

  document.getElementById("admin-kpis").innerHTML = `
    <div class="kpi-card">
      <div class="val">${presentCount}/${totalStudents}</div>
      <div class="lbl">Present</div>
    </div>

    <div class="kpi-card">
      <div class="val">${submitted.length}</div>
      <div class="lbl">Submitted</div>
    </div>

    <div class="kpi-card">
      <div class="val">${releasedCount}</div>
      <div class="lbl">Released</div>
    </div>

    <div class="kpi-card">
      <div class="val">${average}/${config.questionCount * config.marksPerQuestion}</div>
      <div class="lbl">Avg Score</div>
    </div>
  `;
}

/* STUDENT TABLE */

function renderStudentsTable() {
  const users = getUsers();
  const tbody = document.getElementById("admin-students-tbody");

  tbody.innerHTML = "";

  Object.entries(users).forEach(([username, info]) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${username}</td>
      <td>${info.name}</td>
      <td>${info.stream}</td>
      <td><code>${info.password}</code></td>
      <td>
        <button
          type="button"
          class="small-btn"
          data-edit="${username}"
        >Edit</button>

        <button
          type="button"
          class="small-btn btn-danger"
          data-del="${username}"
        >Delete</button>
      </td>
    `;

    tbody.appendChild(row);
  });

  tbody.querySelectorAll("[data-edit]").forEach(button => {
    button.addEventListener("click", () => {
      const username = button.dataset.edit;
      const info = getUsers()[username];

      document.getElementById("edit-username").value = username;
      document.getElementById("edit-name").value = info.name;
      document.getElementById("edit-password").value = info.password;
      document.getElementById("edit-stream").value = info.stream;
    });
  });

  tbody.querySelectorAll("[data-del]").forEach(button => {
    button.addEventListener("click", () => {
      const username = button.dataset.del;

      if (!confirm(`Delete student ${username}?`)) {
        return;
      }

      const usersNow = getUsers();

      delete usersNow[username];

      saveUsers(usersNow);
      refreshAdminDashboard();
    });
  });
}

/* SUBMISSIONS TABLE */

function renderSubmissionsTable() {
  const users = getUsers();
  const submissions = getSubmissions();
  const attendance = getAttendance();

  const tbody = document.getElementById("admin-submissions-tbody");

  tbody.innerHTML = "";

  Object.entries(users).forEach(([username, info]) => {
    const submission = submissions[username];
    const present = Boolean(attendance[username]);

    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${info.name}</td>
      <td>${username}</td>

      <td>
        <span class="status-pill ${
          present ? "status-progress" : "status-absent"
        }">
          ${present ? "Present" : "Absent"}
        </span>
      </td>

      <td>
        ${
          submission
            ? `${submission.score} / ${submission.total}`
            : "—"
        }
      </td>

      <td>
        <span class="status-pill ${
          submission?.released ? "status-open" : "status-locked"
        }">
          ${
            submission
              ? (submission.released ? "Released" : "Held")
              : "Pending"
          }
        </span>
      </td>

      <td>
        ${
          submission
            ? `<button type="button" class="small-btn release" data-rel="${username}">
                 ${submission.released ? "Unrelease" : "Release"}
               </button>`
            : "—"
        }
      </td>
    `;

    tbody.appendChild(row);
  });

  tbody.querySelectorAll("[data-rel]").forEach(button => {
    button.addEventListener("click", () => {
      const submissionsNow = getSubmissions();
      const username = button.dataset.rel;

      if (submissionsNow[username]) {
        submissionsNow[username].released =
          !submissionsNow[username].released;

        saveSubmissions(submissionsNow);
        refreshAdminDashboard();
      }
    });
  });
}

/* EXPORT CSV RESULTS */

function exportCsv() {
  const users = getUsers();
  const submissions = getSubmissions();
  const attendance = getAttendance();
  const config = getExamConfig();

  const rows = [
    [
      "Username",
      "Name",
      "Stream",
      "Attendance",
      "Score",
      "Total",
      "Released"
    ]
  ];

  Object.entries(users).forEach(([username, info]) => {
    const submission = submissions[username];

    rows.push([
      username,
      info.name,
      info.stream,
      attendance[username] ? "Present" : "Absent",
      submission ? submission.score : "",
      submission
        ? submission.total
        : config.questionCount * config.marksPerQuestion,
      submission?.released ? "Yes" : "No"
    ]);
  });

  const csv = rows
    .map(row =>
      row
        .map(value => `"${String(value).replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\n");

  const blob = new Blob(
    [csv],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "serera-biology-mock-results.csv";
  link.click();

  URL.revokeObjectURL(url);
}

/* LOG OUT */

function logoutToLogin() {
  clearInterval(examTimerId);
  clearInterval(preExamTimerId);

  preExamTimerId = null;
  currentUser = null;

  document.getElementById("start-exam-btn").disabled = false;

  document
    .getElementById("pre-exam-countdown-box")
    .classList.add("hidden");

  document.getElementById("password-input").value = "";

  showScreen("login-screen");
}

/* LOGIN AND NAVIGATION EVENTS */

document.getElementById("login-btn")
  .addEventListener("click", handleLogin);

document.getElementById("start-exam-btn")
  .addEventListener("click", startPreExamCountdown);

document.getElementById("prev-btn")
  .addEventListener("click", () => {
    if (currentIndex > 0) {
      currentIndex--;
      renderQuestion();
    }
  });

document.getElementById("next-btn")
  .addEventListener("click", () => {
    if (currentIndex < currentQuestions.length - 1) {
      currentIndex++;
      renderQuestion();
    } else {
      submitExam(false);
    }
  });

document.getElementById("admin-logout-btn")
  .addEventListener("click", logoutToLogin);

document.getElementById("student-logout-btn")
  .addEventListener("click", logoutToLogin);

document.getElementById("result-logout-btn")
  .addEventListener("click", logoutToLogin);

/* ANSWER REVIEW BUTTON */

document.getElementById("toggle-review-btn")
  .addEventListener("click", () => {
    const list = document.getElementById("review-list");

    const hidden = list.classList.toggle("hidden");

    document.getElementById("toggle-review-btn").textContent =
      hidden ? "Show Answer Review" : "Hide Answer Review";
  });

/* ADMIN TAB NAVIGATION */

document.querySelectorAll(".tab-btn").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(tab => {
      tab.classList.remove("active");
    });

    button.classList.add("active");

    [
      "tab-control",
      "tab-students",
      "tab-results",
      "tab-questions",
      "tab-exam-builder"
    ].forEach(id => {
      document.getElementById(id).classList.toggle(
        "hidden",
        id !== button.dataset.tab
      );
    });
  });
});

/* CLEAR QUESTION FORM */

function clearQuestionForm() {
  document.getElementById("question-edit-id").value = "";
  document.getElementById("question-text-input").value = "";

  for (let i = 0; i < 4; i++) {
    document.getElementById(`question-option-${i}`).value = "";
  }

  document.getElementById("question-correct-input").value = "0";
  document.getElementById("question-explanation-input").value = "";

  document.getElementById("save-question-btn").textContent =
    "Save Question";
}

/* DISPLAY QUESTION BANK */

function renderQuestionBank() {
  const bank = getQuestionBank();

  const tbody = document.getElementById("admin-questions-tbody");

  if (!tbody) return;

  document.getElementById("question-list-count").textContent =
    bank.length;

  document.getElementById("question-bank-count").textContent =
    bank.length;

  tbody.innerHTML = "";

  bank.forEach((question, index) => {
    const row = document.createElement("tr");

    const numberCell = document.createElement("td");
    numberCell.textContent = index + 1;

    const questionCell = document.createElement("td");
    questionCell.textContent = question.q;

    const correctCell = document.createElement("td");
    correctCell.textContent =
      question.options?.[question.answer] || "—";

    const actionsCell = document.createElement("td");

    /* EDIT BUTTON */

    const editButton = document.createElement("button");

    editButton.type = "button";
    editButton.className = "small-btn";
    editButton.textContent = "Edit";

    editButton.addEventListener("click", () => {
      document.getElementById("question-edit-id").value =
        question.id;

      document.getElementById("question-text-input").value =
        question.q;

      for (let i = 0; i < 4; i++) {
        document.getElementById(`question-option-${i}`).value =
          question.options?.[i] || "";
      }

      document.getElementById("question-correct-input").value =
        String(question.answer ?? 0);

      document.getElementById("question-explanation-input").value =
        question.explanation || "";

      document.getElementById("save-question-btn").textContent =
        "Update Question";

      document.getElementById("question-text-input").focus();
    });

    /* DELETE BUTTON */

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.className = "small-btn btn-danger";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
      if (!confirm(`Delete question ${index + 1}?`)) {
        return;
      }

      const updatedBank = getQuestionBank().filter(
        item => item.id !== question.id
      );

      saveQuestionBank(updatedBank);

      document.getElementById("question-admin-msg").textContent =
        "Question deleted from the bank.";

      renderQuestionBank();
      loadExamBuilderFields();
    });

    actionsCell.append(
      editButton,
      document.createTextNode(" "),
      deleteButton
    );

    row.append(
      numberCell,
      questionCell,
      correctCell,
      actionsCell
    );

    tbody.appendChild(row);
  });

  if (bank.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 4;
    cell.textContent =
      "No questions yet. Add your first question above.";

    row.appendChild(cell);
    tbody.appendChild(row);
  }
}

/* SAVE OR UPDATE QUESTION */

document.getElementById("save-question-btn")
  .addEventListener("click", () => {
    const message = document.getElementById("question-admin-msg");

    const questionText = document
      .getElementById("question-text-input")
      .value
      .trim();

    const options = Array.from(
      { length: 4 },
      (_, index) =>
        document
          .getElementById(`question-option-${index}`)
          .value
          .trim()
    );

    const answer = Number(
      document.getElementById("question-correct-input").value
    );

    const explanation = document
      .getElementById("question-explanation-input")
      .value
      .trim();

    if (!questionText || options.some(option => !option)) {
      message.textContent =
        "Enter the question and all four answer choices.";
      return;
    }

    const bank = getQuestionBank();

    const editId =
      document.getElementById("question-edit-id").value;

    if (editId) {
      const index = bank.findIndex(
        item => item.id === editId
      );

      if (index >= 0) {
        bank[index] = {
          ...bank[index],
          q: questionText,
          options,
          answer,
          explanation
        };
      }
    } else {
      bank.push({
        id: `question-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        q: questionText,
        options,
        answer,
        explanation
      });
    }

    saveQuestionBank(bank);

    message.textContent = editId
      ? "Question updated successfully."
      : "New question added successfully.";

    clearQuestionForm();
    renderQuestionBank();
    loadExamBuilderFields();
  });

/* CLEAR QUESTION FORM BUTTON */

document.getElementById("clear-question-form-btn")
  .addEventListener("click", clearQuestionForm);

/* LOAD EXAM SETTINGS */

function loadExamBuilderFields() {
  const config = getExamConfig();

  document.getElementById("exam-title-input").value =
    config.title;

  document.getElementById("exam-duration-input").value =
    config.durationMinutes;

  document.getElementById("exam-question-count-input").value =
    config.questionCount;

  document.getElementById("exam-marks-input").value =
    config.marksPerQuestion;

  document.getElementById("question-bank-count").textContent =
    getQuestionBank().length;
}

loadExamBuilderFields();

/* SAVE EXAM SETTINGS */

document.getElementById("save-exam-config-btn")
  .addEventListener("click", () => {
    const title = document
      .getElementById("exam-title-input")
      .value
      .trim();

    const durationMinutes = Number(
      document.getElementById("exam-duration-input").value
    );

    const questionCount = Number(
      document.getElementById("exam-question-count-input").value
    );

    const marksPerQuestion = Number(
      document.getElementById("exam-marks-input").value
    );

    const message = document.getElementById("exam-config-msg");

    const bankLength = getQuestionBank().length;

    if (!bankLength) {
      message.textContent =
        "Add at least one question before configuring the exam.";
      return;
    }

    if (
      !title ||
      !Number.isInteger(durationMinutes) ||
      durationMinutes < 1 ||
      !Number.isInteger(questionCount) ||
      questionCount < 1 ||
      questionCount > bankLength ||
      !Number.isInteger(marksPerQuestion) ||
      marksPerQuestion < 1
    ) {
      message.textContent =
        `Enter a title, duration and marks above zero, and 1 to ${bankLength} questions.`;
      return;
    }

    saveExamConfig({
      title,
      durationMinutes,
      questionCount,
      marksPerQuestion
    });

    message.textContent =
      "Examination settings saved on this browser.";

    refreshAdminDashboard();
  });

/* ALLOW OR LOCK EXAM */

document.getElementById("allow-exam-btn")
  .addEventListener("click", () => {
    setExamAllowed(true);
    updateExamStatusPill();
  });

document.getElementById("lock-exam-btn")
  .addEventListener("click", () => {
    setExamAllowed(false);
    updateExamStatusPill();
  });

/* SAVE STUDENT */

document.getElementById("save-student-btn")
  .addEventListener("click", () => {
    const username = document
      .getElementById("edit-username")
      .value
      .trim()
      .toLowerCase();

    const name = document
      .getElementById("edit-name")
      .value
      .trim();

    const password = document
      .getElementById("edit-password")
      .value
      .trim();

    const stream =
      document.getElementById("edit-stream").value;

    const message =
      document.getElementById("student-admin-msg");

    if (!username || !name || !password) {
      message.textContent =
        "Username, name, and password are required.";
      return;
    }

    const users = getUsers();

    users[username] = {
      name,
      password,
      stream
    };

    saveUsers(users);

    message.textContent = `Saved ${username}.`;

    refreshAdminDashboard();
  });

/* RESET STUDENTS */

document.getElementById("reset-students-btn")
  .addEventListener("click", () => {
    if (!confirm("Reset all student accounts to the default list?")) {
      return;
    }

    saveUsers(cloneDefaults());

    document.getElementById("student-admin-msg").textContent =
      "Reset student accounts to defaults.";

    refreshAdminDashboard();
  });

/* RELEASE ALL RESULTS */

document.getElementById("release-all-btn")
  .addEventListener("click", () => {
    const submissions = getSubmissions();

    Object.keys(submissions).forEach(username => {
      submissions[username].released = true;
    });

    saveSubmissions(submissions);

    document.getElementById("results-admin-msg").textContent =
      "All submitted results released.";

    refreshAdminDashboard();
  });

/* ADMIN REPORT BUTTONS */

document.getElementById("refresh-submissions-btn")
  .addEventListener("click", refreshAdminDashboard);

document.getElementById("export-csv-btn")
  .addEventListener("click", exportCsv);

document.getElementById("download-pdf-report-btn")
  .addEventListener("click", () => window.print());

/* UPDATE WHEN LOCAL STORAGE CHANGES IN ANOTHER TAB */

window.addEventListener("storage", () => {
  updateExamStatusPill();

  if (
    document
      .getElementById("admin-screen")
      .classList.contains("active")
  ) {
    refreshAdminDashboard();
  }

  if (
    currentUser &&
    document
      .getElementById("result-screen")
      .classList.contains("active")
  ) {
    renderStudentResultScreen(currentUser.username);
  }
});

/* PERIODIC RESULT RELEASE CHECK */

pollId = setInterval(() => {
  updateExamStatusPill();

  if (
    currentUser &&
    document
      .getElementById("result-screen")
      .classList.contains("active")
  ) {
    renderStudentResultScreen(currentUser.username);
  }
}, 3000);
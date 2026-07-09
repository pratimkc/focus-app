const storageKeys = {
  goals: "productivity.goals",
  tasks: "productivity.tasks",
  habits: "productivity.habits",
  notes: "productivity.notes",
  theme: "productivity.theme"
};

const quotes = [
  "Small steps compound into visible momentum.",
  "Protect the first hour and the day starts listening.",
  "Clarity is a productivity tool.",
  "Finish one honest task before chasing ten shiny ones.",
  "Energy follows attention. Spend it with care.",
  "The best plan is the one you can return to calmly.",
  "Progress loves a short list."
];

const defaultHabits = [
  "Drink water",
  "Move for 10 minutes",
  "Read or learn",
  "Plan tomorrow"
];

const state = {
  goals: readStore(storageKeys.goals, []),
  tasks: readStore(storageKeys.tasks, []),
  habits: readStore(storageKeys.habits, createDefaultHabits()),
  selectedTaskId: null,
  timerMode: "focus",
  secondsLeft: 25 * 60,
  timerId: null,
  confettiPlayed: false
};

const elements = {
  date: document.querySelector("#current-date"),
  time: document.querySelector("#current-time"),
  themeToggle: document.querySelector("#theme-toggle"),
  themeIcon: document.querySelector("#theme-icon"),
  quote: document.querySelector("#quote-text"),
  goalForm: document.querySelector("#goal-form"),
  goalInput: document.querySelector("#goal-input"),
  goalList: document.querySelector("#goal-list"),
  taskForm: document.querySelector("#task-form"),
  taskInput: document.querySelector("#task-input"),
  taskPriority: document.querySelector("#task-priority"),
  taskList: document.querySelector("#task-list"),
  habitList: document.querySelector("#habit-list"),
  notesInput: document.querySelector("#notes-input"),
  saveState: document.querySelector("#save-state"),
  progressRing: document.querySelector("#progress-ring"),
  progressPercent: document.querySelector("#progress-percent"),
  progressBar: document.querySelector("#progress-bar"),
  progressCaption: document.querySelector("#progress-caption"),
  timerDisplay: document.querySelector("#timer-display"),
  timerStart: document.querySelector("#timer-start"),
  timerPause: document.querySelector("#timer-pause"),
  timerReset: document.querySelector("#timer-reset"),
  modeButtons: document.querySelectorAll(".mode-button"),
  confettiLayer: document.querySelector("#confetti-layer")
};

function readStore(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function createDefaultHabits() {
  const today = getTodayKey();
  return defaultHabits.map((title) => ({ id: uid(), title, checkedDate: "", createdDate: today }));
}

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function uid() {
  return window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
}

function updateClock() {
  const now = new Date();
  elements.date.textContent = now.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });
  elements.time.textContent = now.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
}

function applyTheme(theme) {
  document.body.classList.toggle("light-theme", theme === "light");
  elements.themeIcon.textContent = theme === "light" ? "☀" : "☾";
  localStorage.setItem(storageKeys.theme, theme);
}

function renderGoals() {
  elements.goalList.innerHTML = "";
  state.goals.forEach((goal) => {
    const item = createItem({
      item: goal,
      type: "goal",
      priority: "",
      onToggle: () => {
        goal.complete = !goal.complete;
        writeStore(storageKeys.goals, state.goals);
        renderAll();
      },
      onEdit: () => editGoal(goal.id),
      onDelete: () => deleteGoal(goal.id)
    });
    elements.goalList.append(item);
  });
}

function renderTasks() {
  elements.taskList.innerHTML = "";
  state.tasks.forEach((task) => {
    const item = createItem({
      item: task,
      type: "task",
      priority: task.priority,
      onToggle: () => {
        task.complete = !task.complete;
        writeStore(storageKeys.tasks, state.tasks);
        renderAll();
      },
      onEdit: () => editTask(task.id),
      onDelete: () => deleteTask(task.id)
    });

    item.addEventListener("click", (event) => {
      if (event.target.closest("button")) {
        return;
      }
      state.selectedTaskId = task.id;
      renderTasks();
    });
    item.addEventListener("focus", () => {
      state.selectedTaskId = task.id;
      renderTasks();
    });

    elements.taskList.append(item);
  });
}

function createItem({ item, type, priority, onToggle, onEdit, onDelete }) {
  const li = document.createElement("li");
  li.className = `item-card${item.complete ? " is-complete" : ""}${state.selectedTaskId === item.id ? " is-selected" : ""}`;
  li.tabIndex = 0;
  li.dataset.id = item.id;

  const check = document.createElement("button");
  check.className = "checkbox";
  check.type = "button";
  check.setAttribute("aria-label", `Mark ${item.title} ${item.complete ? "incomplete" : "complete"}`);
  check.textContent = item.complete ? "✓" : "";
  check.addEventListener("click", onToggle);

  const main = document.createElement("div");
  main.className = "item-main";
  const title = document.createElement("span");
  title.className = "item-title";
  title.textContent = item.title;
  main.append(title);

  if (priority) {
    const pill = document.createElement("span");
    pill.className = `priority-pill priority-${priority}`;
    pill.textContent = priority;
    main.append(pill);
  }

  const actions = document.createElement("div");
  actions.className = "item-actions";
  actions.innerHTML = `
    <button class="tiny-button" type="button" aria-label="Edit ${type}">✎</button>
    <button class="tiny-button" type="button" aria-label="Delete ${type}">×</button>
  `;
  actions.children[0].addEventListener("click", onEdit);
  actions.children[1].addEventListener("click", onDelete);

  li.append(check, main, actions);
  return li;
}

function addGoal(title) {
  state.goals.unshift({ id: uid(), title, complete: false });
  writeStore(storageKeys.goals, state.goals);
  renderAll();
}

function editGoal(id) {
  const goal = state.goals.find((item) => item.id === id);
  const nextTitle = prompt("Edit goal", goal?.title || "");
  if (!goal || !nextTitle?.trim()) {
    return;
  }
  goal.title = nextTitle.trim();
  writeStore(storageKeys.goals, state.goals);
  renderGoals();
}

function deleteGoal(id) {
  state.goals = state.goals.filter((goal) => goal.id !== id);
  writeStore(storageKeys.goals, state.goals);
  renderAll();
}

function addTask(title, priority) {
  state.tasks.unshift({ id: uid(), title, priority, complete: false });
  writeStore(storageKeys.tasks, state.tasks);
  renderAll();
}

function editTask(id) {
  const task = state.tasks.find((item) => item.id === id);
  const nextTitle = prompt("Edit task", task?.title || "");
  if (!task || !nextTitle?.trim()) {
    return;
  }
  task.title = nextTitle.trim();
  writeStore(storageKeys.tasks, state.tasks);
  renderTasks();
}

function deleteTask(id) {
  state.tasks = state.tasks.filter((task) => task.id !== id);
  if (state.selectedTaskId === id) {
    state.selectedTaskId = null;
  }
  writeStore(storageKeys.tasks, state.tasks);
  renderAll();
}

function renderHabits() {
  const today = getTodayKey();
  elements.habitList.innerHTML = "";
  state.habits.forEach((habit) => {
    const label = document.createElement("label");
    label.className = "habit-row";
    label.innerHTML = `<span>${habit.title}</span>`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = habit.checkedDate === today;
    checkbox.addEventListener("change", () => {
      habit.checkedDate = checkbox.checked ? today : "";
      writeStore(storageKeys.habits, state.habits);
    });

    label.append(checkbox);
    elements.habitList.append(label);
  });
}

function updateProgress() {
  const items = [...state.goals, ...state.tasks];
  const total = items.length;
  const complete = items.filter((item) => item.complete).length;
  const percent = total ? Math.round((complete / total) * 100) : 0;
  const degrees = percent * 3.6;

  elements.progressPercent.textContent = `${percent}%`;
  elements.progressBar.style.width = `${percent}%`;
  elements.progressRing.style.background = `conic-gradient(var(--accent) ${degrees}deg, rgba(255, 255, 255, 0.13) ${degrees}deg)`;
  elements.progressCaption.textContent = total ? `${complete} of ${total} tasks and goals complete.` : "Add a task or goal to begin.";

  if (total > 0 && complete === total && !state.confettiPlayed) {
    state.confettiPlayed = true;
    launchConfetti();
  }

  if (complete !== total) {
    state.confettiPlayed = false;
  }
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainingSeconds = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function setTimerMode(mode) {
  state.timerMode = mode;
  state.secondsLeft = mode === "focus" ? 25 * 60 : 5 * 60;
  clearInterval(state.timerId);
  state.timerId = null;
  elements.modeButtons.forEach((button) => button.classList.toggle("is-active", button.dataset.mode === mode));
  renderTimer();
}

function renderTimer() {
  elements.timerDisplay.textContent = formatTime(state.secondsLeft);
}

function startTimer() {
  if (state.timerId) {
    return;
  }
  state.timerId = setInterval(() => {
    state.secondsLeft -= 1;
    if (state.secondsLeft <= 0) {
      clearInterval(state.timerId);
      state.timerId = null;
      setTimerMode(state.timerMode === "focus" ? "break" : "focus");
      return;
    }
    renderTimer();
  }, 1000);
}

function pauseTimer() {
  clearInterval(state.timerId);
  state.timerId = null;
}

function resetTimer() {
  setTimerMode(state.timerMode);
}

// Confetti is intentionally DOM-only so the app stays offline and dependency-free.
function launchConfetti() {
  const colors = ["#6ee7f9", "#a78bfa", "#8ef0b0", "#fbbf24", "#fb7185"];
  elements.confettiLayer.innerHTML = "";
  for (let index = 0; index < 90; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[index % colors.length];
    piece.style.animationDelay = `${Math.random() * 0.45}s`;
    piece.style.setProperty("--x", `${Math.random() * 240 - 120}px`);
    elements.confettiLayer.append(piece);
  }

  setTimeout(() => {
    elements.confettiLayer.innerHTML = "";
  }, 2600);
}

function renderAll() {
  renderGoals();
  renderTasks();
  renderHabits();
  updateProgress();
}

function bindEvents() {
  elements.goalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = elements.goalInput.value.trim();
    if (!title) {
      return;
    }
    addGoal(title);
    elements.goalInput.value = "";
  });

  elements.taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = elements.taskInput.value.trim();
    if (!title) {
      return;
    }
    addTask(title, elements.taskPriority.value);
    elements.taskInput.value = "";
  });

  elements.themeToggle.addEventListener("click", () => {
    const isLight = document.body.classList.contains("light-theme");
    applyTheme(isLight ? "dark" : "light");
  });

  elements.notesInput.addEventListener("input", () => {
    localStorage.setItem(storageKeys.notes, elements.notesInput.value);
    elements.saveState.textContent = "Saving...";
    setTimeout(() => {
      elements.saveState.textContent = "Saved";
    }, 220);
  });

  elements.modeButtons.forEach((button) => {
    button.addEventListener("click", () => setTimerMode(button.dataset.mode));
  });

  elements.timerStart.addEventListener("click", startTimer);
  elements.timerPause.addEventListener("click", pauseTimer);
  elements.timerReset.addEventListener("click", resetTimer);

  // Keyboard shortcuts stay focused on productivity controls without hijacking text editing.
  document.addEventListener("keydown", (event) => {
    const isEditing = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
    if (isEditing) {
      return;
    }

    if (event.key === "Delete" && state.selectedTaskId) {
      deleteTask(state.selectedTaskId);
    }
  });
}

function init() {
  const savedTheme = localStorage.getItem(storageKeys.theme) || "dark";
  applyTheme(savedTheme);
  elements.quote.textContent = quotes[Math.floor(Math.random() * quotes.length)];
  elements.notesInput.value = localStorage.getItem(storageKeys.notes) || "";
  updateClock();
  setInterval(updateClock, 1000);
  bindEvents();
  renderTimer();
  renderAll();
}

init();

document.addEventListener("DOMContentLoaded", function() {
const LS_TASKS = "tm_tasks_v1";
const LS_THEME = "tm_theme_v1";
let tasks = JSON.parse(localStorage.getItem(LS_TASKS) || "[]");
const titleInput = document.getElementById("titleInput");
const descInput = document.getElementById("descInput");
const priorityInput = document.getElementById("priorityInput");
const addBtn = document.getElementById("addBtn");
const clearBtn = document.getElementById("clearBtn");
const toggleThemeBtn = document.getElementById("toggleTheme");
const filterSelect = document.getElementById("filterSelect");
const searchInput = document.getElementById("searchInput");
const taskList = document.getElementById("taskList");
function saveTasks(){ localStorage.setItem(LS_TASKS, JSON.stringify(tasks)); }
function renderTasks(){
  const filter = filterSelect ? filterSelect.value : "all";
  const search = searchInput ? searchInput.value.toLowerCase() : "";
  taskList.innerHTML = "";
  const filtered = tasks.filter(task => {
    const matchesFilter = filter === "all" || task.priority === filter;
    const matchesSearch = task.title.toLowerCase().includes(search) || (task.description || "").toLowerCase().includes(search);
    return matchesFilter && matchesSearch;
  });
  if(filtered.length === 0){
    taskList.innerHTML = '<p style="opacity:0.7;">No tasks found.</p>';
    return;
  }
  filtered.forEach(task => {
    const taskDiv = document.createElement("div");
    taskDiv.className = "task";
    taskDiv.dataset.id = task.id;
    const titleEl = document.createElement("div");
    titleEl.className = "task-title";
    titleEl.contentEditable = true;
    titleEl.textContent = task.title;
    titleEl.onblur = () => updateTask(task.id, { title: titleEl.textContent.trim() });
    const descEl = document.createElement("div");
    descEl.className = "task-desc";
    descEl.contentEditable = true;
    descEl.textContent = task.description || "";
    descEl.onblur = () => updateTask(task.id, { description: descEl.textContent.trim() });
    const metaEl = document.createElement("div");
    metaEl.className = "task-meta";
    metaEl.textContent = `Created: ${new Date(task.createdAt).toLocaleString()}`;
    const priorityPill = document.createElement("div");
    priorityPill.className = "priority-pill " + task.priority;
    priorityPill.textContent = task.priority;
    const prioritySelect = document.createElement("select");
    ["High","Medium","Low"].forEach(p => {
      const opt = document.createElement("option");
      opt.value = p;
      opt.textContent = p;
      if(task.priority === p) opt.selected = true;
      prioritySelect.appendChild(opt);
    });
    prioritySelect.onchange = () => updateTask(task.id, { priority: prioritySelect.value });
    const delBtn = document.createElement("button");
    delBtn.className = "delete-btn";
    delBtn.textContent = "Delete";
    delBtn.onclick = () => deleteTask(task.id);
    const actions = document.createElement("div");
    actions.className = "task-actions";
    actions.appendChild(priorityPill);
    actions.appendChild(prioritySelect);
    actions.appendChild(delBtn);
    taskDiv.appendChild(titleEl);
    taskDiv.appendChild(descEl);
    taskDiv.appendChild(metaEl);
    taskDiv.appendChild(actions);
    taskList.appendChild(taskDiv);
  });
}
addBtn && (addBtn.onclick = () => {
  const title = titleInput ? titleInput.value.trim() : "";
  const desc = descInput ? descInput.value.trim() : "";
  const priority = priorityInput ? priorityInput.value : "Medium";
  if(!title){ alert("Please enter a task title."); return; }
  const newTask = { id: Date.now().toString(), title, description: desc, priority, createdAt: Date.now() };
  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
  if(titleInput) titleInput.value = "";
  if(descInput) descInput.value = "";
  if(priorityInput) priorityInput.value = "Medium";
});
clearBtn && (clearBtn.onclick = () => {
  if(titleInput) titleInput.value = "";
  if(descInput) descInput.value = "";
  if(priorityInput) priorityInput.value = "Medium";
});
function updateTask(id, changes){
  const index = tasks.findIndex(t => t.id === id);
  if(index === -1) return;
  tasks[index] = { ...tasks[index], ...changes };
  saveTasks();
  renderTasks();
}
function deleteTask(id){
  if(!confirm("Are you sure you want to delete this task?")) return;
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}
filterSelect && (filterSelect.onchange = renderTasks);
searchInput && (searchInput.oninput = renderTasks);
function loadTheme(){
  const theme = localStorage.getItem(LS_THEME) || "dark";
  if(theme === "light") document.body.classList.add("light-theme");
  if(theme === "light-cyber") document.body.classList.add("light-cyber");
}
toggleThemeBtn && (toggleThemeBtn.onclick = () => {
  const hasCyber = document.body.classList.contains("light-cyber");
  const hasOld = document.body.classList.contains("light-theme");
  if(hasCyber || hasOld){
    document.body.classList.remove("light-cyber");
    document.body.classList.remove("light-theme");
    localStorage.setItem(LS_THEME, "dark");
    return;
  }
  document.body.classList.add("light-cyber");
  localStorage.setItem(LS_THEME, "light-cyber");
});
loadTheme();
renderTasks();
});
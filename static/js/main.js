let todos = [];
let currentFilter = "all";

async function fetchTodos() {
  const res = await fetch("/api/todos");
  todos = await res.json();
  render();
}

async function addTodo(title) {
  const res = await fetch("/api/todos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (res.ok) {
    const todo = await res.json();
    todos.unshift(todo);
    render();
  }
}

async function toggleTodo(id) {
  const res = await fetch(`/api/todos/${id}/toggle`, { method: "PATCH" });
  if (res.ok) {
    const updated = await res.json();
    todos = todos.map(t => t.id === id ? updated : t);
    render();
  }
}

async function deleteTodo(id) {
  const li = document.querySelector(`[data-id="${id}"]`);
  if (li) {
    li.classList.add("removing");
    await new Promise(r => setTimeout(r, 240));
  }
  const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
  if (res.ok) {
    todos = todos.filter(t => t.id !== id);
    render();
  }
}

function filteredTodos() {
  if (currentFilter === "active") return todos.filter(t => !t.completed);
  if (currentFilter === "completed") return todos.filter(t => t.completed);
  return todos;
}

function updateStats() {
  const total = todos.length;
  const done = todos.filter(t => t.completed).length;
  const active = total - done;
  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-active").textContent = active;
  document.getElementById("stat-done").textContent = done;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  document.getElementById("progress-fill").style.width = pct + "%";
}

function render() {
  const list = document.getElementById("todo-list");
  const emptyState = document.getElementById("empty-state");
  const visible = filteredTodos();

  updateStats();
  emptyState.style.display = visible.length === 0 ? "block" : "none";
  list.innerHTML = "";

  visible.forEach(todo => {
    const li = document.createElement("li");
    li.className = "todo-item" + (todo.completed ? " completed" : "");
    li.dataset.id = todo.id;

    li.innerHTML = `
      <button class="todo-check" title="Toggle complete">${todo.completed ? "✓" : ""}</button>
      <span class="todo-title">${escapeHtml(todo.title)}</span>
      <div class="toggle-wrap">
        <label class="toggle-switch">
          <input type="checkbox" ${todo.completed ? "checked" : ""} />
          <span class="slider"></span>
        </label>
        <span class="toggle-label-text">${todo.completed ? "Done" : "Active"}</span>
      </div>
      <button class="delete-btn" title="Delete">×</button>
    `;

    li.querySelector(".todo-check").addEventListener("click", () => toggleTodo(todo.id));
    li.querySelector("input[type=checkbox]").addEventListener("change", () => toggleTodo(todo.id));
    li.querySelector(".delete-btn").addEventListener("click", () => deleteTodo(todo.id));

    list.appendChild(li);
  });
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

document.getElementById("todo-form").addEventListener("submit", e => {
  e.preventDefault();
  const input = document.getElementById("todo-input");
  const title = input.value.trim();
  if (title) {
    addTodo(title);
    input.value = "";
  }
});

document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

fetchTodos();

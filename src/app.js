const express = require("express");
const app = express();
app.use(express.json());

// ─── In-Memory Database ───────────────────────────────────────────────────────
let todos = [];
let nextId = 1;

// ─── ROUTES ───────────────────────────────────────────────────────────────────

// GET /todos → Return all todos
app.get("/todos", (req, res) => {
  res.json(todos);
});

// GET /todos/:id → Return a single todo
app.get("/todos/:id", (req, res) => {
  const todo = todos.find(t => t.id === parseInt(req.params.id));
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  res.json(todo);
});

// POST /todos → Create a new todo
app.post("/todos", (req, res) => {
  const { title } = req.body;
  if (!title || title.trim() === "") {
    return res.status(400).json({ error: "Title is required" });
  }
  const todo = {
    id: nextId++,
    title: title.trim(),
    completed: false,
    createdAt: new Date().toISOString()
  };
  todos.push(todo);
  res.status(201).json(todo);
});

// PUT /todos/:id → Mark a todo as completed
app.put("/todos/:id", (req, res) => {
  const todo = todos.find(t => t.id === parseInt(req.params.id));
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  todo.completed = true;
  res.json(todo);
});

// DELETE /todos/:id → Delete a todo
app.delete("/todos/:id", (req, res) => {
  const index = todos.findIndex(t => t.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Todo not found" });
  todos.splice(index, 1);
  res.json({ message: "Todo deleted successfully" });
});

// ─── Test Utility (resets state between tests) ────────────────────────────────
app.resetTodos = () => {
  todos = [];
  nextId = 1;
};

// ─── Start Server (only when run directly, not during tests) ──────────────────
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`✅ Todo API running at http://localhost:${PORT}`);
    console.log(`   Try: GET  http://localhost:${PORT}/todos`);
  });
}

module.exports = app;

const request = require("supertest");
const app = require("../src/app");

// Reset todos before every test so tests don't affect each other
beforeEach(() => app.resetTodos());

// ─────────────────────────────────────────────────────────────────────────────
// TEST GROUP 1: GET /todos
// ─────────────────────────────────────────────────────────────────────────────
describe("GET /todos", () => {
  test("returns empty array when no todos exist", async () => {
    const res = await request(app).get("/todos");
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([]);
  });

  test("returns all todos after adding some", async () => {
    await request(app).post("/todos").send({ title: "Todo 1" });
    await request(app).post("/todos").send({ title: "Todo 2" });

    const res = await request(app).get("/todos");
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(2);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// TEST GROUP 2: POST /todos
// ─────────────────────────────────────────────────────────────────────────────
describe("POST /todos", () => {
  test("creates a new todo successfully", async () => {
    const res = await request(app)
      .post("/todos")
      .send({ title: "Buy groceries" });

    expect(res.statusCode).toBe(201);
    expect(res.body.id).toBe(1);
    expect(res.body.title).toBe("Buy groceries");
    expect(res.body.completed).toBe(false);
  });

  test("fails with 400 if title is missing", async () => {
    const res = await request(app).post("/todos").send({});
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe("Title is required");
  });

  test("fails with 400 if title is empty string", async () => {
    const res = await request(app).post("/todos").send({ title: "   " });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe("Title is required");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// TEST GROUP 3: PUT /todos/:id
// ─────────────────────────────────────────────────────────────────────────────
describe("PUT /todos/:id", () => {
  test("marks a todo as completed", async () => {
    await request(app).post("/todos").send({ title: "Study Docker" });

    const res = await request(app).put("/todos/1");
    expect(res.statusCode).toBe(200);
    expect(res.body.completed).toBe(true);
  });

  test("returns 404 for a non-existent todo", async () => {
    const res = await request(app).put("/todos/999");
    expect(res.statusCode).toBe(404);
    expect(res.body.error).toBe("Todo not found");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// TEST GROUP 4: DELETE /todos/:id
// ─────────────────────────────────────────────────────────────────────────────
describe("DELETE /todos/:id", () => {
  test("deletes an existing todo", async () => {
    await request(app).post("/todos").send({ title: "Go for a run" });

    const res = await request(app).delete("/todos/1");
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Todo deleted successfully");
  });

  test("returns 404 when deleting a non-existent todo", async () => {
    const res = await request(app).delete("/todos/999");
    expect(res.statusCode).toBe(404);
  });

  test("todo is actually removed after deletion", async () => {
    await request(app).post("/todos").send({ title: "Temporary task" });
    await request(app).delete("/todos/1");

    const res = await request(app).get("/todos");
    expect(res.body.length).toBe(0);
  });
});

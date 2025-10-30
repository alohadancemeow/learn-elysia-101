import { Elysia } from "elysia";
import { swagger } from '@elysiajs/swagger'
import todoRoutes from "./routers/todos";

const app = new Elysia()
  .use(swagger({
    path: "/swagger",
    documentation: {
      info: {
        title: "Simple CRUD API",
        version: "1.0.0",
        description: "API for managing users in a simple CRUD application"
      }
    }
  }))
  // Welcome endpoint
  .get("/", () => ({
    message: "Welcome to the Simple CRUD API",
    endpoints: [
      {
        method: "GET",
        path: "/api/todos",
        description: "Get all todos"
      },
      {
        method: "GET",
        path: "/api/todos/:id",
        description: "Get todo by ID"
      },
      {
        method: "POST",
        path: "/api/todos",
        description: "Create new todo"
      },
      {
        method: "PATCH",
        path: "/api/todos/:id",
        description: "Update todo by ID"
      },
      {
        method: "DELETE",
        path: "/api/todos/:id",
        description: "Delete todo by ID"
      },
    ]
  }))

// Todo endpoints
app.group("/api", (app) => app.use(todoRoutes)).listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);

console.log("\n📋 Available CRUD endpoints:");
console.log("GET    /api/todos      - Get all todos");
console.log("GET    /api/todos/:id  - Get todo by ID");
console.log("POST   /api/todos      - Create new todo");
console.log("PATCH  /api/todos/:id  - Update todo by ID");
console.log("DELETE /api/todos/:id  - Delete todo by ID");
console.log("\n🔗 Visit http://localhost:3000 for API documentation");
console.log("🔗 Visit http://localhost:3000/swagger for Swagger UI");

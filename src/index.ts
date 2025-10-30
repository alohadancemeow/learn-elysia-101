import { Elysia, t } from "elysia";
import { swagger } from '@elysiajs/swagger'

// User interface
interface User {
  id: number;
  name: string;
  email: string;
  age: number;
  createdAt: Date;
  updatedAt: Date;
}

// In-memory data store with sample data
let users: User[] = [
  {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
    age: 30,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01")
  },
  {
    id: 2,
    name: "Jane Smith",
    email: "jane@example.com",
    age: 25,
    createdAt: new Date("2024-01-02"),
    updatedAt: new Date("2024-01-02")
  },
  {
    id: 3,
    name: "Bob Johnson",
    email: "bob@example.com",
    age: 35,
    createdAt: new Date("2024-01-03"),
    updatedAt: new Date("2024-01-03")
  }
];

let nextId = 4;

// Helper function to find user by ID
const findUserById = (id: number): User | undefined => {
  return users.find(user => user.id === id);
};

// Helper function to validate email format
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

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
    message: "Welcome to Simple CRUD API",
    endpoints: {
      "GET /users": "Get all users",
      "GET /users/:id": "Get user by ID",
      "POST /users": "Create new user",
      "PUT /users/:id": "Update user by ID",
      "DELETE /users/:id": "Delete user by ID"
    }
  }))

  // GET /users - Retrieve all users
  .get("/users", () => ({
    success: true,
    data: users,
    count: users.length
  }))

  // GET /users/:id - Retrieve a specific user
  .get("/users/:id", ({ params, set }) => {
    const id = parseInt(params.id);

    if (isNaN(id)) {
      set.status = 400;
      return {
        success: false,
        error: "Invalid user ID. ID must be a number."
      };
    }

    const user = findUserById(id);

    if (!user) {
      set.status = 404;
      return {
        success: false,
        error: "User not found"
      };
    }

    return {
      success: true,
      data: user
    };
  })

  // POST /users - Create a new user
  .post("/users", ({ body, set }) => {
    const { name, email, age } = body as any;

    // Validation
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      set.status = 400;
      return {
        success: false,
        error: "Name is required and must be a non-empty string"
      };
    }

    if (!email || typeof email !== 'string' || !isValidEmail(email)) {
      set.status = 400;
      return {
        success: false,
        error: "Valid email is required"
      };
    }

    if (!age || typeof age !== 'number' || age < 0 || age > 150) {
      set.status = 400;
      return {
        success: false,
        error: "Age is required and must be a number between 0 and 150"
      };
    }

    // Check if email already exists
    const existingUser = users.find(user => user.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      set.status = 409;
      return {
        success: false,
        error: "User with this email already exists"
      };
    }

    // Create new user
    const newUser: User = {
      id: nextId++,
      name: name.trim(),
      email: email.toLowerCase(),
      age,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    users.push(newUser);

    set.status = 201;
    return {
      success: true,
      data: newUser,
      message: "User created successfully"
    };
  }, {
    body: t.Object({
      name: t.String(),
      email: t.String(),
      age: t.Number()
    })
  })

  // PUT /users/:id - Update an existing user
  .put("/users/:id", ({ params, body, set }) => {
    const id = parseInt(params.id);
    const { name, email, age } = body as any;

    if (isNaN(id)) {
      set.status = 400;
      return {
        success: false,
        error: "Invalid user ID. ID must be a number."
      };
    }

    const userIndex = users.findIndex(user => user.id === id);

    if (userIndex === -1) {
      set.status = 404;
      return {
        success: false,
        error: "User not found"
      };
    }

    // Validation
    if (name !== undefined && (typeof name !== 'string' || name.trim().length === 0)) {
      set.status = 400;
      return {
        success: false,
        error: "Name must be a non-empty string"
      };
    }

    if (email !== undefined && (typeof email !== 'string' || !isValidEmail(email))) {
      set.status = 400;
      return {
        success: false,
        error: "Email must be a valid email address"
      };
    }

    if (age !== undefined && (typeof age !== 'number' || age < 0 || age > 150)) {
      set.status = 400;
      return {
        success: false,
        error: "Age must be a number between 0 and 150"
      };
    }

    // Check if email already exists (excluding current user)
    if (email) {
      const existingUser = users.find(user =>
        user.email.toLowerCase() === email.toLowerCase() && user.id !== id
      );
      if (existingUser) {
        set.status = 409;
        return {
          success: false,
          error: "User with this email already exists"
        };
      }
    }

    // Update user
    const currentUser = users[userIndex];
    users[userIndex] = {
      ...currentUser,
      name: name ? name.trim() : currentUser.name,
      email: email ? email.toLowerCase() : currentUser.email,
      age: age !== undefined ? age : currentUser.age,
      updatedAt: new Date()
    };

    return {
      success: true,
      data: users[userIndex],
      message: "User updated successfully"
    };
  }, {
    body: t.Object({
      name: t.Optional(t.String()),
      email: t.Optional(t.String()),
      age: t.Optional(t.Number())
    })
  })

  // DELETE /users/:id - Delete a user
  .delete("/users/:id", ({ params, set }) => {
    const id = parseInt(params.id);

    if (isNaN(id)) {
      set.status = 400;
      return {
        success: false,
        error: "Invalid user ID. ID must be a number."
      };
    }

    const userIndex = users.findIndex(user => user.id === id);

    if (userIndex === -1) {
      set.status = 404;
      return {
        success: false,
        error: "User not found"
      };
    }

    const deletedUser = users[userIndex];
    users.splice(userIndex, 1);

    return {
      success: true,
      data: deletedUser,
      message: "User deleted successfully"
    };
  })

  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);

console.log("\n📋 Available CRUD endpoints:");
console.log("GET    /users      - Get all users");
console.log("GET    /users/:id  - Get user by ID");
console.log("POST   /users      - Create new user");
console.log("PUT    /users/:id  - Update user by ID");
console.log("DELETE /users/:id  - Delete user by ID");
console.log("\n🔗 Visit http://localhost:3000 for API documentation");
console.log("🔗 Visit http://localhost:3000/swagger for Swagger UI");

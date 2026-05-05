const express = require("express");
const app = express();
const PORT = 3000;


let users = [];
let nextId = 1;


const ADMIN = {
  email: "admin@gmail.com",
  password: "1234",
};


const response = (res, statusCode, payload) => {
  return res.status(statusCode).json({
    ...payload,
    time: new Date().toLocaleTimeString(),
  });
};


app.use((req, res, next) => {
  const now = new Date().toLocaleTimeString();
  console.log(`Request received at: ${now}`);
  console.log(`${req.method} ${req.url}`);
  next();
});


app.use(express.json());


app.get("/", (req, res) => {
  return response(res, 200, { message: "Server Running" });
});


app.get("/users", (req, res) => {
  return response(res, 200, {
    message: "Users fetched successfully",
    count: users.length,
    users,
  });
});


app.get("/users/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const user = users.find((u) => u.id === id);

  if (!user) {
    return response(res, 404, { message: "User not found" });
  }

  return response(res, 200, { message: "User fetched successfully", user });
});


app.post("/users", (req, res) => {
  const { name, email } = req.body;

  // Validate required fields
  if (!name || !email) {
    return response(res, 400, {
      message: "Both name and email are required",
    });
  }

  
  const duplicate = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  if (duplicate) {
    return response(res, 409, {
      message: `Email '${email}' is already registered`,
    });
  }

  const newUser = { id: nextId++, name, email };
  users.push(newUser);

  return response(res, 201, {
    message: "User created successfully",
    user: newUser,
  });
});


app.delete("/users/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = users.findIndex((u) => u.id === id);

  if (index === -1) {
    return response(res, 404, { message: "User not found" });
  }

  const deleted = users.splice(index, 1)[0];
  return response(res, 200, {
    message: "User deleted successfully",
    user: deleted,
  });
});


app.post("/login", (req, res) => {
  const { email, password } = req.body;

  // Validate required fields
  if (!email || !password) {
    return response(res, 400, { message: "All fields required" });
  }

  // Check credentials
  if (email === ADMIN.email && password === ADMIN.password) {
    return response(res, 200, { message: "Login Success" });
  }

  return response(res, 401, { message: "Invalid Credentials" });
});


app.use((req, res) => {
  return response(res, 404, { message: `Route '${req.url}' not found` });
});


app.listen(PORT, () => {
  console.log(`\n🚀 Server is running on http://localhost:${PORT}`);
  
});

module.exports = app;

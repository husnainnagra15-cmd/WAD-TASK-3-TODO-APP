import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import dotenv from "dotenv/config";
import mongoose from "mongoose";

// instantiate express
const app = express();

// config ejs
app.set("view engine", "ejs");

// Serve static files from the "public" directory
// Get the current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve static files
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

let dbConnectionPromise;

app.use(async (req, res, next) => {
  try {
    if (!dbConnectionPromise) {
      const mongoUri = process.env.MONGO_URI;
      if (!mongoUri) {
        console.error("MONGO_URI environment variable is not configured");
        return res.status(500).send("Database configuration missing");
      }

      dbConnectionPromise = mongoose.connect(mongoUri);
    }

    await dbConnectionPromise;
    next();
  } catch (error) {
    dbConnectionPromise = null;
    console.error("Database connection error:", error);
    res.status(500).send("Database connection failed");
  }
});

const todoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    default: "",
    trim: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

const Todo = mongoose.model("Todo", todoSchema);

// const todos = [
//   {
//     _id: "1",
//     title: "Some title",
//     description: "Some description",
//     date: new Date().toLocaleDateString(),
//   },
//   {
//     _id: "2",
//     title: "Some title",
//     description: "Some description",
//     date: new Date().toLocaleDateString(),
//   },
//   {
//     _id: "3",
//     title: "Some title",
//     description: "Some description",
//     date: new Date().toLocaleDateString(),
//   },
//   {
//     _id: "4",
//     title: "Some title",
//     description: "Some description",
//     date: new Date().toLocaleDateString(),
//   },
//   {
//     _id: "5",
//     title: "Some title",
//     description: "Some description",
//     date: new Date().toLocaleDateString(),
//   },
// ];

// // api endpoints
// app.get("/", (req, res) => {
//   res.render("home", { todos });
// });

// app.post("/todo/:id", (req, res) => {
//   // console.log(req.params.id);
//   // console.log(req.body)

//   const todo = todos.find((t) => t._id === req.params.id);

//   todo.title = req.body.title?.trim();
//   todo.description = req.body.description?.trim();

//   res.redirect("/");
// });

// app.delete("/todo/:id", (req, res) => {
//   console.log(req.params.id);
//   const index = todos.findIndex((todo) => todo._id === req.params.id);

//   if (index !== -1) {
//     todos.splice(index, 1);
//   }
//   res.status(200).json({ success: true });
// });



// app.get("/", async (req, res) => {
//   // const makeTodo = {title: "I am todo", description: "I am description"}
//   // await Todo.create(makeTodo);
//   const todos = await Todo.find();
//   res.render("home", {todos})
// })

// 1. Read All

// api endpoints
app.get("/", async (req, res) => {
  const todos = await Todo.find();
  res.render("home", { todos });
});

// 2. Create
app.post("/todo", async (req, res) => {
  await Todo.create({
    title: req.body.title?.trim(),
    description: req.body.description?.trim(),
  });
  res.redirect("/");
});

// Update Todo
app.post("/todo/:id", async (req, res) => {
  try {
    await Todo.findByIdAndUpdate(req.params.id, {
      title: req.body.title?.trim(),
      description: req.body.description?.trim(),
    });
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating todo");
  }
});

// Delete Todo
app.delete("/todo/:id", async (req, res) => {
  try {
    await Todo.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

app.use((error, req, res, next) => {
  console.error("Request error:", error);
  if (res.headersSent) {
    return next(error);
  }
  res.status(500).send("Internal server error");
});

export default app;

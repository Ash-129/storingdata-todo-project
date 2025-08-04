const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");

const app = express();

mongoose.set('strictQuery', false);

// Set up EJS templating
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));

// Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/todolistDB", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Define task schema and model
const taskSchema = new mongoose.Schema({ title: String });
const Task = mongoose.model("Task", taskSchema);

// GET: Display all tasks + handle error alert
app.get("/", async (req, res) => {
  try {
    const tasks = await Task.find();
    res.render("list", { tasks, error: req.query.error }); // pass error to EJS
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error.");
  }
});

// POST: Add new task
app.post("/", async (req, res) => {
  const newTaskTitle = req.body.taskTitle?.trim();
  if (!newTaskTitle) return res.redirect("/?error=empty"); // redirect with error
  try {
    await new Task({ title: newTaskTitle }).save();
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error.");
  }
});

// POST: Edit a task
app.post("/edit/:id", async (req, res) => {
  const updatedTitle = req.body.updatedTitle?.trim();
  if (!updatedTitle) return res.redirect("/?error=empty");
  try {
    await Task.findByIdAndUpdate(req.params.id, { title: updatedTitle });
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error.");
  }
});

// POST: Delete a task
app.post("/delete/:id", async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error.");
  }
});

// Start the server
app.listen(8000, () => console.log("Server running at http://localhost:8000"));

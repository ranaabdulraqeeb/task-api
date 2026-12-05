import { createTask, deleteTask, getTaskById, getTasksByUser, updateTask } from "../services/taskServices.js";


export const addTask = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (typeof title !== "string") {
            return res.status(400).json({ message: "Title is required" });
        }

        const cleanTitle = title.trim();

        if (!cleanTitle || cleanTitle.length > 200) {
            return res.status(400).json({ message: "Title must be between 1 and 200 characters" });
        }
        const cleanDescription = typeof description === "string" ? description.trim() : null;

        const createdTask = await createTask(req.user.id, cleanTitle, cleanDescription);

        return res.status(201).json({ createdTask })

    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Something went wrong" })
    }
}

export const listTasks = async (req, res) => {
    try {
        const tasks = await getTasksByUser(req.user.id);
        if (!tasks) {
            return res.status(404).json({ message: "Task not found" });
        }
        return res.status(200).json({ tasks })
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Something went wrong" })
    }
}
export const getTask = async (req, res) => {
    try {
        const taskId = Number(req.params.id);
        if (!Number.isInteger(taskId) || taskId <= 0) {
            return res.status(400).json({ message: "Invalid Task ID" });
        }
        const task = await getTaskById(taskId, req.user.id);
        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }
        return res.status(200).json({ task })
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Something went wrong" })
    }
};

export const removeTask = async (req, res) => {
    try {
        const taskId = Number(req.params.id);
        if (!Number.isInteger(taskId) || taskId <= 0) {
            return res.status(400).json({ message: "Invalid Task ID" });
        }
        const task = await deleteTask(taskId, req.user.id);
        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }
        return res.status(200).json({ message: "Task Deleted Succcessfully" })
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Something went wrong" })
    }
}


const ALLOWED_STATUSES = ["todo", "in-progress", "done"];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const editTask = async (req, res) => {
  try {
    const taskId = Number(req.params.id);
    if (!Number.isInteger(taskId) || taskId <= 0) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const { title, description, status, due_date } = req.body;

    // Kam az kam ek field bhejna zaroori hai
    if (
      title === undefined &&
      description === undefined &&
      status === undefined &&
      due_date === undefined
    ) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    let cleanTitle = null;
    if (title !== undefined) {
      if (typeof title !== "string") {
        return res.status(400).json({ message: "Title must be a string" });
      }
      const trimmed = title.trim();
      if (!trimmed || trimmed.length > 200) {
        return res
          .status(400)
          .json({ message: "Title must be between 1 and 200 characters" });
      }
      cleanTitle = trimmed;
    }

    let cleanDescription = null;
    if (description !== undefined) {
      if (typeof description !== "string") {
        return res
          .status(400)
          .json({ message: "Description must be a string" });
      }
      cleanDescription = description.trim();
    }

    let cleanStatus = null;
    if (status !== undefined) {
      if (typeof status !== "string" || !ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
          message: "Status must be one of: todo, in-progress, done",
        });
      }
      cleanStatus = status;
    }

    let cleanDueDate = null;
    if (due_date !== undefined) {
      if (typeof due_date !== "string" || !DATE_REGEX.test(due_date)) {
        return res
          .status(400)
          .json({ message: "due_date must be in YYYY-MM-DD format" });
      }
      cleanDueDate = due_date;
    }

    const updatedTask = await updateTask(taskId, req.user.id, {
      title: cleanTitle,
      description: cleanDescription,
      status: cleanStatus,
      due_date: cleanDueDate,
    });

    if (!updatedTask) {
      return res.status(404).json({ message: "Task not found" });
    }

    return res.status(200).json({
      message: "Task updated successfully",
      task: updatedTask,
    });
  } catch (err) {
    if (err.code === "22008") {
      return res.status(400).json({ message: "Invalid date" });
    }
    console.error(err);
    return res.status(500).json({ message: "Something went wrong" });
  }
};
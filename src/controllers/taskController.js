import { createTask, deleteTask, getTaskById, getTasksByUser, updateTask, getAllTasks, getTaskStatsByUser } from "../services/taskServices.js";

const ALLOWED_STATUSES = ["todo", "in-progress", "done"];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const addTask = async (req, res) => {
  try {

    const { title, description, due_date } = req.body;

    if (typeof title !== "string") {
      return res.status(400).json({ message: "Title is required" });
    }

    const cleanTitle = title.trim();

    if (!cleanTitle || cleanTitle.length > 200) {
      return res.status(400).json({ message: "Title must be between 1 and 200 characters" });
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
    const cleanDescription = typeof description === "string" ? description.trim() : null;

    const createdTask = await createTask(req.user.id, cleanTitle, cleanDescription, cleanDueDate);

    return res.status(201).json({ createdTask })

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong" })
  }
}

const ALLOWED_SORTS = ["created_at", "due_date", "title"];
const ALLOWED_ORDERS = ["asc", "desc"];
const MAX_LIMIT = 50;

export const listTasks = async (req, res) => {
  try {
    const { status, sort, order, page, limit } = req.query;

    if (status !== undefined) {
      if (typeof status !== "string" || !ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
    }
    if (sort !== undefined) {
      if (typeof sort !== "string" || !ALLOWED_SORTS.includes(sort)) {
        return res.status(400).json({ message: "Invalid sort field" });
      }
    }
    if (order !== undefined) {
      if (typeof order !== "string" || !ALLOWED_ORDERS.includes(order)) {
        return res.status(400).json({ message: "Invalid order" });
      }
    }

    // page aur limit: default dena, phir string se number banana
    let pageNumber = 1;
    if (page !== undefined) {
      pageNumber = Number(page);
      if (typeof page !== "string" || !Number.isInteger(pageNumber) || pageNumber < 1) {
        return res.status(400).json({ message: "Invalid page" });
      }
    }

    let limitNumber = 10;
    if (limit !== undefined) {
      limitNumber = Number(limit);
      if (
        typeof limit !== "string" ||
        !Number.isInteger(limitNumber) ||
        limitNumber < 1 ||
        limitNumber > MAX_LIMIT
      ) {
        return res.status(400).json({ message: `Limit must be between 1 and ${MAX_LIMIT}` });
      }
    }

    const { tasks, total } = await getTasksByUser(req.user.id, {
      status,
      sort,
      order,
      page: pageNumber,
      limit: limitNumber,
    });
    const totalPages = Math.ceil(total / limitNumber);
    // 10 tasks, limit = 3: 10 / 3 = 3.33, ceil upar round kar ke 4. Yani 4 safhe.


    return res.status(200).json({ page: pageNumber, total, totalPages, limit: limitNumber, count: tasks.length, tasks });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong" });
  }
};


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
    return res.status(200).json({ message: "Task Deleted Successfully" })
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong" })
  }
}

// Defined on Top
// const ALLOWED_STATUSES = ["todo", "in-progress", "done"];
// const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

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

export const listAllTasks = async (req, res) => {
  try {
    const tasks = await getAllTasks();
    return res.status(200).json({ count: tasks.length, tasks });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getTaskStats = async (req, res) => {
  try {
    const stats = await getTaskStatsByUser(req.user.id);
    return res.status(200).json(stats);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong" });
  }
};
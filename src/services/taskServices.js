import pool from "../config/db.js"
export const createTask = async (userId, title, description, dueDate) => {
  const task = await pool.query(`
        INSERT INTO tasks( user_id, title, description, due_date) 
        VALUES($1,$2,$3, $4)
        RETURNING id, user_id, title, description, status, due_date, created_at`, [userId, title, description, dueDate]
  )
  return task.rows[0]
}


export const getTasksByUser = async (userId, { status, sort, order, page, limit }) => {
  const sortOrders = { asc: "ASC", desc: "DESC" };
  const sortOrder = sortOrders[order] ?? "DESC";

  const sortColumns = {
    created_at: "created_at",
    title: "title",
    due_date: "due_date",
  };
  const sortColumn = sortColumns[sort] ?? "created_at";

  const offset = (page - 1) * limit;

  // Lvl 1:  (will be used in query and count)
  const values = [userId];
  let where = `WHERE user_id = $1`;

  if (status) {
    values.push(status);
    where += ` AND status = $${values.length}`;
  }

  // LVL 2: count query (Without LIMIT/OFFSET)
  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM tasks ${where}`,
    values
  );
  const total = countResult.rows[0].total;

  // LVL 3: main query (connecting limit and offset )
  values.push(limit, offset);
  const result = await pool.query(
    `SELECT id, title, description, status, due_date, created_at
     FROM tasks ${where}
     ORDER BY ${sortColumn} ${sortOrder} NULLS LAST, id ASC
     LIMIT $${values.length - 1} OFFSET $${values.length}`,
    values
  );

  return { tasks: result.rows, total };
};



export const getTaskById = async (taskId, userId) => {
  const task = await pool.query(`
        SELECT id, title, description, status, due_date, created_at FROM tasks WHERE id = $1 AND user_id = $2
        `, [taskId, userId]);
  return task.rows[0] || null;
}

export const deleteTask = async (taskId, userId) => {
  const result = await pool.query(`
        DELETE FROM tasks WHERE id = $1 AND user_id = $2`, [taskId, userId]);
  return result.rowCount > 0;
}

export const updateTask = async (taskId, userId, { title, description, status, due_date }) => {
  const result = await pool.query(`
    UPDATE tasks SET title = COALESCE($1, title), description = COALESCE($2, description), status = COALESCE($3, status), due_date = COALESCE($4, due_date) WHERE id = $5 AND user_id = $6 RETURNING id, title, description, status, due_date, created_at`, [title, description, status, due_date, taskId, userId]
  );
  return result.rows[0] || null;
}
export const getAllTasks = async () => {
  const result = await pool.query(
    ` SELECT t.id, t.title, t.status, t.due_date, t.created_at,
       u.id AS user_id, u.email AS owner_email
      FROM tasks t
      JOIN users u ON u.id = t.user_id
      ORDER BY t.created_at DESC, t.id ASC`
  );
  return result.rows
}

export const getTaskStatsByUser = async (userId) => {

  const result = await pool.query(
    `SELECT status, COUNT(*)::int AS count FROM tasks WHERE user_id = $1 GROUP BY status`, [userId]
  );
  const stats = { total: 0, todo: 0, "in-progress": 0, done: 0 };

  for (const row of result.rows) {
    if (row.status in stats) {
      stats[row.status] = row.count;
    }
    stats.total += row.count;
  }
  return stats;
}
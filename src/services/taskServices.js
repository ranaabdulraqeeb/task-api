import pool from "../config/db.js"
export const createTask = async (userId, title, description) => {
    const task = await pool.query(`
        INSERT INTO tasks( user_id, title, description) 
        VALUES($1,$2,$3)
        RETURNING id, user_id, title, description, status, due_date, created_at`, [userId, title, description]
    )
    return task.rows[0]
}

export const getTasksByUser = async (userId) => {
    const tasks = await pool.query(`
        SELECT id,title, description, status, due_date, created_at FROM tasks WHERE user_id = $1 ORDER BY created_at DESC`, [userId])

    return tasks.rows;
}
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
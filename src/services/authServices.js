
import pool from "../config/db.js"
import bcrypt from "bcrypt";

export const registerUser = async (name, email, password) => {
    const hashPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(`INSERT INTO users(name, email, password_hash)
        VALUES($1,$2,$3)
        RETURNING id, name, email, role, created_at`,
        [name, email, hashPassword]);

    return result.rows[0];
};

export const loginUser = async (email, password) => {
    const result = await pool.query(`
        SELECT id, name, email, password_hash, role FROM users WHERE email = $1`, [email]
    );
    const user = result.rows[0];
    if (!user) return null;

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return null;

    return { id: user.id, email: user.email, name: user.name, role: user.role }
}

export const getUserById = async (id) => {
    const result = await pool.query(
        `SELECT id, email, name, role FROM users WHERE id = $1`,
        [id]
    )
    return result.rows[0] || null;
}
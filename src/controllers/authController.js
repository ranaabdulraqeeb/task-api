import { getUserById, loginUser, registerUser } from "../services/authServices.js";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Enter Name Correctly" });
    }

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({ message: "Enter Email Correctly" });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters" });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    const user = await registerUser(cleanName, cleanEmail, password);

    return res.status(201).json({
      message: "User Registered Successfully",
      user,
    });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ message: "Email is already registered" });
    }

    console.error(err);
    return res.status(500).json({ message: "Something went wrong" });
  }
};



export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({ message: "Enter Email Correctly" });
    }

    if (typeof password !== "string" || !password) {
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters" });
    }

    const cleanEmail = email.trim().toLowerCase();

    const user = await loginUser(cleanEmail, password);
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return res.status(200).json({
      message: "User Logged in Successfully",
      user, token
    }
    );
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const me = async (req, res) => {
  try {
    const id = req.user.id;
    const user = await getUserById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }
    res.status(200).json({ user })
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

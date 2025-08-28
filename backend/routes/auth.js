import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { body, validationResult } from "express-validator";
import { executeQuery } from "../config/database.js";

const router = express.Router();

// Login endpoint
router.post(
  "/login",
  [
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 1 }),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ error: "Invalid input", details: errors.array() });
      }

      const { email, password } = req.body;

      // Find user by email
      const users = await executeQuery("SELECT * FROM users WHERE email = ?", [
        email,
      ]);

      if (users.length === 0) {
        return res
          .status(401)
          .json({ error: "Email atau password yang Anda masukkan salah." });
      }

      const user = users[0];

      // Check if user is active
      if (user.status === "Tidak Aktif") {
        return res
          .status(401)
          .json({ error: "Akun Anda tidak aktif. Hubungi administrator." });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res
          .status(401)
          .json({ error: "Email atau password yang Anda masukkan salah." });
      }

      // Generate JWT token
      const token = jwt.sign(
        {
          userId: user.id,
          email: user.email,
          role: user.role,
          name: user.name,
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      // Remove password from response
      const { password: _, ...userWithoutPassword } = user;

      res.json({
        message: "Login berhasil",
        user: userWithoutPassword,
        token,
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// Register endpoint
router.post(
  "/register",
  [
    body("name").isLength({ min: 1 }).trim(),
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 6 }),
    body("role").isIn(["Administrator", "Promotor Konser", "Pelanggan"]),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ error: "Invalid input", details: errors.array() });
      }

      const {
        name,
        email,
        password,
        role,
        age,
        gender,
        city,
        province,
        country,
      } = req.body;

      // Check if user already exists
      const existingUsers = await executeQuery(
        "SELECT id FROM users WHERE email = ?",
        [email]
      );
      if (existingUsers.length > 0) {
        return res.status(400).json({ error: "Email sudah terdaftar" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Generate user ID
      const userId = String(Date.now());

      // Insert new user
      const query = `
      INSERT INTO users (id, name, email, password, role, status, age, gender, city, province, country)
      VALUES (?, ?, ?, ?, ?, 'Aktif', ?, ?, ?, ?, ?)
    `;

      await executeQuery(query, [
        userId,
        name,
        email,
        hashedPassword,
        role,
        age || null,
        gender || null,
        city || null,
        province || null,
        country || null,
      ]);

      // Get the created user (without password)
      const newUsers = await executeQuery(
        "SELECT id, name, email, role, status, age, gender, city, province, country FROM users WHERE id = ?",
        [userId]
      );
      const newUser = newUsers[0];

      // Generate JWT token
      const token = jwt.sign(
        {
          userId: newUser.id,
          email: newUser.email,
          role: newUser.role,
          name: newUser.name,
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      res.status(201).json({
        message: "Registrasi berhasil",
        user: newUser,
        token,
      });
    } catch (error) {
      console.error("Register error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// Reset password endpoint
router.post(
  "/reset-password",
  [
    body("email").isEmail().normalizeEmail(),
    body("newPassword").isLength({ min: 6 }),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ error: "Invalid input", details: errors.array() });
      }

      const { email, newPassword } = req.body;

      // Check if user exists
      const users = await executeQuery("SELECT id FROM users WHERE email = ?", [
        email,
      ]);
      if (users.length === 0) {
        return res.status(404).json({ error: "Email tidak ditemukan." });
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update password
      await executeQuery("UPDATE users SET password = ? WHERE email = ?", [
        hashedPassword,
        email,
      ]);

      res.json({ message: "Password berhasil direset" });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

export default router;

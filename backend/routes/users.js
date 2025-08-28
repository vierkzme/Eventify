import express from "express";
import { body, validationResult } from "express-validator";
import { executeQuery } from "../config/database.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Get all users (admin and promoters for buyer lists)
router.get("/", authenticateToken, async (req, res) => {
  try {
    // Check if user is admin or promoter
    if (
      req.user.role !== "Administrator" &&
      req.user.role !== "Promotor Konser"
    ) {
      return res
        .status(403)
        .json({ error: "Access denied. Admin or promoter only." });
    }

    const users = await executeQuery(
      "SELECT id, name, email, role, status, age, gender, city, province, country, created_at FROM users ORDER BY created_at DESC"
    );

    res.json(users);
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get user by ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Users can only access their own data unless they're admin
    if (req.user.userId !== id && req.user.role !== "Administrator") {
      return res.status(403).json({ error: "Access denied" });
    }

    const users = await executeQuery(
      "SELECT id, name, email, role, status, age, gender, city, province, country, created_at FROM users WHERE id = ?",
      [id]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(users[0]);
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update user
router.put(
  "/:id",
  [
    authenticateToken,
    body("name").optional().isLength({ min: 1 }).trim(),
    body("email").optional().isEmail().normalizeEmail(),
    body("role")
      .optional()
      .isIn(["Administrator", "Promotor Konser", "Pelanggan"]),
    body("status").optional().isIn(["Aktif", "Tidak Aktif"]),
    body("age").optional().isInt({ min: 1, max: 120 }),
    body("gender").optional().isIn(["Laki-laki", "Perempuan", "Lainnya"]),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ error: "Invalid input", details: errors.array() });
      }

      const { id } = req.params;
      const updates = req.body;

      // Users can only update their own data unless they're admin
      if (req.user.userId !== id && req.user.role !== "Administrator") {
        return res.status(403).json({ error: "Access denied" });
      }

      // Non-admin users cannot change role or status
      if (req.user.role !== "Administrator") {
        delete updates.role;
        delete updates.status;
      }

      // Check if user exists
      const existingUsers = await executeQuery(
        "SELECT id FROM users WHERE id = ?",
        [id]
      );
      if (existingUsers.length === 0) {
        return res.status(404).json({ error: "User not found" });
      }

      // Check if email is already taken by another user
      if (updates.email) {
        const emailUsers = await executeQuery(
          "SELECT id FROM users WHERE email = ? AND id != ?",
          [updates.email, id]
        );
        if (emailUsers.length > 0) {
          return res
            .status(400)
            .json({ error: "Email sudah digunakan oleh user lain" });
        }
      }

      // Build update query dynamically
      const updateFields = [];
      const updateValues = [];

      Object.keys(updates).forEach((key) => {
        if (updates[key] !== undefined) {
          updateFields.push(`${key} = ?`);
          updateValues.push(updates[key]);
        }
      });

      if (updateFields.length === 0) {
        return res.status(400).json({ error: "No valid fields to update" });
      }

      updateValues.push(id);
      const query = `UPDATE users SET ${updateFields.join(", ")} WHERE id = ?`;

      await executeQuery(query, updateValues);

      // Get updated user
      const updatedUsers = await executeQuery(
        "SELECT id, name, email, role, status, age, gender, city, province, country FROM users WHERE id = ?",
        [id]
      );

      res.json({
        message: "User updated successfully",
        user: updatedUsers[0],
      });
    } catch (error) {
      console.error("Update user error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// Delete user (admin only)
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Only admin can delete users
    if (req.user.role !== "Administrator") {
      return res.status(403).json({ error: "Access denied. Admin only." });
    }

    // Check if user exists
    const existingUsers = await executeQuery(
      "SELECT id FROM users WHERE id = ?",
      [id]
    );
    if (existingUsers.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    // Prevent admin from deleting themselves
    if (req.user.userId === id) {
      return res.status(400).json({ error: "Cannot delete your own account" });
    }

    await executeQuery("DELETE FROM users WHERE id = ?", [id]);

    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { body, validationResult } from "express-validator";
import { executeQuery } from "../config/database.js";
import { authenticateToken, requireRole } from "../middleware/auth.js";

const router = express.Router();

// Konfigurasi multer untuk upload gambar
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(process.cwd(), "uploads");
    // Pastikan direktori uploads ada
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate nama file unik dengan timestamp
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "event-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // Batas 5MB
  },
  fileFilter: function (req, file, cb) {
    // Cek tipe file
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Hanya file gambar yang diizinkan!"), false);
    }
  },
});

// Get all events
router.get("/", async (req, res) => {
  try {
    // Get all events first
    const events = await executeQuery(`
      SELECT * FROM events ORDER BY date DESC
    `);

    // Get ticket tiers for each event
    const eventsWithTiers = await Promise.all(
      events.map(async (event) => {
        const tiers = await executeQuery(
          `SELECT id, name, price, total_tickets as totalTickets, tickets_sold as ticketsSold
           FROM ticket_tiers WHERE event_id = ?`,
          [event.id]
        );
        return {
          ...event,
          ticketTiers: tiers,
        };
      })
    );

    res.json(eventsWithTiers);
  } catch (error) {
    console.error("Get events error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Endpoint upload gambar
router.post(
  "/upload-image",
  authenticateToken,
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res
          .status(400)
          .json({ error: "Tidak ada file gambar yang diberikan" });
      }

      // Return URL gambar
      const imageUrl = `/uploads/${req.file.filename}`;
      res.json({
        message: "Gambar berhasil diupload",
        imageUrl: imageUrl,
        filename: req.file.filename,
      });
    } catch (error) {
      console.error("Error upload gambar:", error);
      res.status(500).json({ error: "Gagal mengupload gambar" });
    }
  }
);

// Get event by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Get event first
    const events = await executeQuery(`SELECT * FROM events WHERE id = ?`, [
      id,
    ]);

    if (events.length === 0) {
      return res.status(404).json({ error: "Event not found" });
    }

    // Get ticket tiers for the event
    const tiers = await executeQuery(
      `SELECT id, name, price, total_tickets as totalTickets, tickets_sold as ticketsSold
       FROM ticket_tiers WHERE event_id = ?`,
      [id]
    );

    const event = {
      ...events[0],
      ticketTiers: tiers,
    };

    res.json(event);
  } catch (error) {
    console.error("Get event error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create new event (organizer/admin only)
router.post(
  "/",
  [
    authenticateToken,
    requireRole(["Administrator", "Promotor Konser"]),
    body("name").isLength({ min: 1 }).trim(),
    body("artist").isLength({ min: 1 }).trim(),
    body("organizer").isLength({ min: 1 }).trim(),
    body("date").isISO8601(),
    body("location").isLength({ min: 1 }).trim(),
    body("description").optional().trim(),
    body("status")
      .optional()
      .isIn(["Akan Datang", "Penjualan Aktif", "Selesai", "Dibatalkan"]),
    body("genre").isIn([
      "Pop",
      "Rock",
      "Jazz",
      "Hip-hop",
      "Elektronik",
      "Lainnya",
    ]),
    body("ticketTiers").isArray({ min: 1 }),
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
        artist,
        organizer,
        date,
        location,
        description,
        status,
        genre,
        image_url,
        seat_map_url,
        ticketTiers,
      } = req.body;

      // Generate event ID
      const eventId = `evt${Date.now()}`;

      // Convert date to MySQL format
      const mysqlDate = new Date(date)
        .toISOString()
        .slice(0, 19)
        .replace("T", " ");

      // Insert event
      const eventQuery = `
      INSERT INTO events (id, name, artist, organizer, date, location, description, status, genre, image_url, seat_map_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

      await executeQuery(eventQuery, [
        eventId,
        name,
        artist,
        organizer,
        mysqlDate,
        location,
        description || null,
        status || "Akan Datang",
        genre,
        image_url || null,
        seat_map_url || null,
      ]);

      // Insert ticket tiers
      for (const tier of ticketTiers) {
        const tierId = `${eventId}-${tier.name
          .toLowerCase()
          .replace(/\s+/g, "")}`;
        const tierQuery = `
        INSERT INTO ticket_tiers (id, event_id, name, price, total_tickets, tickets_sold)
        VALUES (?, ?, ?, ?, ?, 0)
      `;

        await executeQuery(tierQuery, [
          tierId,
          eventId,
          tier.name,
          tier.price,
          tier.totalTickets,
        ]);
      }

      // Get the created event with tiers
      const createdEvents = await executeQuery(
        `SELECT * FROM events WHERE id = ?`,
        [eventId]
      );

      // Get ticket tiers for the created event
      const tiers = await executeQuery(
        `SELECT id, name, price, total_tickets as totalTickets, tickets_sold as ticketsSold
         FROM ticket_tiers WHERE event_id = ?`,
        [eventId]
      );

      const createdEvent = {
        ...createdEvents[0],
        ticketTiers: tiers,
      };

      res.status(201).json({
        message: "Event created successfully",
        event: createdEvent,
      });
    } catch (error) {
      console.error("Create event error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// Update event (organizer/admin only)
router.put(
  "/:id",
  [
    authenticateToken,
    requireRole(["Administrator", "Promotor Konser"]),
    body("name").optional().isLength({ min: 1 }).trim(),
    body("artist").optional().isLength({ min: 1 }).trim(),
    body("organizer").optional().isLength({ min: 1 }).trim(),
    body("date").optional().isISO8601(),
    body("location").optional().isLength({ min: 1 }).trim(),
    body("description").optional().trim(),
    body("status")
      .optional()
      .isIn(["Akan Datang", "Penjualan Aktif", "Selesai", "Dibatalkan"]),
    body("genre")
      .optional()
      .isIn(["Pop", "Rock", "Jazz", "Hip-hop", "Elektronik", "Lainnya"]),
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

      // Check if event exists
      const existingEvents = await executeQuery(
        "SELECT id FROM events WHERE id = ?",
        [id]
      );
      if (existingEvents.length === 0) {
        return res.status(404).json({ error: "Event not found" });
      }

      // Build update query dynamically
      const updateFields = [];
      const updateValues = [];

      Object.keys(updates).forEach((key) => {
        if (updates[key] !== undefined && key !== "ticketTiers") {
          updateFields.push(`${key} = ?`);
          // Convert date to MySQL format if it's a date field
          if (key === "date") {
            updateValues.push(
              new Date(updates[key])
                .toISOString()
                .slice(0, 19)
                .replace("T", " ")
            );
          } else {
            updateValues.push(updates[key]);
          }
        }
      });

      if (updateFields.length > 0) {
        updateValues.push(id);
        const query = `UPDATE events SET ${updateFields.join(
          ", "
        )} WHERE id = ?`;
        await executeQuery(query, updateValues);
      }

      // Get updated event
      const updatedEvents = await executeQuery(
        `
      SELECT * FROM events WHERE id = ?
    `,
        [id]
      );

      // Get ticket tiers for the updated event
      const tiers = await executeQuery(
        `SELECT id, name, price, total_tickets as totalTickets, tickets_sold as ticketsSold
         FROM ticket_tiers WHERE event_id = ?`,
        [id]
      );

      const updatedEvent = {
        ...updatedEvents[0],
        ticketTiers: tiers,
      };

      res.json({
        message: "Event updated successfully",
        event: updatedEvent,
      });
    } catch (error) {
      console.error("Update event error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// Delete event (admin or event organizer)
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if event exists and get organizer info
    const existingEvents = await executeQuery(
      "SELECT id, organizer FROM events WHERE id = ?",
      [id]
    );
    if (existingEvents.length === 0) {
      return res.status(404).json({ error: "Event not found" });
    }

    const event = existingEvents[0];

    // Check if user is admin or the event organizer
    if (
      req.user.role !== "Administrator" &&
      event.organizer !== req.user.name
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Delete event (cascade will delete ticket_tiers and transactions)
    await executeQuery("DELETE FROM events WHERE id = ?", [id]);

    res.json({ message: "Event deleted successfully" });
  } catch (error) {
    console.error("Delete event error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

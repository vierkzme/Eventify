import express from "express";
import { body, validationResult } from "express-validator";
import { executeQuery } from "../config/database.js";
import { authenticateToken, requireRole } from "../middleware/auth.js";

const router = express.Router();

// Get all transactions (admin) or user's transactions
router.get("/", authenticateToken, async (req, res) => {
  try {
    let query = `
      SELECT t.*, e.name as event_name, e.artist, e.date as event_date, e.location,
             tt.name as tier_name, tt.price as tier_price,
             u.name as user_name, u.email as user_email
      FROM transactions t
      JOIN events e ON t.event_id = e.id
      JOIN ticket_tiers tt ON t.tier_id = tt.id
      JOIN users u ON t.user_id = u.id
    `;

    let params = [];

    // Filter transactions based on user role
    if (req.user.role === "Administrator") {
      // Admin can see all transactions
    } else if (req.user.role === "Promotor Konser") {
      // Promoters can see transactions for their events
      query += " WHERE e.organizer = ?";
      params.push(req.user.name);
    } else {
      // Regular users can only see their own transactions
      query += " WHERE t.user_id = ?";
      params.push(req.user.userId);
    }

    query += " ORDER BY t.purchase_date DESC";

    const transactions = await executeQuery(query, params);

    // Map field names to match frontend interface and ensure proper timezone handling
    const mappedTransactions = transactions.map((transaction) => ({
      ...transaction,
      eventId: transaction.event_id,
      userId: transaction.user_id,
      tierId: transaction.tier_id,
      totalPrice: parseFloat(transaction.total_price),
      purchaseDate: new Date(transaction.purchase_date + "Z").toISOString(),
      expiryDate: new Date(transaction.expiry_date + "Z").toISOString(),
    }));

    res.json(mappedTransactions);
  } catch (error) {
    console.error("Get transactions error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get transaction by ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const transactions = await executeQuery(
      `
      SELECT t.*, e.name as event_name, e.artist, e.date as event_date, e.location,
             tt.name as tier_name, tt.price as tier_price,
             u.name as user_name, u.email as user_email
      FROM transactions t
      JOIN events e ON t.event_id = e.id
      JOIN ticket_tiers tt ON t.tier_id = tt.id
      JOIN users u ON t.user_id = u.id
      WHERE t.id = ?
    `,
      [id]
    );

    if (transactions.length === 0) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    const transaction = transactions[0];

    // Users can only access their own transactions unless they're admin
    if (
      req.user.role !== "Administrator" &&
      transaction.user_id !== req.user.userId
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Map field names to match frontend interface and ensure proper timezone handling
    const mappedTransaction = {
      ...transaction,
      eventId: transaction.event_id,
      userId: transaction.user_id,
      tierId: transaction.tier_id,
      totalPrice: parseFloat(transaction.total_price),
      purchaseDate: new Date(transaction.purchase_date + "Z").toISOString(),
      expiryDate: new Date(transaction.expiry_date + "Z").toISOString(),
    };

    res.json(mappedTransaction);
  } catch (error) {
    console.error("Get transaction error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create new transaction (initiate purchase)
router.post(
  "/",
  [
    authenticateToken,
    body("eventId").isLength({ min: 1 }),
    body("tierId").isLength({ min: 1 }),
    body("quantity").isInt({ min: 1 }),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ error: "Invalid input", details: errors.array() });
      }

      const { eventId, tierId, quantity } = req.body;
      const userId = req.user.userId;

      // Check if event exists and is active
      const events = await executeQuery("SELECT * FROM events WHERE id = ?", [
        eventId,
      ]);
      if (events.length === 0) {
        return res.status(404).json({ error: "Event not found" });
      }

      const event = events[0];
      if (event.status === "Selesai" || event.status === "Dibatalkan") {
        return res
          .status(400)
          .json({ error: "Event is not available for purchase" });
      }

      // Check if tier exists and has enough tickets
      const tiers = await executeQuery(
        "SELECT * FROM ticket_tiers WHERE id = ? AND event_id = ?",
        [tierId, eventId]
      );
      if (tiers.length === 0) {
        return res.status(404).json({ error: "Ticket tier not found" });
      }

      const tier = tiers[0];
      const availableTickets = tier.total_tickets - tier.tickets_sold;

      if (availableTickets < quantity) {
        return res.status(400).json({ error: "Not enough tickets available" });
      }

      // Generate transaction ID
      const transactionId = `txn${Date.now()}`;
      const totalPrice = tier.price * quantity;

      // Convert dates to MySQL format (ensure UTC) - store as UTC timestamps
      const now = new Date();
      const expiryTime = new Date(now.getTime() + 15 * 60 * 1000); // 15 minutes

      const purchaseDate = now.toISOString().slice(0, 19).replace("T", " ");
      const expiryDate = expiryTime
        .toISOString()
        .slice(0, 19)
        .replace("T", " ");

      // Create transaction
      const transactionQuery = `
      INSERT INTO transactions (id, event_id, user_id, tier_id, quantity, total_price, purchase_date, status, expiry_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'Tertunda', ?)
    `;

      await executeQuery(transactionQuery, [
        transactionId,
        eventId,
        userId,
        tierId,
        quantity,
        totalPrice,
        purchaseDate,
        expiryDate,
      ]);

      // Get the created transaction with details
      const createdTransactions = await executeQuery(
        `
      SELECT t.*, e.name as event_name, e.artist, e.date as event_date, e.location,
             tt.name as tier_name, tt.price as tier_price,
             u.name as user_name, u.email as user_email
      FROM transactions t
      JOIN events e ON t.event_id = e.id
      JOIN ticket_tiers tt ON t.tier_id = tt.id
      JOIN users u ON t.user_id = u.id
      WHERE t.id = ?
    `,
        [transactionId]
      );

      // Map field names to match frontend interface and ensure proper timezone handling
      const mappedTransaction = {
        ...createdTransactions[0],
        eventId: createdTransactions[0].event_id,
        userId: createdTransactions[0].user_id,
        tierId: createdTransactions[0].tier_id,
        totalPrice: parseFloat(createdTransactions[0].total_price),
        purchaseDate: new Date(
          createdTransactions[0].purchase_date + "Z"
        ).toISOString(),
        expiryDate: new Date(
          createdTransactions[0].expiry_date + "Z"
        ).toISOString(),
      };

      res.status(201).json({
        message: "Transaction created successfully",
        transaction: mappedTransaction,
      });
    } catch (error) {
      console.error("Create transaction error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// Confirm transaction (complete purchase)
router.put("/:id/confirm", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Get transaction
    const transactions = await executeQuery(
      "SELECT * FROM transactions WHERE id = ?",
      [id]
    );
    if (transactions.length === 0) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    const transaction = transactions[0];

    // Users can only confirm their own transactions unless they're admin
    if (
      req.user.role !== "Administrator" &&
      transaction.user_id !== req.user.userId
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Check if transaction is pending
    if (transaction.status !== "Tertunda") {
      return res.status(400).json({ error: "Transaction cannot be confirmed" });
    }

    // Check if transaction has expired (ensure proper timezone handling)
    const currentTime = new Date();
    const expiryTime = new Date(transaction.expiry_date + "Z"); // Add Z to ensure UTC parsing

    if (currentTime > expiryTime) {
      await executeQuery(
        'UPDATE transactions SET status = "Gagal" WHERE id = ?',
        [id]
      );
      return res.status(400).json({ error: "Transaction has expired" });
    }

    // Update ticket sales
    await executeQuery(
      "UPDATE ticket_tiers SET tickets_sold = tickets_sold + ? WHERE id = ?",
      [transaction.quantity, transaction.tier_id]
    );

    // Update transaction status
    await executeQuery(
      'UPDATE transactions SET status = "Berhasil" WHERE id = ?',
      [id]
    );

    res.json({ message: "Transaction confirmed successfully" });
  } catch (error) {
    console.error("Confirm transaction error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Cancel transaction
router.put("/:id/cancel", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Get transaction
    const transactions = await executeQuery(
      "SELECT * FROM transactions WHERE id = ?",
      [id]
    );
    if (transactions.length === 0) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    const transaction = transactions[0];

    // Users can only cancel their own transactions unless they're admin
    if (
      req.user.role !== "Administrator" &&
      transaction.user_id !== req.user.userId
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Check if transaction can be cancelled
    if (
      transaction.status !== "Tertunda" &&
      transaction.status !== "Berhasil"
    ) {
      return res.status(400).json({ error: "Transaction cannot be cancelled" });
    }

    // If transaction was successful, return tickets to stock
    if (transaction.status === "Berhasil") {
      await executeQuery(
        "UPDATE ticket_tiers SET tickets_sold = tickets_sold - ? WHERE id = ?",
        [transaction.quantity, transaction.tier_id]
      );
    }

    // Update transaction status
    await executeQuery(
      'UPDATE transactions SET status = "Dibatalkan" WHERE id = ?',
      [id]
    );

    res.json({ message: "Transaction cancelled successfully" });
  } catch (error) {
    console.error("Cancel transaction error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Mark transaction as used (for ticket verification)
router.put(
  "/:id/use",
  [authenticateToken, requireRole(["Administrator", "Promotor Konser"])],
  async (req, res) => {
    try {
      const { id } = req.params;

      // Get transaction
      const transactions = await executeQuery(
        "SELECT * FROM transactions WHERE id = ?",
        [id]
      );
      if (transactions.length === 0) {
        return res.status(404).json({ error: "Transaction not found" });
      }

      const transaction = transactions[0];

      // Check if transaction is successful
      if (transaction.status !== "Berhasil") {
        return res.status(400).json({
          error: "Only successful transactions can be marked as used",
        });
      }

      // Update transaction status
      await executeQuery(
        'UPDATE transactions SET status = "Telah Digunakan" WHERE id = ?',
        [id]
      );

      res.json({ message: "Transaction marked as used successfully" });
    } catch (error) {
      console.error("Mark transaction as used error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

export default router;

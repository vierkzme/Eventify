import jwt from "jsonwebtoken";

/**
 * @fileoverview Authentication middleware untuk Eventify API
 * @module middleware/auth
 */

/**
 * Middleware untuk autentikasi JWT token
 * Memverifikasi token JWT yang dikirim dalam Authorization header
 *
 * @function authenticateToken
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void} - Melanjutkan ke middleware berikutnya atau mengembalikan error
 *
 * @example
 * // Penggunaan dalam route
 * router.get('/protected', authenticateToken, (req, res) => {
 *   res.json({ user: req.user });
 * });
 *
 * @throws {401} Access token required - Jika token tidak ada
 * @throws {403} Invalid or expired token - Jika token tidak valid
 */
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Invalid or expired token" });
    }

    req.user = user;
    next();
  });
};

/**
 * Middleware untuk validasi role user
 * Memeriksa apakah user memiliki role yang diizinkan untuk mengakses resource
 *
 * @function requireRole
 * @param {string[]} roles - Array role yang diizinkan mengakses resource
 * @returns {Function} - Middleware function untuk Express
 *
 * @example
 * // Hanya admin dan promoter yang bisa mengakses
 * router.post('/events', authenticateToken, requireRole(['Administrator', 'Promotor Konser']), createEvent);
 *
 * // Hanya admin yang bisa mengakses
 * router.delete('/users/:id', authenticateToken, requireRole(['Administrator']), deleteUser);
 *
 * @throws {401} Authentication required - Jika user belum terautentikasi
 * @throws {403} Insufficient permissions - Jika role user tidak sesuai
 */
export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }

    next();
  };
};

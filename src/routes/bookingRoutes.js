const express = require('express');
const router = express.Router();
const { book, myBookings, exportCSV } = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Bookings
 *   description: Event booking endpoints
 */

/**
 * @swagger
 * /bookings:
 *   post:
 *     summary: Book seats for an event (authenticated users)
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [eventId]
 *             properties:
 *               eventId:
 *                 type: string
 *                 example: 64f1a2b3c4d5e6f7a8b9c0d1
 *               seats:
 *                 type: integer
 *                 default: 1
 *                 example: 2
 *     responses:
 *       201:
 *         description: Booking confirmed
 *       400:
 *         description: Not enough seats available
 *       404:
 *         description: Event not found
 */
router.post('/', protect, book);

/**
 * @swagger
 * /bookings/my:
 *   get:
 *     summary: Get current user's bookings
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's bookings
 */
router.get('/my', protect, myBookings);

/**
 * @swagger
 * /bookings/export:
 *   get:
 *     summary: Export all bookings as CSV (Admin only)
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: CSV file download
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *       404:
 *         description: No bookings to export
 */
router.get('/export', protect, authorize('admin'), exportCSV);

module.exports = router;

const Booking = require('../models/Booking');
const Event = require('../models/Event');
const { Parser } = require('json2csv');

const createBooking = async ({ eventId, seats = 1 }, userId) => {
  const event = await Event.findById(eventId);
  if (!event) {
    const error = new Error('Event not found.');
    error.statusCode = 404;
    throw error;
  }

  if (event.availableSeats < seats) {
    const error = new Error(
      `Not enough seats available. Only ${event.availableSeats} seat(s) left.`
    );
    error.statusCode = 400;
    throw error;
  }

  // Decrement available seats atomically
  await Event.findByIdAndUpdate(eventId, { $inc: { availableSeats: -seats } });

  const booking = await Booking.create({ user: userId, event: eventId, seats });
  await booking.populate([
    { path: 'user', select: 'name email' },
    { path: 'event', select: 'name date capacity availableSeats' },
  ]);

  return booking;
};

const getUserBookings = async (userId) => {
  const bookings = await Booking.find({ user: userId })
    .populate('event', 'name date capacity availableSeats')
    .sort({ createdAt: -1 });
  return bookings;
};

const exportBookingsAsCSV = async () => {
  const bookings = await Booking.find({ status: 'confirmed' })
    .populate('user', 'name email')
    .populate('event', 'name date capacity')
    .sort({ createdAt: -1 });

  if (bookings.length === 0) {
    const error = new Error('No bookings to export.');
    error.statusCode = 404;
    throw error;
  }

  const data = bookings.map((b) => ({
    booking_id: b._id.toString(),
    user_name: b.user?.name || 'N/A',
    user_email: b.user?.email || 'N/A',
    event_name: b.event?.name || 'N/A',
    event_date: b.event?.date
      ? new Date(b.event.date).toISOString().split('T')[0]
      : 'N/A',
    seats_booked: b.seats,
    status: b.status,
    booked_at: new Date(b.createdAt).toISOString(),
  }));

  const fields = [
    'booking_id',
    'user_name',
    'user_email',
    'event_name',
    'event_date',
    'seats_booked',
    'status',
    'booked_at',
  ];

  const parser = new Parser({ fields });
  const csv = parser.parse(data);
  return csv;
};

module.exports = { createBooking, getUserBookings, exportBookingsAsCSV };

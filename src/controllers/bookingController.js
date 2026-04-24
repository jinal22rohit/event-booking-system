const {
  createBooking,
  getUserBookings,
  exportBookingsAsCSV,
} = require('../services/bookingService');

const book = async (req, res, next) => {
  try {
    const { eventId, seats } = req.body;

    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: 'eventId is required.',
      });
    }

    const booking = await createBooking({ eventId, seats }, req.user._id);
    res.status(201).json({
      success: true,
      message: 'Booking confirmed.',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

const myBookings = async (req, res, next) => {
  try {
    const bookings = await getUserBookings(req.user._id);
    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

const exportCSV = async (req, res, next) => {
  try {
    const csv = await exportBookingsAsCSV();
    res.header('Content-Type', 'text/csv');
    res.attachment('bookings.csv');
    res.send(csv);
  } catch (error) {
    next(error);
  }
};

module.exports = { book, myBookings, exportCSV };

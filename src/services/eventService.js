const Event = require('../models/Event');

const createEvent = async ({ name, date, capacity }, userId) => {
  const event = await Event.create({
    name,
    date,
    capacity,
    availableSeats: capacity,
    createdBy: userId,
  });
  return event;
};

const getEvents = async (query) => {
  const { start, end, page = 1, limit = 10 } = query;

  const filter = {};

  // Date range filter
  if (start || end) {
    filter.date = {};
    if (start) filter.date.$gte = new Date(start);
    if (end) filter.date.$lte = new Date(end);
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [events, total] = await Promise.all([
    Event.find(filter)
      .populate('createdBy', 'name email')
      .sort({ date: 1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Event.countDocuments(filter),
  ]);

  return {
    events,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit)),
    },
  };
};

const getEventById = async (id) => {
  const event = await Event.findById(id).populate('createdBy', 'name email');
  if (!event) {
    const error = new Error('Event not found.');
    error.statusCode = 404;
    throw error;
  }
  return event;
};

const updateEvent = async (id, updateData) => {
  const event = await Event.findById(id);
  if (!event) {
    const error = new Error('Event not found.');
    error.statusCode = 404;
    throw error;
  }

  // If capacity is changing, adjust availableSeats accordingly
  if (updateData.capacity !== undefined) {
    const seatsDiff = updateData.capacity - event.capacity;
    updateData.availableSeats = Math.max(0, event.availableSeats + seatsDiff);
  }

  const updatedEvent = await Event.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  }).populate('createdBy', 'name email');

  return updatedEvent;
};

const deleteEvent = async (id) => {
  const event = await Event.findById(id);
  if (!event) {
    const error = new Error('Event not found.');
    error.statusCode = 404;
    throw error;
  }
  await Event.findByIdAndDelete(id);
  return { message: 'Event deleted successfully.' };
};

module.exports = { createEvent, getEvents, getEventById, updateEvent, deleteEvent };

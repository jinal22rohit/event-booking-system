const {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} = require('../services/eventService');

const create = async (req, res, next) => {
  try {
    const { name, date, capacity } = req.body;

    if (!name || !date || !capacity) {
      return res.status(400).json({
        success: false,
        message: 'name, date, and capacity are required.',
      });
    }

    const event = await createEvent({ name, date, capacity }, req.user._id);

    res.status(201).json({
      success: true,
      message: 'Event created successfully.',
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

const list = async (req, res, next) => {
  try {
    const result = await getEvents(req.query);
    res.status(200).json({
      success: true,
      data: result.events,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getOne = async (req, res, next) => {
  try {
    const event = await getEventById(req.params.id);
    res.status(200).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const event = await updateEvent(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: 'Event updated successfully.',
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const result = await deleteEvent(req.params.id);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

module.exports = { create, list, getOne, update, remove };

const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
      minlength: [3, 'Event name must be at least 3 characters'],
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    capacity: {
      type: Number,
      required: [true, 'Capacity is required'],
      min: [1, 'Capacity must be at least 1'],
    },
    availableSeats: {
      type: Number,
      min: [0, 'Available seats cannot be negative'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

// Auto-set availableSeats = capacity on creation
eventSchema.pre('save', function (next) {
  if (this.isNew) {
    this.availableSeats = this.capacity;
  }
  next();
});

// When capacity is updated, adjust availableSeats proportionally
eventSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate();
  if (update.capacity !== undefined) {
    // Will be handled in service layer for accurate seat diff calculation
  }
  next();
});

module.exports = mongoose.model('Event', eventSchema);

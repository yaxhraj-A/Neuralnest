const mongoose = require('mongoose');

const shapeSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['square', 'ushape', 'lshape', 'tshape', 'door', 'wall'],
    required: true,
  },
  position: {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
  },
  size: {
    width: { type: Number, required: true },
    height: { type: Number, required: true },
  },
  rotation: { type: Number, default: 0 },
  metadata: mongoose.Schema.Types.Mixed,
});

const designSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a design name'],
    trim: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  shapes: [shapeSchema],
  dimensions: {
    width: { type: Number, default: 10 },
    height: { type: Number, default: 10 },
  },
  isPublic: { type: Boolean, default: false },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: Date,
  aiOptimized: Boolean,
  tags: [String],
  thumbnail: String,
});

// Update timestamp before saving
designSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const Design = mongoose.model('Design', designSchema);
module.exports = Design;
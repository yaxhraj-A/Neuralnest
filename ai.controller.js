const Design = require('../models/Design.model');
const AppError = require('../utils/errorHandler');
const axios = require('axios');

exports.optimizeDesign = async (req, res, next) => {
  try {
    const design = await Design.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!design) {
      return next(new AppError('No design found with that ID', 404));
    }

    // Call AI microservice for optimization
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/optimize`, {
      design: design.toObject(),
    });

    // Update design with optimized version
    const optimizedDesign = await Design.findByIdAndUpdate(
      req.params.id,
      {
        shapes: response.data.optimizedShapes,
        aiOptimized: true,
      },
      { new: true }
    );

    res.status(200).json({
      status: 'success',
      data: {
        design: optimizedDesign,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.generateAlternatives = async (req, res, next) => {
  try {
    const design = await Design.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!design) {
      return next(new AppError('No design found with that ID', 404));
    }

    // Call AI microservice for alternatives
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/alternatives`, {
      design: design.toObject(),
      count: req.body.count || 3,
    });

    res.status(200).json({
      status: 'success',
      results: response.data.alternatives.length,
      data: {
        alternatives: response.data.alternatives,
      },
    });
  } catch (err) {
    next(err);
  }
};
const Design = require('../models/Design.model');
const User = require('../models/User.model');
const AppError = require('../utils/errorHandler');
const APIFeatures = require('../utils/apiFeatures');

exports.getAllDesigns = async (req, res, next) => {
  try {
    const features = new APIFeatures(
      Design.find({ $or: [{ user: req.user.id }, { isPublic: true }] }),
      req.query
    )
      .filter()
      .sort()
      .limitFields()
      .paginate();

    const designs = await features.query;

    res.status(200).json({
      status: 'success',
      results: designs.length,
      data: {
        designs,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getDesign = async (req, res, next) => {
  try {
    const design = await Design.findOne({
      _id: req.params.id,
      $or: [{ user: req.user.id }, { isPublic: true }],
    });

    if (!design) {
      return next(new AppError('No design found with that ID', 404));
    }

    res.status(200).json({
      status: 'success',
      data: {
        design,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.createDesign = async (req, res, next) => {
  try {
    const newDesign = await Design.create({
      ...req.body,
      user: req.user.id,
    });

    // Add design to user's designs array
    await User.findByIdAndUpdate(req.user.id, {
      $push: { designs: newDesign._id },
    });

    res.status(201).json({
      status: 'success',
      data: {
        design: newDesign,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.updateDesign = async (req, res, next) => {
  try {
    const design = await Design.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id,
      },
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!design) {
      return next(new AppError('No design found with that ID', 404));
    }

    res.status(200).json({
      status: 'success',
      data: {
        design,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteDesign = async (req, res, next) => {
  try {
    const design = await Design.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!design) {
      return next(new AppError('No design found with that ID', 404));
    }

    // Remove design from user's designs array
    await User.findByIdAndUpdate(req.user.id, {
      $pull: { designs: design._id },
    });

    res.status(204).json({
      status: 'success',
      data: null,
    });
  } catch (err) {
    next(err);
  }
};
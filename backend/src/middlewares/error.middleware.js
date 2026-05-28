/*
  Centralized error handler for validation, JWT, Mongo, and custom errors.
  Place this after routes in app.js.
*/

const AppError = require('../utils/appError');

function errorHandler(err, req, res, next) {
  if (!err) {
    return next();
  }

  if (err.isJoi) {
    return res.status(400).json({
      success: false,
      message: 'Validation error.',
      details: err.details
    });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token.'
    });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Mongo validation error.',
      details: err.errors
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format.'
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'Duplicate key error.',
      details: err.keyValue
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      details: err.details || undefined
    });
  }

  console.error('Unhandled error: ', err);
  return res.status(500).json({
    success: false,
    message: 'Internal server error.'
  });
}

module.exports = errorHandler;

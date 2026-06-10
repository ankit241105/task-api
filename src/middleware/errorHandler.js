function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(422).json({
      error: {
        message: messages.join(', '),
        code: 'VALIDATION_ERROR',
      },
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      error: {
        message: 'Invalid resource identifier',
        code: 'INVALID_ID',
      },
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      error: {
        message: 'Email already in use',
        code: 'DUPLICATE_EMAIL',
      },
    });
  }

  if (err.statusCode) {
    return res.status(err.statusCode).json({
      error: {
        message: err.message,
        code: err.code || 'ERROR',
      },
    });
  }

  return res.status(500).json({
    error: {
      message: 'Internal server error',
      code: 'INTERNAL_ERROR',
    },
  });
}

export default errorHandler;

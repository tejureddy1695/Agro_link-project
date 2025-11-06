const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch((error) => {
    console.error('Async handler caught an error:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
      code: error.code,
      statusCode: error.statusCode,
      path: req.path,
      method: req.method,
      body: req.body,
      query: req.query,
      params: req.params
    });
    
    // If the error doesn't have a status code, default to 500
    if (!error.statusCode) {
      error.statusCode = 500;
    }
    
    // If it's a validation error, include the validation errors in the response
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      error.message = `Validation Error: ${messages.join(', ')}`;
      error.statusCode = 400;
    }
    
    // Pass the error to the next middleware
    next(error);
  });
};

module.exports = asyncHandler;

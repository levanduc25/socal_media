const errorHandle = (err, req, res, next) => {
  console.error(err.stack);

  const statusCode = err.statusCode || err.status || 500;

  res.status(statusCode).json({
    status: "error",
    message: err.message || "Internal Server Error",
  });
};

module.exports = errorHandle;

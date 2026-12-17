const winston = require("winston");
const expressWinston = require("express-winston");

const requestFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.printf(
    ({ timestamp, level, message }) => `${timestamp} ${level}: ${message}`
  )
);

const requestLogger = expressWinston.logger({
  transports: [
    new winston.transports.File({ filename: "request.log" }),
    new winston.transports.Console(),
  ],
  format: requestFormat,
  meta: false,
  msg: "{{req.method}} {{req.path}}",
});

const errorLogger = expressWinston.errorLogger({
  transports: [
    new winston.transports.File({ filename: "error.log" }),
    new winston.transports.Console(),
  ],
  format: winston.format.json(),
});

module.exports = { requestLogger, errorLogger };
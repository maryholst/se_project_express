module.exports.OK = 200
module.exports.CREATED = 201
module.exports.BAD_REQUEST = 400
module.exports.UNAUTHORIZED = 401
module.exports.NOT_FOUND = 404
module.exports.FORBIDDEN = 403
module.exports.CONFLICT = 409
module.exports.INTERNAL_SERVER_ERROR = 500
module.exports.MONGO_DUPLICATE_KEY = 11000

class HttpError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.message = message;
        this.statusCode = statusCode;
    }
}

class BadRequestError extends HttpError {
  constructor(message) {
    super(message, 400);
  }
}

class UnauthorizedError extends HttpError {
  constructor(message) {
    super(message, 401);
  }
}

class ForbiddenError extends HttpError {
  constructor(message) {
    super(message, 403);
  }
}

class NotFoundError extends HttpError {
  constructor(message) {
    super(message, 404);
  }
}

class ConflictError extends HttpError {
  constructor(message) {
    super(message, 409);
  }
}

module.exports.BadRequestError = BadRequestError;
module.exports.UnauthorizedError = UnauthorizedError;
module.exports.ForbiddenError = ForbiddenError;
module.exports.NotFoundError = NotFoundError;
module.exports.ConflictError = ConflictError;
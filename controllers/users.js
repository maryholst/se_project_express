const validator = require("validator");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/users");
const { JWT_SECRET } = require("../utils/config");
const {
  CREATED,
  BAD_REQUEST,
  CONFLICT,
  UnauthorizedError,
  NotFoundError,
} = require("../utils/errors");

module.exports.getCurrentUser = (req, res, next) =>
  User.findById(req.user._id)
    .orFail()
    .then((user) => res.send(user))
    .catch((err) => {
      if (err.name === "CastError") {
        next(new NotFoundError("Sorry, this user does not exist"))
      } else {
        next(err)
      }
    });

module.exports.updateCurrentUser = (req, res, next) => {
  const { name, avatar } = req.body || {};
  const update = {};

  if (name !== undefined) {
    update.name = name;
  }
  if (avatar !== undefined) {
    update.avatar = avatar;
  }
  if (Object.keys(update).length === 0) {
    return res.status(BAD_REQUEST).send({ message: "Invalid user data" });
  }

  return User.findByIdAndUpdate(req.user._id, update, {
    new: true,
    runValidators: true,
  })
    .orFail()
    .then((user) => res.send(user))
    .catch((err) => {
      if (err.name === "CastError") {
        next(new UnauthorizedError("You are not authorized to update this information"))
      } else {
        next(err)
      }
    });
};

module.exports.createUser = async (req, res, next) => {
  const { name, avatar, email, password } = req.body || {};

  if (
    !name ||
    typeof name !== "string" ||
    name.length < 2 ||
    name.length > 30 ||
    !avatar ||
    typeof avatar !== "string" ||
    !validator.isURL(avatar) ||
    !email ||
    typeof email !== "string" ||
    !validator.isEmail(email) ||
    !password ||
    typeof password !== "string"
  ) {
    return res.status(BAD_REQUEST).send({ message: "Invalid user data" });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(CONFLICT).send({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      avatar,
      email,
      password: hashedPassword,
    });

    const userData = user.toObject();
    delete userData.password;
    return res.status(CREATED).send(userData);
  } catch (err) {
    return next(err);
  }
};

module.exports.login = (req, res, next) => {
  const { email, password } = req.body || {};

  if (
    typeof email !== "string" ||
    !validator.isEmail(email) ||
    typeof password !== "string" ||
    !password
  ) {
    return res
      .status(BAD_REQUEST)
      .send({ message: "Invalid email or password" });
  }

  return User.findUserByCredentials(email, password)
    .then((user) => {
      if (!JWT_SECRET) {
        throw new Error("JWT_SECRET environment variable is not configured");
      }

      const token = jwt.sign({ _id: user._id }, JWT_SECRET, {
        expiresIn: "7d",
      });
      return res.send({ token });
    })
    .catch((err) => next(err));
};

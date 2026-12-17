const mongoose = require("mongoose");
const validator = require("validator");
const clothingItems = require("../models/clothingItems");
const {
  OK,
  CREATED,
  BAD_REQUEST,
  FORBIDDEN,
  BadRequestError,
} = require("../utils/errors");

module.exports.getClothingItems = (req, res, next) =>
  clothingItems
    .find({})
    .then((items) => res.send(items))
    .catch((err) =>  next(err));

module.exports.createClothingItems = (req, res, next) => {
  const { name, weather, imageUrl } = req.body || {};

  if (
    !name ||
    typeof name !== "string" ||
    name.length < 2 ||
    name.length > 30 ||
    !["hot", "warm", "cold"].includes(weather) ||
    !imageUrl ||
    typeof imageUrl !== "string" ||
    !validator.isURL(imageUrl)
  ) {
    return res.status(BAD_REQUEST).send({ message: "Invalid item data" });
  }

  return clothingItems
    .create({
      name,
      weather,
      imageUrl,
      owner: req.user._id,
    })
    .then((item) => res.status(CREATED).send(item))
    .catch((err) => next());
};

module.exports.deleteClothingItems = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.itemId)) {
    return res.status(BAD_REQUEST).send({ message: "Invalid item ID" });
  }

  return clothingItems
    .findById(req.params.itemId)
    .orFail()
    .then((item) => {
      if (item.owner.toString() !== req.user._id.toString()) {
        return res
          .status(FORBIDDEN)
          .send({ message: "You do not have permission to delete this item" });
      }

      return clothingItems
        .findByIdAndDelete(item._id)
        .then((deletedItem) => res.status(OK).send(deletedItem));
    })
    .catch((err) => {
      if (err.name == "CastError") {
        next(new BadRequestError("This id string is in an invalid format"))
      } else {
        next(err)
      }
    });
};

module.exports.likeClothingItems = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.itemId)) {
    return res.status(BAD_REQUEST).send({ message: "Invalid item ID" });
  }
  if (!req.user || !mongoose.isValidObjectId(req.user._id)) {
    return res.status(BAD_REQUEST).send({ message: "Invalid user ID" });
  }

  return clothingItems
    .findByIdAndUpdate(
      req.params.itemId,
      { $addToSet: { likes: req.user._id } },
      { new: true }
    )
    .orFail()
    .then((item) => res.status(OK).send(item))
    .catch((err) => {
      if (err.name === "CastError") {
        next(new BadRequestError("This id string is in an invalid format"))
      } else {
        next(err)
      }
    });
};

module.exports.deleteLikeClothingItems = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.itemId)) {
    return res.status(BAD_REQUEST).send({ message: "Invalid item ID" });
  }
  if (!req.user || !mongoose.isValidObjectId(req.user._id)) {
    return res.status(BAD_REQUEST).send({ message: "Invalid user ID" });
  }

  return clothingItems
    .findByIdAndUpdate(
      req.params.itemId,
      { $pull: { likes: req.user._id } },
      { new: true }
    )
    .orFail()
    .then((item) => res.status(OK).send(item))
    .catch((err) => {
      if (err.name === "CastError") {
        next(new BadRequestError("This id string is in an invalid format"))
      } else {
        next(err)
      }
    });
};

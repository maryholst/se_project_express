const router = require("express").Router();
const ClothingItems = require("../controllers/clothingItems");
const auth = require("../middlewares/auth");
const {
  validateClothingItem,
  validateID,
} = require("../middlewares/validation");

router.get("/", ClothingItems.getClothingItems);
router.post("/", auth, validateClothingItem, ClothingItems.createClothingItems);
router.delete("/:itemId", auth, validateID, ClothingItems.deleteClothingItems);
router.put("/:itemId/likes", auth, validateID, ClothingItems.likeClothingItems);
router.delete(
  "/:itemId/likes",
  auth,
  validateID,
  ClothingItems.deleteLikeClothingItems
);

module.exports = router;
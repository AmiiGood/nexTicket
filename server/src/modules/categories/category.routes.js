const express = require("express");
const router = express.Router();
const { authenticate } = require("../../middlewares/auth");
const { authorize } = require("../../middlewares/roles");
const {
  createCategory,
  getCategories,
  createSubcategory,
  getSubcategories,
  updateCategory,
} = require("./category.controller");

router.post("/", authenticate, authorize("admin"), createCategory);
router.put("/:id", authenticate, authorize("admin"), updateCategory);
router.get("/", authenticate, getCategories);
router.post(
  "/:categoryId/subcategories",
  authenticate,
  authorize("admin"),
  createSubcategory,
);
router.get("/:categoryId/subcategories", authenticate, getSubcategories);

module.exports = router;

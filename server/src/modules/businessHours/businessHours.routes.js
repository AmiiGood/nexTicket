const express = require("express");
const router = express.Router();
const { authenticate } = require("../../middlewares/auth");
const { authorize } = require("../../middlewares/roles");
const {
  getBusinessHours,
  updateBusinessHour,
} = require("./businessHours.controller");

router.get("/", authenticate, getBusinessHours);
router.put("/:id", authenticate, authorize("admin"), updateBusinessHour);

module.exports = router;

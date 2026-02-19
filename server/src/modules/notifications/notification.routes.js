const express = require("express");
const router = express.Router();
const { authenticate } = require("../../middlewares/auth");
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
} = require("./notification.controller");

router.get("/", authenticate, getNotifications);
router.put("/:id/read", authenticate, markAsRead);
router.put("/read-all", authenticate, markAllAsRead);

module.exports = router;

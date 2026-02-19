const express = require("express");
const router = express.Router();
const { authenticate } = require("../../middlewares/auth");
const { authorize } = require("../../middlewares/roles");
const {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  getDashboardStats,
} = require("./ticket.controller");

router.post("/", authenticate, createTicket);
router.get("/", authenticate, getTickets);
router.get("/:id", authenticate, getTicketById);
router.put("/:id", authenticate, authorize("admin", "agent"), updateTicket);
router.get("/dashboard/stats", authenticate, getDashboardStats);

module.exports = router;

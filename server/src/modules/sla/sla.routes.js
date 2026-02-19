const express = require("express");
const router = express.Router();
const { authenticate } = require("../../middlewares/auth");
const { authorize } = require("../../middlewares/roles");
const { createSLA, getSLAs, updateSLA } = require("./sla.controller");

router.post("/", authenticate, authorize("admin"), createSLA);
router.get("/", authenticate, getSLAs);
router.put("/:id", authenticate, authorize("admin"), updateSLA);

module.exports = router;

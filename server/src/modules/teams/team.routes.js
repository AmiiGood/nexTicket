const express = require("express");
const router = express.Router();
const { authenticate } = require("../../middlewares/auth");
const { authorize } = require("../../middlewares/roles");
const {
  createTeam,
  getTeams,
  addMember,
  removeMember,
} = require("./team.controller");

router.post("/", authenticate, authorize("admin"), createTeam);
router.get("/", authenticate, getTeams);
router.post("/:teamId/members", authenticate, authorize("admin"), addMember);
router.delete(
  "/:teamId/members/:userId",
  authenticate,
  authorize("admin"),
  removeMember,
);

module.exports = router;

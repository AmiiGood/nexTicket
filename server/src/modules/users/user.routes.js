const express = require("express");
const router = express.Router();
const { authenticate } = require("../../middlewares/auth");
const { authorize } = require("../../middlewares/roles");
const {
  getUsers,
  updateUser,
  deactivateUser,
  createUser,
  getMe,
  updateMe,
  changePassword,
} = require("./user.controller");

router.get("/", authenticate, authorize("admin"), getUsers);
router.post("/", authenticate, authorize("admin"), createUser);
router.put("/:id", authenticate, authorize("admin"), updateUser);
router.delete("/:id", authenticate, authorize("admin"), deactivateUser);
router.get('/me', authenticate, getMe);
router.put('/me', authenticate, updateMe);
router.put('/me/password', authenticate, changePassword);

module.exports = router;

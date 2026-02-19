const express = require("express");
const router = express.Router();
const { authenticate } = require("../../middlewares/auth");
const { authorize } = require("../../middlewares/roles");
const { createDepartment, getDepartments, updateDepartment } = require("./department.controller");

router.post("/", authenticate, authorize("admin"), createDepartment);
router.put("/:id", authenticate, authorize("admin"), updateDepartment);
router.get("/", authenticate, getDepartments);

module.exports = router;

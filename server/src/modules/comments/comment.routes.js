const express = require("express");
const router = express.Router({ mergeParams: true }); // para acceder a :ticketId
const { authenticate } = require("../../middlewares/auth");
const { authorize } = require("../../middlewares/roles");
const { addComment, getComments } = require("./comment.controller");

router.post("/", authenticate, addComment);
router.get("/", authenticate, getComments);

module.exports = router;

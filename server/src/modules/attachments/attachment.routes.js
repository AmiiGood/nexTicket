const express = require("express");
const router = express.Router({ mergeParams: true });
const multer = require("multer");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const { authenticate } = require("../../middlewares/auth");
const {
  uploadAttachment,
  getAttachments,
  downloadAttachment,
  deleteAttachment,
} = require("./attachment.controller");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "src/uploads/"),
  filename: (req, file, cb) =>
    cb(null, `${uuidv4()}${path.extname(file.originalname)}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "text/plain",
    ];
    allowed.includes(file.mimetype)
      ? cb(null, true)
      : cb(new Error("Tipo de archivo no permitido"));
  },
});

router.get("/", authenticate, getAttachments);
router.post("/", authenticate, upload.single("file"), uploadAttachment);
router.get("/:id/download", authenticate, downloadAttachment);
router.delete("/:id", authenticate, deleteAttachment);

module.exports = router;

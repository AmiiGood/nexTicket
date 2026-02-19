const pool = require("../../config/db");
const path = require("path");
const fs = require("fs");

const uploadAttachment = async (req, res) => {
  const { ticketId } = req.params;
  const { id: user_id } = req.user;

  if (!req.file)
    return res.status(400).json({ message: "No se envió ningún archivo" });

  const result = await pool.query(
    `INSERT INTO attachments (ticket_id, uploaded_by, filename, original_name, mime_type, size_bytes, storage_path)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [
      ticketId,
      user_id,
      req.file.filename,
      req.file.originalname,
      req.file.mimetype,
      req.file.size,
      req.file.path,
    ],
  );

  res.status(201).json({ attachment: result.rows[0] });
};

const getAttachments = async (req, res) => {
  const { ticketId } = req.params;
  const result = await pool.query(
    `SELECT a.*, u.name AS uploaded_by_name
     FROM attachments a
     JOIN users u ON a.uploaded_by = u.id
     WHERE a.ticket_id = $1
     ORDER BY a.created_at ASC`,
    [ticketId],
  );
  res.json({ attachments: result.rows });
};

const downloadAttachment = async (req, res) => {
  const { id } = req.params;
  const result = await pool.query("SELECT * FROM attachments WHERE id = $1", [
    id,
  ]);
  if (!result.rows.length)
    return res.status(404).json({ message: "Archivo no encontrado" });

  const file = result.rows[0];
  if (!fs.existsSync(file.storage_path))
    return res.status(404).json({ message: "Archivo no disponible" });

  res.download(file.storage_path, file.original_name || file.filename);
};

const deleteAttachment = async (req, res) => {
  const { id } = req.params;
  const { role, id: userId } = req.user;

  const result = await pool.query("SELECT * FROM attachments WHERE id = $1", [
    id,
  ]);
  if (!result.rows.length)
    return res.status(404).json({ message: "No encontrado" });

  const file = result.rows[0];
  if (role === "client" && file.uploaded_by !== userId)
    return res.status(403).json({ message: "Sin permiso" });

  if (fs.existsSync(file.storage_path)) fs.unlinkSync(file.storage_path);
  await pool.query("DELETE FROM attachments WHERE id = $1", [id]);

  res.json({ message: "Archivo eliminado" });
};

module.exports = {
  uploadAttachment,
  getAttachments,
  downloadAttachment,
  deleteAttachment,
};

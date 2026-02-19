const pool = require("../../config/db");
const { notify } = require("../notifications/notification.service");

const addComment = async (req, res) => {
  const { ticketId } = req.params;
  const { content, is_internal } = req.body;
  const { id: user_id, role } = req.user;

  // Clientes no pueden poner comentarios internos
  const internal = role === "client" ? false : is_internal || false;

  // Verificar que el ticket existe y el cliente solo comenta los suyos
  const ticket = await pool.query("SELECT * FROM tickets WHERE id = $1", [
    ticketId,
  ]);
  if (!ticket.rows.length)
    return res.status(404).json({ message: "Ticket no encontrado" });
  if (role === "client" && ticket.rows[0].created_by !== user_id) {
    return res.status(403).json({ message: "Sin acceso a este ticket" });
  }

  const result = await pool.query(
    `INSERT INTO comments (ticket_id, user_id, content, is_internal)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [ticketId, user_id, content, internal],
  );

  // Actualizar updated_at del ticket
  await pool.query("UPDATE tickets SET updated_at = NOW() WHERE id = $1", [
    ticketId,
  ]);

  if (!internal) {
    const ticketData = ticket.rows[0];
    // Notificar al creador si quien comenta es agente/admin
    if (role !== "client") {
      await notify({
        type: "comment_added",
        ticket: ticketData,
        targetUserId: ticketData.created_by,
      });
    }
  }

  res.status(201).json({ comment: result.rows[0] });
};

const getComments = async (req, res) => {
  const { ticketId } = req.params;
  const { role } = req.user;

  const result = await pool.query(
    `SELECT c.*, u.name AS user_name, u.role AS user_role
     FROM comments c
     JOIN users u ON c.user_id = u.id
     WHERE c.ticket_id = $1 ${role === "client" ? "AND c.is_internal = FALSE" : ""}
     ORDER BY c.created_at ASC`,
    [ticketId],
  );

  res.json({ comments: result.rows });
};

module.exports = { addComment, getComments };

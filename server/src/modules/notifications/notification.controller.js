const pool = require("../../config/db");

const getNotifications = async (req, res) => {
  const { id: user_id } = req.user;

  const result = await pool.query(
    `SELECT n.*, t.title AS ticket_title FROM notifications n
     LEFT JOIN tickets t ON n.ticket_id = t.id
     WHERE n.user_id = $1
     ORDER BY n.created_at DESC
     LIMIT 50`,
    [user_id],
  );

  const unread = result.rows.filter((n) => !n.read).length;
  res.json({ notifications: result.rows, unread });
};

const markAsRead = async (req, res) => {
  const { id } = req.params;
  const { id: user_id } = req.user;

  const result = await pool.query(
    "UPDATE notifications SET read = TRUE WHERE id = $1 AND user_id = $2 RETURNING *",
    [id, user_id],
  );

  if (!result.rows.length)
    return res.status(404).json({ message: "Notificación no encontrada" });
  res.json({ notification: result.rows[0] });
};

const markAllAsRead = async (req, res) => {
  const { id: user_id } = req.user;

  await pool.query(
    "UPDATE notifications SET read = TRUE WHERE user_id = $1 AND read = FALSE",
    [user_id],
  );

  res.json({ message: "Todas marcadas como leídas" });
};

module.exports = { getNotifications, markAsRead, markAllAsRead };

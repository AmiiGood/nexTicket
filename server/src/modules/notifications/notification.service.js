const pool = require("../../config/db");
const { sendMail } = require("../../config/mailer");
const templates = require("../../config/emailTemplates");

const createNotification = async (user_id, ticket_id, type) => {
  await pool.query(
    "INSERT INTO notifications (user_id, ticket_id, type) VALUES ($1,$2,$3)",
    [user_id, ticket_id, type],
  );
};

const notify = async ({ type, ticket, targetUserId }) => {
  console.log("notify llamado:", { type, ticketId: ticket.id, targetUserId });
  try {
    await createNotification(targetUserId, ticket.id, type);
    console.log("Notificación creada en BD");

    const userResult = await pool.query("SELECT * FROM users WHERE id = $1", [
      targetUserId,
    ]);
    const user = userResult.rows[0];
    console.log("Usuario encontrado:", user?.email);

    if (!user) return;

    let template;
    if (type === "ticket_assigned")
      template = templates.ticketAssigned(ticket, user);
    if (type === "status_changed")
      template = templates.ticketStatusChanged(ticket, user, ticket.oldStatus);
    if (type === "comment_added")
      template = templates.commentAdded(ticket, user);
    if (type === "sla_warning") template = templates.slaWarning(ticket, user);

    console.log("Template generado:", template?.subject);

    if (template) await sendMail({ to: user.email, ...template });
  } catch (err) {
    console.error("Error en notify:", err.message);
  }
};

module.exports = { notify };

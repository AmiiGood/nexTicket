const pool = require("../../config/db");

const { notify } = require("../notifications/notification.service");

const { addBusinessHours } = require("../../utils/businessHours");

const createTicket = async (req, res) => {
  const {
    title,
    description,
    priority,
    department_id,
    category_id,
    subcategory_id,
  } = req.body;
  const created_by = req.user.id;

  const sla = await pool.query(
    "SELECT * FROM sla_policies WHERE department_id = $1 AND priority = $2",
    [department_id, priority || "medium"],
  );

  let sla_response_due_at = null;
  let sla_resolution_due_at = null;

  if (sla.rows.length) {
    const now = new Date();
    sla_response_due_at = await addBusinessHours(
      now,
      sla.rows[0].response_time_hours,
    );
    sla_resolution_due_at = await addBusinessHours(
      now,
      sla.rows[0].resolution_time_hours,
    );
  }

  const result = await pool.query(
    `INSERT INTO tickets 
      (title, description, priority, department_id, category_id, subcategory_id, created_by, sla_response_due_at, sla_resolution_due_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     RETURNING *`,
    [
      title,
      description,
      priority || "medium",
      department_id,
      category_id,
      subcategory_id,
      created_by,
      sla_response_due_at,
      sla_resolution_due_at,
    ],
  );

  res.status(201).json({ ticket: result.rows[0] });
};

const getTickets = async (req, res) => {
  const { role, id } = req.user;
  const { status, priority, department_id } = req.query;

  let conditions = [];
  let params = [];
  let i = 1;

  // Clientes solo ven sus tickets
  if (role === "client") {
    conditions.push(`t.created_by = $${i++}`);
    params.push(id);
  }

  if (status) {
    conditions.push(`t.status = $${i++}`);
    params.push(status);
  }
  if (priority) {
    conditions.push(`t.priority = $${i++}`);
    params.push(priority);
  }
  if (department_id) {
    conditions.push(`t.department_id = $${i++}`);
    params.push(department_id);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query(
    `SELECT t.*, 
      u.name AS created_by_name,
      a.name AS assigned_to_name,
      d.name AS department_name,
      c.name AS category_name
     FROM tickets t
     LEFT JOIN users u ON t.created_by = u.id
     LEFT JOIN users a ON t.assigned_to = a.id
     LEFT JOIN departments d ON t.department_id = d.id
     LEFT JOIN categories c ON t.category_id = c.id
     ${where}
     ORDER BY t.created_at DESC`,
    params,
  );

  res.json({ tickets: result.rows });
};

const getTicketById = async (req, res) => {
  const { id } = req.params;
  const { role, id: userId } = req.user;

  const result = await pool.query(
    `SELECT t.*, 
      u.name AS created_by_name,
      a.name AS assigned_to_name,
      d.name AS department_name,
      c.name AS category_name,
      s.name AS subcategory_name
     FROM tickets t
     LEFT JOIN users u ON t.created_by = u.id
     LEFT JOIN users a ON t.assigned_to = a.id
     LEFT JOIN departments d ON t.department_id = d.id
     LEFT JOIN categories c ON t.category_id = c.id
     LEFT JOIN subcategories s ON t.subcategory_id = s.id
     WHERE t.id = $1`,
    [id],
  );

  if (!result.rows.length)
    return res.status(404).json({ message: "Ticket no encontrado" });

  const ticket = result.rows[0];
  if (role === "client" && ticket.created_by !== userId) {
    return res.status(403).json({ message: "Sin acceso a este ticket" });
  }

  // Comentarios (clientes no ven internos)
  const comments = await pool.query(
    `SELECT c.*, u.name AS user_name FROM comments c
     JOIN users u ON c.user_id = u.id
     WHERE c.ticket_id = $1 ${role === "client" ? "AND c.is_internal = FALSE" : ""}
     ORDER BY c.created_at ASC`,
    [id],
  );

  res.json({ ticket, comments: comments.rows });
};

const updateTicket = async (req, res) => {
  const { id } = req.params;
  const { status, priority, assigned_to, team_id } = req.body;
  const changed_by = req.user.id;

  const current = await pool.query("SELECT * FROM tickets WHERE id = $1", [id]);
  if (!current.rows.length)
    return res.status(404).json({ message: "Ticket no encontrado" });

  const ticket = current.rows[0];

  const fields = { status, priority, assigned_to, team_id };
  for (const [field, newValue] of Object.entries(fields)) {
    if (newValue !== undefined && String(newValue) !== String(ticket[field])) {
      await pool.query(
        "INSERT INTO ticket_history (ticket_id, changed_by, field, old_value, new_value) VALUES ($1,$2,$3,$4,$5)",
        [id, changed_by, field, ticket[field], newValue],
      );
    }
  }

  const result = await pool.query(
    `UPDATE tickets SET
      status = COALESCE($1, status),
      priority = COALESCE($2, priority),
      assigned_to = COALESCE($3, assigned_to),
      team_id = COALESCE($4, team_id),
      closed_at = CASE WHEN $1 IN ('resolved','closed') THEN NOW() ELSE closed_at END,
      updated_at = NOW()
     WHERE id = $5 RETURNING *`,
    [status, priority, assigned_to, team_id, id],
  );

  const updatedTicket = result.rows[0];

  console.log("--- updateTicket ---");
  console.log("status recibido:", status, "| status actual:", ticket.status);
  console.log(
    "assigned_to recibido:",
    assigned_to,
    "| assigned_to actual:",
    ticket.assigned_to,
  );

  if (status && status !== ticket.status) {
    updatedTicket.oldStatus = ticket.status;
    await notify({
      type: "status_changed",
      ticket: updatedTicket,
      targetUserId: ticket.created_by,
    });
  }

  if (assigned_to && assigned_to !== ticket.assigned_to) {
    await notify({
      type: "ticket_assigned",
      ticket: updatedTicket,
      targetUserId: assigned_to,
    });
  }

  res.json({ ticket: updatedTicket });
};

const getDashboardStats = async (req, res) => {
  const { role, id } = req.user;
  const isClient = role === "client";
  const userFilter = isClient ? `WHERE t.created_by = '${id}'` : "";
  const andUserFilter = isClient ? `AND t.created_by = '${id}'` : "";

  const [summary, slaAtRisk, recent, byStatus] = await Promise.all([
    // Resumen por estado
    pool.query(`
      SELECT
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE status = 'open') AS open,
        COUNT(*) FILTER (WHERE status = 'in_progress') AS in_progress,
        COUNT(*) FILTER (WHERE status = 'resolved') AS resolved,
        COUNT(*) FILTER (WHERE status = 'closed') AS closed,
        COUNT(*) FILTER (WHERE status = 'waiting') AS waiting
      FROM tickets t ${userFilter}
    `),

    // SLA por vencer (próximas 24h)
    pool.query(`
      SELECT t.id, t.title, t.priority, t.status, t.sla_resolution_due_at,
        u.name AS assigned_to_name, d.name AS department_name
      FROM tickets t
      LEFT JOIN users u ON t.assigned_to = u.id
      LEFT JOIN departments d ON t.department_id = d.id
      WHERE t.status NOT IN ('resolved','closed')
      AND t.sla_breached = FALSE
      AND t.sla_resolution_due_at <= NOW() + INTERVAL '24 hours'
      ${andUserFilter}
      ORDER BY t.sla_resolution_due_at ASC
      LIMIT 5
    `),

    // Actividad reciente
    pool.query(`
      SELECT th.field, th.old_value, th.new_value, th.created_at,
        u.name AS changed_by_name,
        t.title AS ticket_title, t.id AS ticket_id
      FROM ticket_history th
      JOIN users u ON th.changed_by = u.id
      JOIN tickets t ON th.ticket_id = t.id
      ${isClient ? `WHERE t.created_by = '${id}'` : ""}
      ORDER BY th.created_at DESC
      LIMIT 8
    `),

    // Por estado para gráfica (últimos 30 días)
    pool.query(`
      SELECT DATE(created_at) AS date, status, COUNT(*) AS count
      FROM tickets t
      WHERE created_at >= NOW() - INTERVAL '30 days'
      ${andUserFilter}
      GROUP BY DATE(created_at), status
      ORDER BY date ASC
    `),
  ]);

  res.json({
    summary: summary.rows[0],
    slaAtRisk: slaAtRisk.rows,
    recent: recent.rows,
    byStatus: byStatus.rows,
  });
};

module.exports = {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  getDashboardStats,
};

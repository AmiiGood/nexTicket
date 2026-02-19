const pool = require("../config/db");
const { notify } = require("../modules/notifications/notification.service");

const checkSLA = async () => {
  // Verificar si ahora mismo estamos en horario hábil
  const now = new Date();
  const dow = now.getDay();
  const currentHour = now.getHours() + now.getMinutes() / 60;

  const scheduleResult = await pool.query(
    "SELECT * FROM business_hours WHERE day_of_week = $1 AND is_active = TRUE",
    [dow],
  );

  // Si estamos fuera de horario hábil, no ejecutar
  if (!scheduleResult.rows.length) return;
  const { start_time, end_time } = scheduleResult.rows[0];
  const [startH] = start_time.split(":").map(Number);
  const [endH] = end_time.split(":").map(Number);
  if (currentHour < startH || currentHour >= endH) return;

  // El resto igual que antes...
  const result = await pool.query(
    `SELECT * FROM tickets
     WHERE status NOT IN ('resolved', 'closed')
     AND sla_breached = FALSE
     AND sla_resolution_due_at <= NOW() + INTERVAL '1 hour'`,
  );

  for (const ticket of result.rows) {
    const isBreached = new Date(ticket.sla_resolution_due_at) <= new Date();
    if (isBreached) {
      await pool.query("UPDATE tickets SET sla_breached = TRUE WHERE id = $1", [
        ticket.id,
      ]);
    }
    if (ticket.assigned_to) {
      await notify({
        type: "sla_warning",
        ticket,
        targetUserId: ticket.assigned_to,
      });
    }
  }
};

module.exports = { checkSLA };

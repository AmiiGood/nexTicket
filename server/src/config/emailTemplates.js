const base = (content) => `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    
    <!-- Header -->
    <div style="border-bottom:3px solid #1a1a2e;padding:24px 32px;display:flex;align-items:center;">
      <span style="font-size:18px;font-weight:700;color:#1a1a2e;letter-spacing:-0.5px;">NEX<span style="color:#4F46E5;">TICKET</span></span>
    </div>

    <!-- Body -->
    <div style="padding:32px;">
      ${content}
    </div>

    <!-- Footer -->
    <div style="border-top:1px solid #e5e7eb;padding:20px 32px;background:#f9fafb;">
      <p style="margin:0;color:#6b7280;font-size:12px;">Este mensaje fue generado automáticamente por NexTicket. Por favor no responder a este correo.</p>
    </div>

  </div>
`;

const priorityLabel = {
  low: "Baja",
  medium: "Media",
  high: "Alta",
  critical: "Crítica",
};
const statusLabel = {
  open: "Abierto",
  in_progress: "En progreso",
  waiting: "En espera",
  resolved: "Resuelto",
  closed: "Cerrado",
};
const priorityColor = {
  low: "#6B7280",
  medium: "#D97706",
  high: "#DC2626",
  critical: "#7C3AED",
};
const statusColor = {
  open: "#2563EB",
  in_progress: "#D97706",
  waiting: "#6B7280",
  resolved: "#059669",
  closed: "#374151",
};

const field = (label, value, color) => `
  <tr>
    <td style="padding:10px 16px;border-bottom:1px solid #f3f4f6;color:#6b7280;font-size:13px;width:130px;">${label}</td>
    <td style="padding:10px 16px;border-bottom:1px solid #f3f4f6;font-size:13px;font-weight:600;color:${color || "#111827"};">${value}</td>
  </tr>
`;

const ticketAssigned = (ticket, user) => ({
  subject: `Ticket asignado — ${ticket.title}`,
  html: base(`
    <p style="margin:0 0 4px;font-size:13px;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;">Asignación de ticket</p>
    <h2 style="margin:0 0 24px;font-size:22px;font-weight:700;color:#111827;">Se te ha asignado un ticket</h2>
    <p style="margin:0 0 24px;color:#374151;font-size:14px;line-height:1.6;">Hola <strong>${user.name}</strong>, tienes un nuevo ticket asignado. Por favor revísalo y atiéndelo según los tiempos de SLA establecidos.</p>
    
    <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;font-family:inherit;">
      ${field("ID", `#${ticket.id.slice(0, 8).toUpperCase()}`)}
      ${field("Título", ticket.title)}
      ${field("Prioridad", priorityLabel[ticket.priority] || ticket.priority, priorityColor[ticket.priority])}
      ${field("Estado", statusLabel[ticket.status] || ticket.status, statusColor[ticket.status])}
    </table>
  `),
});

const ticketStatusChanged = (ticket, user, oldStatus) => ({
  subject: `Actualización de ticket — ${ticket.title}`,
  html: base(`
    <p style="margin:0 0 4px;font-size:13px;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;">Actualización de estado</p>
    <h2 style="margin:0 0 24px;font-size:22px;font-weight:700;color:#111827;">Tu ticket ha sido actualizado</h2>
    <p style="margin:0 0 24px;color:#374151;font-size:14px;line-height:1.6;">Hola <strong>${user.name}</strong>, el estado de tu ticket ha cambiado.</p>

    <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;font-family:inherit;">
      ${field("ID", `#${ticket.id.slice(0, 8).toUpperCase()}`)}
      ${field("Título", ticket.title)}
      ${field("Estado anterior", statusLabel[oldStatus] || oldStatus, "#6B7280")}
      ${field("Estado actual", statusLabel[ticket.status] || ticket.status, statusColor[ticket.status])}
    </table>
  `),
});

const commentAdded = (ticket, user) => ({
  subject: `Nuevo comentario — ${ticket.title}`,
  html: base(`
    <p style="margin:0 0 4px;font-size:13px;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;">Actividad en ticket</p>
    <h2 style="margin:0 0 24px;font-size:22px;font-weight:700;color:#111827;">Nuevo comentario en tu ticket</h2>
    <p style="margin:0 0 24px;color:#374151;font-size:14px;line-height:1.6;">Hola <strong>${user.name}</strong>, un agente ha añadido un comentario a tu ticket.</p>

    <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;font-family:inherit;">
      ${field("ID", `#${ticket.id.slice(0, 8).toUpperCase()}`)}
      ${field("Título", ticket.title)}
      ${field("Estado", statusLabel[ticket.status] || ticket.status, statusColor[ticket.status])}
    </table>
  `),
});

const slaWarning = (ticket, user) => ({
  subject: `Aviso de SLA — ${ticket.title}`,
  html: base(`
    <p style="margin:0 0 4px;font-size:13px;color:#DC2626;text-transform:uppercase;letter-spacing:0.5px;">Alerta de SLA</p>
    <h2 style="margin:0 0 24px;font-size:22px;font-weight:700;color:#111827;">Ticket próximo a vencer</h2>
    <p style="margin:0 0 24px;color:#374151;font-size:14px;line-height:1.6;">Hola <strong>${user.name}</strong>, el siguiente ticket está próximo a incumplir su acuerdo de nivel de servicio.</p>

    <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:6px;overflow:hidden;font-family:inherit;">
      ${field("ID", `#${ticket.id.slice(0, 8).toUpperCase()}`)}
      ${field("Título", ticket.title)}
      ${field("Prioridad", priorityLabel[ticket.priority] || ticket.priority, priorityColor[ticket.priority])}
      ${field("Vencimiento", new Date(ticket.sla_resolution_due_at).toLocaleString("es-MX"), "#DC2626")}
    </table>

    <div style="margin-top:24px;padding:12px 16px;background:#FEF2F2;border-left:4px solid #DC2626;border-radius:0 4px 4px 0;">
      <p style="margin:0;color:#991B1B;font-size:13px;">Se requiere atención inmediata para evitar el incumplimiento del SLA.</p>
    </div>
  `),
});

module.exports = {
  ticketAssigned,
  ticketStatusChanged,
  commentAdded,
  slaWarning,
};

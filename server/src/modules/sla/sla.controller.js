const pool = require("../../config/db");

const createSLA = async (req, res) => {
  const {
    department_id,
    priority,
    response_time_hours,
    resolution_time_hours,
  } = req.body;

  if (
    !department_id ||
    !priority ||
    !response_time_hours ||
    !resolution_time_hours
  ) {
    return res.status(400).json({ message: "Todos los campos son requeridos" });
  }

  const result = await pool.query(
    `INSERT INTO sla_policies (department_id, priority, response_time_hours, resolution_time_hours)
     VALUES ($1,$2,$3,$4)
     ON CONFLICT (department_id, priority) DO UPDATE SET
       response_time_hours = EXCLUDED.response_time_hours,
       resolution_time_hours = EXCLUDED.resolution_time_hours
     RETURNING *`,
    [department_id, priority, response_time_hours, resolution_time_hours],
  );

  res.status(201).json({ sla: result.rows[0] });
};

const getSLAs = async (req, res) => {
  const { department_id } = req.query;

  let query = `SELECT s.*, d.name AS department_name FROM sla_policies s
               JOIN departments d ON s.department_id = d.id`;
  const params = [];

  if (department_id) {
    query += " WHERE s.department_id = $1";
    params.push(department_id);
  }

  query += " ORDER BY d.name, s.priority";
  const result = await pool.query(query, params);
  res.json({ slas: result.rows });
};

const updateSLA = async (req, res) => {
  const { id } = req.params;
  const { response_time_hours, resolution_time_hours } = req.body;

  const result = await pool.query(
    `UPDATE sla_policies SET
      response_time_hours = COALESCE($1, response_time_hours),
      resolution_time_hours = COALESCE($2, resolution_time_hours)
     WHERE id = $3 RETURNING *`,
    [response_time_hours, resolution_time_hours, id],
  );

  if (!result.rows.length)
    return res.status(404).json({ message: "SLA no encontrado" });
  res.json({ sla: result.rows[0] });
};

module.exports = { createSLA, getSLAs, updateSLA };

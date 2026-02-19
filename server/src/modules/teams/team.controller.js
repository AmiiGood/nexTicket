const pool = require("../../config/db");

const createTeam = async (req, res) => {
  const { name, department_id } = req.body;

  if (!department_id)
    return res.status(400).json({ message: "department_id es requerido" });

  const result = await pool.query(
    "INSERT INTO teams (name, department_id) VALUES ($1,$2) RETURNING *",
    [name, department_id],
  );
  res.status(201).json({ team: result.rows[0] });
};

const getTeams = async (req, res) => {
  const { department_id } = req.query;

  let query = `SELECT t.*, d.name AS department_name,
    COALESCE(
      json_agg(json_build_object('id', u.id, 'name', u.name, 'email', u.email))
      FILTER (WHERE u.id IS NOT NULL), '[]'
    ) AS members
    FROM teams t
    JOIN departments d ON t.department_id = d.id
    LEFT JOIN team_members tm ON t.id = tm.team_id
    LEFT JOIN users u ON tm.user_id = u.id`;

  const params = [];
  if (department_id) {
    query += " WHERE t.department_id = $1";
    params.push(department_id);
  }

  query += " GROUP BY t.id, d.name ORDER BY t.name";

  const result = await pool.query(query, params);
  res.json({ teams: result.rows });
};

const addMember = async (req, res) => {
  const { teamId } = req.params;
  const { user_id } = req.body;

  const team = await pool.query("SELECT * FROM teams WHERE id = $1", [teamId]);
  if (!team.rows.length)
    return res.status(404).json({ message: "Equipo no encontrado" });

  const user = await pool.query(
    "SELECT * FROM users WHERE id = $1 AND role = $2",
    [user_id, "agent"],
  );
  if (!user.rows.length)
    return res.status(404).json({ message: "Agente no encontrado" });

  // Verificar que el agente pertenece al mismo departamento
  if (user.rows[0].department_id !== team.rows[0].department_id) {
    return res
      .status(400)
      .json({
        message: "El agente no pertenece al departamento de este equipo",
      });
  }

  await pool.query(
    "INSERT INTO team_members (team_id, user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING",
    [teamId, user_id],
  );

  res.status(201).json({ message: "Miembro agregado" });
};

const removeMember = async (req, res) => {
  const { teamId, userId } = req.params;

  const result = await pool.query(
    "DELETE FROM team_members WHERE team_id = $1 AND user_id = $2",
    [teamId, userId],
  );

  if (!result.rowCount)
    return res
      .status(404)
      .json({ message: "Miembro no encontrado en el equipo" });

  res.json({ message: "Miembro eliminado" });
};

module.exports = { createTeam, getTeams, addMember, removeMember };

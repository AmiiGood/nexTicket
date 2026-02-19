const pool = require("../../config/db");
const bcrypt = require("bcryptjs");

const getUsers = async (req, res) => {
  const { role, department_id } = req.query;

  let query = `SELECT u.id, u.name, u.email, u.role, u.active, u.created_at,
                 d.name AS department_name, u.department_id
               FROM users u
               LEFT JOIN departments d ON u.department_id = d.id
               WHERE u.active = TRUE`;
  const params = [];
  let i = 1;

  if (role) {
    query += ` AND u.role = $${i++}`;
    params.push(role);
  }
  if (department_id) {
    query += ` AND u.department_id = $${i++}`;
    params.push(department_id);
  }

  query += " ORDER BY u.name";
  const result = await pool.query(query, params);
  res.json({ users: result.rows });
};

const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, role, department_id } = req.body;

  const result = await pool.query(
    `UPDATE users SET
      name = COALESCE($1, name),
      role = COALESCE($2, role),
      department_id = COALESCE($3, department_id),
      updated_at = NOW()
     WHERE id = $4 RETURNING id, name, email, role, department_id`,
    [name, role, department_id, id],
  );

  if (!result.rows.length)
    return res.status(404).json({ message: "Usuario no encontrado" });
  res.json({ user: result.rows[0] });
};

const deactivateUser = async (req, res) => {
  const { id } = req.params;

  const result = await pool.query(
    "UPDATE users SET active = FALSE WHERE id = $1 RETURNING id",
    [id],
  );

  if (!result.rows.length)
    return res.status(404).json({ message: "Usuario no encontrado" });
  res.json({ message: "Usuario desactivado" });
};

const createUser = async (req, res) => {
  const { name, email, password, role, department_id } = req.body;
  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [
    email,
  ]);
  if (existing.rows.length)
    return res.status(400).json({ message: "Email ya registrado" });
  if (role === "agent" && !department_id)
    return res
      .status(400)
      .json({ message: "Los agentes requieren departamento" });
  const hash = await bcrypt.hash(password, 10);
  const result = await pool.query(
    "INSERT INTO users (name, email, password_hash, role, department_id) VALUES ($1,$2,$3,$4,$5) RETURNING id, name, email, role, department_id, created_at",
    [name, email, hash, role || "client", department_id || null],
  );
  res.status(201).json({ user: result.rows[0] });
};

const getMe = async (req, res) => {
  const result = await pool.query(
    `SELECT u.id, u.name, u.email, u.role, u.department_id, u.created_at,
            d.name AS department_name
     FROM users u LEFT JOIN departments d ON u.department_id = d.id
     WHERE u.id = $1`,
    [req.user.id],
  );
  res.json({ user: result.rows[0] });
};

const updateMe = async (req, res) => {
  const { name, email } = req.body;
  const result = await pool.query(
    "UPDATE users SET name=$1, email=$2, updated_at=NOW() WHERE id=$3 RETURNING id, name, email, role, department_id",
    [name, email, req.user.id],
  );
  res.json({ user: result.rows[0] });
};

const changePassword = async (req, res) => {
  const { current_password, new_password } = req.body;

  const result = await pool.query("SELECT * FROM users WHERE id = $1", [
    req.user.id,
  ]);
  const user = result.rows[0];

  const valid = await bcrypt.compare(current_password, user.password_hash);
  if (!valid)
    return res.status(400).json({ message: "Contraseña actual incorrecta" });

  const hash = await bcrypt.hash(new_password, 10);
  await pool.query(
    "UPDATE users SET password_hash=$1, updated_at=NOW() WHERE id=$2",
    [hash, req.user.id],
  );

  res.json({ message: "Contraseña actualizada" });
};

module.exports = {
  getUsers,
  createUser,
  updateUser,
  deactivateUser,
  getMe,
  updateMe,
  changePassword,
};

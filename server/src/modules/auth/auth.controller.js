const pool = require("../../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const register = async (req, res) => {
  const { name, email, password, role, department_id } = req.body; // agrega department_id

  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [
    email,
  ]);
  if (existing.rows.length)
    return res.status(400).json({ message: "Email ya registrado" });

  // Si es agente, department_id es requerido
  if (role === "agent" && !department_id) {
    return res
      .status(400)
      .json({ message: "Los agentes requieren un department_id" });
  }

  const password_hash = await bcrypt.hash(password, 10);
  const result = await pool.query(
    "INSERT INTO users (name, email, password_hash, role, department_id) VALUES ($1,$2,$3,$4,$5) RETURNING id, name, email, role, department_id",
    [name, email, password_hash, role || "client", department_id || null],
  );

  res.status(201).json({ user: result.rows[0] });
};

const login = async (req, res) => {
  const { email, password } = req.body;

  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  const user = result.rows[0];
  if (!user) return res.status(401).json({ message: "Credenciales inválidas" });

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid)
    return res.status(401).json({ message: "Credenciales inválidas" });

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN },
  );

  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
};

module.exports = { register, login };

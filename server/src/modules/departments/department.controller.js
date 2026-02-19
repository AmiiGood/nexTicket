const pool = require("../../config/db");

const createDepartment = async (req, res) => {
  const { name, description } = req.body;

  const result = await pool.query(
    "INSERT INTO departments (name, description) VALUES ($1, $2) RETURNING *",
    [name, description],
  );

  res.status(201).json({ department: result.rows[0] });
};

const getDepartments = async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM departments WHERE active = TRUE ORDER BY name",
  );
  res.json({ departments: result.rows });
};

const updateDepartment = async (req, res) => {
  const { name, description } = req.body;
  const result = await pool.query(
    "UPDATE departments SET name=$1, description=$2 WHERE id=$3 RETURNING *",
    [name, description, req.params.id],
  );
  res.json({ department: result.rows[0] });
};

module.exports = { getDepartments, createDepartment, updateDepartment };

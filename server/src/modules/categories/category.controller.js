const pool = require("../../config/db");

const createCategory = async (req, res) => {
  const { name, description, department_id } = req.body;

  if (!department_id)
    return res.status(400).json({ message: "department_id es requerido" });

  const result = await pool.query(
    "INSERT INTO categories (name, description, department_id) VALUES ($1,$2,$3) RETURNING *",
    [name, description, department_id],
  );
  res.status(201).json({ category: result.rows[0] });
};

const getCategories = async (req, res) => {
  const { department_id } = req.query;

  let query = `SELECT c.*, d.name AS department_name FROM categories c
               JOIN departments d ON c.department_id = d.id
               WHERE c.active = TRUE`;
  const params = [];

  if (department_id) {
    query += " AND c.department_id = $1";
    params.push(department_id);
  }

  query += " ORDER BY c.name";
  const result = await pool.query(query, params);
  res.json({ categories: result.rows });
};

const createSubcategory = async (req, res) => {
  const { categoryId } = req.params;
  const { name } = req.body;

  const category = await pool.query("SELECT id FROM categories WHERE id = $1", [
    categoryId,
  ]);
  if (!category.rows.length)
    return res.status(404).json({ message: "Categoría no encontrada" });

  const result = await pool.query(
    "INSERT INTO subcategories (name, category_id) VALUES ($1,$2) RETURNING *",
    [name, categoryId],
  );
  res.status(201).json({ subcategory: result.rows[0] });
};

const getSubcategories = async (req, res) => {
  const { categoryId } = req.params;

  const result = await pool.query(
    "SELECT * FROM subcategories WHERE category_id = $1 AND active = TRUE ORDER BY name",
    [categoryId],
  );
  res.json({ subcategories: result.rows });
};

const updateCategory = async (req, res) => {
  const { name } = req.body;
  const result = await pool.query(
    "UPDATE categories SET name=$1 WHERE id=$2 RETURNING *",
    [name, req.params.id],
  );
  res.json({ category: result.rows[0] });
};

module.exports = {
  createCategory,
  getCategories,
  createSubcategory,
  getSubcategories,
  updateCategory,
};

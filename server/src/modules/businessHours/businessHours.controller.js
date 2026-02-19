const pool = require("../../config/db");

const getBusinessHours = async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM business_hours ORDER BY day_of_week",
  );
  res.json({ businessHours: result.rows });
};

const updateBusinessHour = async (req, res) => {
  const { start_time, end_time, is_active } = req.body;
  const result = await pool.query(
    "UPDATE business_hours SET start_time=$1, end_time=$2, is_active=$3 WHERE id=$4 RETURNING *",
    [start_time, end_time, is_active, req.params.id],
  );
  if (!result.rows.length)
    return res.status(404).json({ message: "No encontrado" });
  res.json({ businessHour: result.rows[0] });
};

module.exports = { getBusinessHours, updateBusinessHour };

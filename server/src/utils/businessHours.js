const pool = require("../config/db");

/**
 * Dado un momento de inicio y un número de horas hábiles,
 * devuelve la fecha/hora en que se cumplen esas horas hábiles.
 */
const addBusinessHours = async (startDate, hoursToAdd) => {
  const result = await pool.query(
    "SELECT day_of_week, start_time, end_time FROM business_hours WHERE is_active = TRUE ORDER BY day_of_week",
  );
  const schedule = result.rows;

  if (!schedule.length) {
    // Sin horario configurado — comportamiento original
    return new Date(startDate.getTime() + hoursToAdd * 3600000);
  }

  // Mapa de horarios por día { 1: { start: 9, end: 18 }, ... }
  const dayMap = {};
  schedule.forEach(({ day_of_week, start_time, end_time }) => {
    const [startH, startM] = start_time.split(":").map(Number);
    const [endH, endM] = end_time.split(":").map(Number);
    dayMap[day_of_week] = {
      start: startH + startM / 60,
      end: endH + endM / 60,
    };
  });

  let current = new Date(startDate);
  let remainingHours = hoursToAdd;
  let safetyLimit = 0;

  while (remainingHours > 0 && safetyLimit < 10000) {
    safetyLimit++;
    const dow = current.getDay();
    const hours = dayMap[dow];

    if (!hours) {
      // Día no hábil — avanzar al inicio del siguiente día
      current.setDate(current.getDate() + 1);
      current.setHours(0, 0, 0, 0);
      continue;
    }

    const currentHour = current.getHours() + current.getMinutes() / 60;

    // Si estamos antes del inicio del horario, saltar al inicio
    if (currentHour < hours.start) {
      current.setHours(Math.floor(hours.start), (hours.start % 1) * 60, 0, 0);
    }

    // Si estamos después del fin del horario, saltar al día siguiente
    if (currentHour >= hours.end) {
      current.setDate(current.getDate() + 1);
      current.setHours(0, 0, 0, 0);
      continue;
    }

    // Horas disponibles hoy desde ahora hasta el fin
    const availableToday =
      hours.end - (current.getHours() + current.getMinutes() / 60);

    if (remainingHours <= availableToday) {
      // Cabe todo hoy
      const totalMinutes =
        current.getMinutes() + Math.round(remainingHours * 60);
      current.setMinutes(totalMinutes);
      remainingHours = 0;
    } else {
      // No cabe — consumir lo de hoy y seguir mañana
      remainingHours -= availableToday;
      current.setDate(current.getDate() + 1);
      current.setHours(0, 0, 0, 0);
    }
  }

  return current;
};

module.exports = { addBusinessHours };

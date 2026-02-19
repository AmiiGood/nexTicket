require("dotenv").config();
require("express-async-errors");
const app = require("./src/app");
const { checkSLA } = require("./src/jobs/slaChecker");

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
setInterval(checkSLA, 30 * 60 * 1000);

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const authRoutes = require("./modules/auth/auth.routes");
const ticketRoutes = require("./modules/tickets/ticket.routes");
const departmentRoutes = require("./modules/departments/department.routes");
const commentRoutes = require("./modules/comments/comment.routes");
const attachmentRoutes = require("./modules/attachments/attachment.routes");
const categoryRoutes = require("./modules/categories/category.routes");
const teamRoutes = require("./modules/teams/team.routes");
const userRoutes = require("./modules/users/user.routes");
const slaRoutes = require("./modules/sla/sla.routes");
const notificationRoutes = require("./modules/notifications/notification.routes");
const businessHoursRoutes = require("./modules/businessHours/businessHours.routes");

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/tickets/:ticketId/comments", commentRoutes);
app.use("/api/tickets/:ticketId/attachments", attachmentRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/users", userRoutes);
app.use("/api/sla", slaRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/business-hours", businessHoursRoutes);

app.use("/uploads", express.static("src/uploads"));

// Error handler global
app.use((err, req, res, next) => {
  console.error(err);
  res
    .status(err.status || 500)
    .json({ message: err.message || "Internal server error" });
});

module.exports = app;

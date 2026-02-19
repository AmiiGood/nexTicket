const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendMail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: `"NexTicket" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log("Email enviado:", info.messageId);
  } catch (err) {
    console.error("Error enviando email:", err.message);
  }
};

module.exports = { sendMail };

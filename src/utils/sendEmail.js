import nodemailer from "nodemailer";

export const sendEmail = async ({ to, subject, html, text }) => {
  const transporter = nodemailer.createTransport({
    service: "gmail", // or use SMTP host
    // host: "smtp.gmail.com",
    // port: 465,
    // secure: true,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `"WingZone" <no-reply@wingzone.in>`,
    to,
    subject,
    text,
    html,
  });
};

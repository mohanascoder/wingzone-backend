// src/testEmail.js
import dotenv from "dotenv";
import { sendEmail } from "../utils/sendEmail.js";
dotenv.config();

await sendEmail({
  to: "maddalimohankrishna@gmail.com",
  subject: "Nodemailer test ✅",
  html: "<h2>Hello from backend!</h2>",
});
console.log("✅ Email sent!");

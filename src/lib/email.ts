import "server-only";

import nodemailer from "nodemailer";

export async function sendEmail(
  to: string,
  subject: string,
  text: string
) {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    throw new Error("Gmail credentials are missing.");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass,
    },
  });

  return transporter.sendMail({
    from: {
      name: "Nudge Reminders",
      address: user,
    },
    to,
    subject,
    text,
  });
}

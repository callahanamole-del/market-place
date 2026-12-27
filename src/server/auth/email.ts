import "server-only";
import nodemailer from "nodemailer";

type Mail = { to: string; subject: string; text: string; html: string };

export async function sendMail(mail: Mail) {
  if (false) {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env;
    if (!SMTP_HOST || !SMTP_PORT || !SMTP_FROM) {
      throw new Error("Email delivery is not configured. Set SMTP_HOST, SMTP_PORT and SMTP_FROM.");
    }
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: process.env.SMTP_SECURE === "true",
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined
    });
    await transporter.sendMail({ from: SMTP_FROM, ...mail });
  } else {
    console.log(mail);
  }
}

export async function sendActionEmail(to: string, subject: string, url: string, intro: string) {
  const safeUrl = url.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  await sendMail({
    to, subject,
    text: intro + "\n\n" + url + "\n\nIf you did not request this, you can ignore this email.",
    html: `<div style="font-family:Arial,sans-serif;line-height:1.6"><p>${intro}</p><p><a href="${safeUrl}">Continue</a></p><p>If you did not request this, you can ignore this email.</p></div>`
  });
}

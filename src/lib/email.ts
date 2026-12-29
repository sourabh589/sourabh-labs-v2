import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM = process.env.EMAIL_FROM || "Sourabh Labs <hello@sourabhlabs.dev>";

export function isEmailConfigured(): boolean {
  return Boolean(resend);
}

export async function sendPasswordResetEmail(params: {
  to: string;
  name: string;
  resetUrl: string;
  scope: "USER" | "ADMIN";
}): Promise<{ delivered: boolean }> {
  const subject =
    params.scope === "ADMIN"
      ? "Reset your Sourabh Labs Admin password"
      : "Reset your Sourabh Labs password";

  const text = [
    `Hi ${params.name || "there"},`,
    "",
    `We received a request to reset the password for your Sourabh Labs${
      params.scope === "ADMIN" ? " Admin" : ""
    } account.`,
    "",
    `Use this link within 15 minutes to set a new password:`,
    params.resetUrl,
    "",
    "If you did not request this, you can safely ignore this email — your password has not been changed.",
    "",
    "— Sourabh Labs",
  ].join("\n");

  if (!resend) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[DEV PASSWORD RESET LINK - ${params.scope}] ${params.to}: ${params.resetUrl}`);
    } else {
      console.warn(
        `[email] RESEND_API_KEY is not configured; cannot deliver ${params.scope} reset email to ${params.to}.`
      );
    }
    return { delivered: false };
  }

  await resend.emails.send({
    from: FROM,
    to: params.to,
    subject,
    text,
  });
  return { delivered: true };
}

export async function sendPasswordChangedAlert(params: {
  to: string;
  name: string;
  scope: "USER" | "ADMIN";
}) {
  if (!resend) return;
  await resend.emails.send({
    from: FROM,
    to: params.to,
    subject:
      params.scope === "ADMIN"
        ? "Security alert: Admin password updated"
        : "Your Sourabh Labs password was changed",
    text: `Hi ${params.name || "there"},\n\nYour password was just updated. If this wasn't you, reset your password immediately or run the emergency recovery script.\n\n— Sourabh Labs`,
  });
}

export async function sendContactNotification(msg: {
  name: string;
  email: string;
  subject: string;
  body: string;
}) {
  if (!resend || !process.env.ADMIN_NOTIFY_EMAIL) return;
  await resend.emails.send({
    from: FROM,
    to: process.env.ADMIN_NOTIFY_EMAIL,
    replyTo: msg.email,
    subject: `[Sourabh Labs] ${msg.subject}`,
    text: `From: ${msg.name} <${msg.email}>\n\n${msg.body}`,
  });
}

export async function sendAdminReply(params: {
  to: string;
  subject: string;
  replyText: string;
}) {
  if (!resend) throw new Error("RESEND_API_KEY is not configured.");
  await resend.emails.send({
    from: FROM,
    to: params.to,
    subject: `Re: ${params.subject}`,
    text: `${params.replyText}\n\n— Sourabh Samaddar, Sourabh Labs`,
  });
}

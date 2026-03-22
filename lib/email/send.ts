import { getEmailProvider } from "./index";
import type { EmailMessage } from "./types";

/**
 * Fire-and-forget email send. Catches all errors, never throws.
 */
export async function sendEmail(message: EmailMessage): Promise<void> {
  try {
    const provider = getEmailProvider();
    const result = await provider.send(message);
    if (!result.success) {
      console.error(`Email send failed (${provider.name}):`, result.error);
    }
  } catch (err) {
    console.error("Email send error:", err);
  }
}

/**
 * Send email to admin. Skips silently if ADMIN_EMAIL is not set.
 */
export async function sendAdminEmail(subject: string, html: string): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) return;

  await sendEmail({ to: adminEmail, subject, html });
}

import type { EmailProvider, EmailMessage, EmailSendResult } from "../types";

export class ResendEmailProvider implements EmailProvider {
  name = "resend";

  async send(message: EmailMessage): Promise<EmailSendResult> {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM ?? "TOP Cipuyim <noreply@topcipuyim.co.il>";

    if (!apiKey) {
      return { success: false, error: "RESEND_API_KEY not configured" };
    }

    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [message.to],
          subject: message.subject,
          html: message.html,
          ...(message.replyTo ? { reply_to: message.replyTo } : {}),
        }),
      });

      if (!res.ok) {
        const body = await res.text();
        console.error("Resend API error:", res.status, body);
        return { success: false, error: `Resend API ${res.status}` };
      }

      const data = await res.json();
      return { success: true, messageId: data.id };
    } catch (err) {
      console.error("Resend send error:", err);
      return { success: false, error: String(err) };
    }
  }
}

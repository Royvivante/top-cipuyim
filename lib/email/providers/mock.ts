import type { EmailProvider, EmailMessage, EmailSendResult } from "../types";

export class MockEmailProvider implements EmailProvider {
  name = "mock";

  async send(message: EmailMessage): Promise<EmailSendResult> {
    console.log("──── [MockEmail] ────");
    console.log(`To: ${message.to}`);
    console.log(`Subject: ${message.subject}`);
    console.log(`HTML length: ${message.html.length} chars`);
    if (message.replyTo) console.log(`Reply-To: ${message.replyTo}`);
    console.log("─────────────────────");

    return { success: true, messageId: `mock-${Date.now()}` };
  }
}

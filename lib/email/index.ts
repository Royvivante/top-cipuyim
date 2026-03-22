import type { EmailProvider } from "./types";
import { MockEmailProvider } from "./providers/mock";
import { ResendEmailProvider } from "./providers/resend";

const providers: Record<string, () => EmailProvider> = {
  mock: () => new MockEmailProvider(),
  resend: () => new ResendEmailProvider(),
};

/**
 * Returns the active email provider based on EMAIL_PROVIDER env var.
 * Defaults to "mock" for development.
 */
export function getEmailProvider(): EmailProvider {
  const providerName = process.env.EMAIL_PROVIDER ?? "mock";
  const factory = providers[providerName];

  if (!factory) {
    throw new Error(`Unknown email provider: ${providerName}`);
  }

  return factory();
}

export { type EmailProvider } from "./types";

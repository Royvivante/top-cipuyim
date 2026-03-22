import type { PaymentProvider } from "./types";
import { MockPaymentProvider } from "./providers/mock";
import { StripePaymentProvider } from "./providers/stripe";

const providers: Record<string, () => PaymentProvider> = {
  mock: () => new MockPaymentProvider(),
  stripe: () => new StripePaymentProvider(),
};

/**
 * Returns the active payment provider based on PAYMENT_PROVIDER env var.
 * Defaults to "mock" for development.
 */
export function getPaymentProvider(): PaymentProvider {
  const providerName = process.env.PAYMENT_PROVIDER ?? "mock";
  const factory = providers[providerName];

  if (!factory) {
    throw new Error(`Unknown payment provider: ${providerName}`);
  }

  return factory();
}

export { type PaymentProvider } from "./types";

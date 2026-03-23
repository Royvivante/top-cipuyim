import type {
  PaymentProvider,
  PaymentSessionRequest,
  PaymentSessionResult,
  PaymentStatus,
  WebhookEvent,
} from "../types";

interface MockSession {
  orderId: string;
  orderNumber: string;
  amount: number;
  currency: string;
  customerName: string;
  successUrl: string;
  failureUrl: string;
  cancelUrl: string;
  createdAt: number;
}

/** In-memory session store (dev only — resets on server restart) */
const sessions = new Map<string, MockSession>();

export class MockPaymentProvider implements PaymentProvider {
  name = "mock";

  async createSession(req: PaymentSessionRequest): Promise<PaymentSessionResult> {
    const sessionId = `mock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    sessions.set(sessionId, {
      orderId: req.orderId,
      orderNumber: req.orderNumber,
      amount: req.amount,
      currency: req.currency,
      customerName: req.customerName,
      successUrl: req.successUrl,
      failureUrl: req.failureUrl,
      cancelUrl: req.cancelUrl,
      createdAt: Date.now(),
    });

    const redirectUrl = `/api/payments/mock/pay?session=${encodeURIComponent(sessionId)}`;

    return { sessionId, redirectUrl };
  }

  async verifyWebhook(headers: Headers, _body: string): Promise<boolean> {
    const signature = headers.get("x-mock-signature");
    const secret = process.env.PAYMENT_WEBHOOK_SECRET ?? "dev-webhook-secret";
    return signature === secret;
  }

  async parseWebhook(_headers: Headers, body: string): Promise<WebhookEvent> {
    const data = JSON.parse(body) as {
      sessionId: string;
      status: PaymentStatus;
      providerTxId?: string;
    };

    const session = sessions.get(data.sessionId);

    return {
      eventType: `payment.${data.status}`,
      sessionId: data.sessionId,
      providerTxId: data.providerTxId ?? `mock_tx_${Date.now()}`,
      status: data.status,
      amount: session?.amount ?? 0,
      currency: session?.currency ?? "ILS",
      rawPayload: data as unknown as Record<string, unknown>,
    };
  }

  async capturePayment(_paymentIntentId: string): Promise<{ success: boolean }> {
    return { success: true };
  }

  async cancelPayment(_paymentIntentId: string): Promise<{ success: boolean }> {
    return { success: true };
  }

  async getPaymentStatus(sessionId: string): Promise<PaymentStatus> {
    return sessions.has(sessionId) ? "pending" : "failed";
  }
}

/** Get mock session data (used by the mock payment page) */
export function getMockSession(sessionId: string): MockSession | undefined {
  return sessions.get(sessionId);
}

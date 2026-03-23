export type PaymentStatus =
  | "pending"
  | "authorized"
  | "paid"
  | "failed"
  | "refunded"
  | "cancelled";

export interface PaymentLineItem {
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface PaymentSessionRequest {
  orderId: string;
  orderNumber: string;
  amount: number;
  currency: string;
  customerName: string;
  customerPhone: string;
  items: PaymentLineItem[];
  successUrl: string;
  failureUrl: string;
  cancelUrl: string;
  metadata?: Record<string, string>;
  captureMethod?: "automatic" | "manual";
}

export interface PaymentSessionResult {
  sessionId: string;
  redirectUrl: string;
  expiresAt?: string;
}

export interface WebhookEvent {
  eventType: string;
  sessionId: string;
  providerTxId?: string;
  status: PaymentStatus;
  amount: number;
  currency: string;
  rawPayload: Record<string, unknown>;
}

export interface PaymentProvider {
  name: string;
  createSession(req: PaymentSessionRequest): Promise<PaymentSessionResult>;
  verifyWebhook(headers: Headers, body: string): Promise<boolean>;
  parseWebhook(headers: Headers, body: string): Promise<WebhookEvent>;
  getPaymentStatus?(sessionId: string): Promise<PaymentStatus>;
  capturePayment?(paymentIntentId: string): Promise<{ success: boolean; error?: string }>;
  cancelPayment?(paymentIntentId: string): Promise<{ success: boolean; error?: string }>;
}

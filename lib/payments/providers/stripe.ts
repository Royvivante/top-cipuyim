import Stripe from "stripe";
import type {
  PaymentProvider,
  PaymentSessionRequest,
  PaymentSessionResult,
  PaymentStatus,
  WebhookEvent,
} from "../types";

function getStripeClient() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2026-02-25.clover",
  });
}

export class StripePaymentProvider implements PaymentProvider {
  name = "stripe";

  async createSession(req: PaymentSessionRequest): Promise<PaymentSessionResult> {
    const stripe = getStripeClient();

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      mode: "payment",
      payment_method_types: ["card"],
      currency: req.currency.toLowerCase(),
      customer_email: undefined,
      client_reference_id: req.orderId,
      metadata: {
        order_id: req.orderId,
        order_number: req.orderNumber,
        customer_name: req.customerName,
        customer_phone: req.customerPhone,
      },
      line_items: req.items.map((item) => ({
        price_data: {
          currency: req.currency.toLowerCase(),
          unit_amount: Math.round(item.unitPrice * 100), // Stripe uses cents
          product_data: {
            name: item.name,
            metadata: { sku: item.sku },
          },
        },
        quantity: item.quantity,
      })),
      success_url: req.successUrl,
      cancel_url: req.cancelUrl,
      expires_at: Math.floor(Date.now() / 1000) + 1800, // 30 minutes from now
    };

    // Manual capture mode: authorize only, don't charge yet
    if (req.captureMethod === "manual") {
      sessionParams.payment_intent_data = { capture_method: "manual" };
    }

    const session = await stripe.checkout.sessions.create(sessionParams);

    return {
      sessionId: session.id,
      redirectUrl: session.url!,
      expiresAt: session.expires_at
        ? new Date(session.expires_at * 1000).toISOString()
        : undefined,
    };
  }

  async verifyWebhook(headers: Headers, body: string): Promise<boolean> {
    const stripe = getStripeClient();
    const signature = headers.get("stripe-signature");

    if (!signature) return false;

    try {
      stripe.webhooks.constructEvent(
        body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!
      );
      return true;
    } catch {
      return false;
    }
  }

  async parseWebhook(headers: Headers, body: string): Promise<WebhookEvent> {
    const stripe = getStripeClient();
    const signature = headers.get("stripe-signature")!;

    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    const status = mapStripeEventToStatus(event.type);
    const session = event.data.object as Stripe.Checkout.Session;

    return {
      eventType: event.type,
      sessionId: session.id,
      providerTxId: session.payment_intent as string | undefined,
      status,
      amount: session.amount_total ? session.amount_total / 100 : 0,
      currency: (session.currency ?? "ils").toUpperCase(),
      rawPayload: {
        stripe_event_id: event.id,
        stripe_event_type: event.type,
        session_id: session.id,
        payment_intent: session.payment_intent,
        payment_status: session.payment_status,
        customer_email: session.customer_email,
      },
    };
  }

  async capturePayment(paymentIntentId: string): Promise<{ success: boolean; error?: string }> {
    const stripe = getStripeClient();
    try {
      await stripe.paymentIntents.capture(paymentIntentId);
      return { success: true };
    } catch (err) {
      console.error("Stripe capturePayment error:", err);
      return { success: false, error: (err as Error).message };
    }
  }

  async cancelPayment(paymentIntentId: string): Promise<{ success: boolean; error?: string }> {
    const stripe = getStripeClient();
    try {
      await stripe.paymentIntents.cancel(paymentIntentId);
      return { success: true };
    } catch (err) {
      console.error("Stripe cancelPayment error:", err);
      return { success: false, error: (err as Error).message };
    }
  }

  async getPaymentStatus(sessionId: string): Promise<PaymentStatus> {
    const stripe = getStripeClient();

    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);

      switch (session.payment_status) {
        case "paid":
          return "paid";
        case "unpaid":
          return session.status === "expired" ? "cancelled" : "pending";
        case "no_payment_required":
          return "paid";
        default:
          return "pending";
      }
    } catch {
      return "failed";
    }
  }
}

function mapStripeEventToStatus(eventType: string): PaymentStatus {
  switch (eventType) {
    case "checkout.session.completed":
      return "paid";
    case "checkout.session.expired":
      return "cancelled";
    case "payment_intent.payment_failed":
      return "failed";
    case "charge.refunded":
      return "refunded";
    default:
      return "pending";
  }
}

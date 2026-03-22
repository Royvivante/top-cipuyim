import { NextResponse } from "next/server";
import { getMockSession } from "@/lib/payments/providers/mock";

export async function GET(request: Request) {
  // Only active when PAYMENT_PROVIDER=mock
  if ((process.env.PAYMENT_PROVIDER ?? "mock") !== "mock") {
    return new NextResponse("Not Found", { status: 404 });
  }

  const url = new URL(request.url);
  const sessionId = url.searchParams.get("session");

  if (!sessionId) {
    return new NextResponse("Missing session parameter", { status: 400 });
  }

  const session = getMockSession(sessionId);
  if (!session) {
    return new NextResponse("Session not found or expired", { status: 404 });
  }

  const webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET ?? "dev-webhook-secret";
  const origin = url.origin;

  const html = `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mock Payment - ${session.orderNumber}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #0a0a0a; color: #fff;
      min-height: 100vh; display: flex; align-items: center; justify-content: center;
    }
    .card {
      background: #1a1a1a; border: 1px solid #333; border-radius: 16px;
      padding: 32px; max-width: 420px; width: 100%;
    }
    .badge {
      display: inline-block; background: #f97316; color: #000;
      font-size: 11px; font-weight: 700; padding: 4px 10px;
      border-radius: 999px; margin-bottom: 16px; letter-spacing: 0.5px;
    }
    h1 { font-size: 22px; margin-bottom: 8px; }
    .order-num { color: #f97316; font-size: 14px; margin-bottom: 24px; }
    .info { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #333; }
    .info:last-of-type { border-bottom: none; }
    .label { color: #888; font-size: 14px; }
    .value { font-weight: 600; font-size: 14px; }
    .amount { font-size: 28px; font-weight: 900; text-align: center; margin: 24px 0; color: #22c55e; }
    .buttons { display: flex; flex-direction: column; gap: 10px; margin-top: 20px; }
    button {
      padding: 14px; border-radius: 10px; font-size: 15px; font-weight: 700;
      cursor: pointer; border: none; transition: all 0.15s;
    }
    button:disabled { opacity: 0.5; cursor: not-allowed; }
    .pay { background: #22c55e; color: #000; }
    .pay:hover:not(:disabled) { background: #16a34a; }
    .fail { background: #ef4444; color: #fff; }
    .fail:hover:not(:disabled) { background: #dc2626; }
    .cancel { background: transparent; color: #888; border: 1px solid #333; }
    .cancel:hover:not(:disabled) { color: #fff; border-color: #666; }
    .status { text-align: center; margin-top: 16px; font-size: 13px; color: #888; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">MOCK PAYMENT</span>
    <h1>תשלום עבור הזמנה</h1>
    <p class="order-num">${session.orderNumber}</p>

    <div class="info">
      <span class="label">שם הלקוח</span>
      <span class="value">${escapeHtml(session.customerName)}</span>
    </div>
    <div class="info">
      <span class="label">מטבע</span>
      <span class="value">${session.currency}</span>
    </div>

    <div class="amount">${session.currency === "ILS" ? "₪" : ""}${session.amount.toLocaleString()}</div>

    <div class="buttons">
      <button class="pay" onclick="doAction('paid')" id="payBtn">שלם ₪${session.amount.toLocaleString()}</button>
      <button class="fail" onclick="doAction('failed')" id="failBtn">סמלץ כישלון</button>
      <button class="cancel" onclick="doCancel()" id="cancelBtn">ביטול</button>
    </div>
    <div class="status" id="status"></div>
  </div>

  <script>
    let processing = false;

    async function doAction(status) {
      if (processing) return;
      processing = true;
      document.querySelectorAll('button').forEach(b => b.disabled = true);
      document.getElementById('status').textContent = 'מעבד...';

      try {
        const res = await fetch('${origin}/api/payments/webhook', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-mock-signature': '${webhookSecret}',
          },
          body: JSON.stringify({
            sessionId: '${sessionId}',
            status: status,
          }),
        });

        if (res.ok) {
          if (status === 'paid') {
            window.location.href = '${session.successUrl}';
          } else {
            window.location.href = '${session.failureUrl}';
          }
        } else {
          document.getElementById('status').textContent = 'שגיאה: ' + res.status;
          processing = false;
          document.querySelectorAll('button').forEach(b => b.disabled = false);
        }
      } catch (err) {
        document.getElementById('status').textContent = 'שגיאת רשת';
        processing = false;
        document.querySelectorAll('button').forEach(b => b.disabled = false);
      }
    }

    function doCancel() {
      window.location.href = '${session.cancelUrl}';
    }
  </script>
</body>
</html>`;

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

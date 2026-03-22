// ── Status label helper ──

const STATUS_LABELS_HE: Record<string, string> = {
  new: "חדש",
  confirmed: "אושר",
  processing: "בטיפול",
  shipped: "נשלח",
  delivered: "נמסר",
  cancelled: "בוטל",
};

export function getStatusLabelHe(status: string): string {
  return STATUS_LABELS_HE[status] ?? status;
}

// ── Shared wrapper ──

function emailWrapper(title: string, body: string): string {
  return `<!DOCTYPE html>
<html dir="rtl" lang="he">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#0A0A0A;font-family:Arial,Helvetica,sans-serif;direction:rtl;">
<table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0A0A0A;padding:32px 16px;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

<!-- Header -->
<tr><td style="text-align:center;padding:24px 0 16px;">
  <span style="font-size:28px;font-weight:900;color:#D85B2E;letter-spacing:1px;">TOP CIPUYIM</span>
</td></tr>

<!-- Title -->
<tr><td style="text-align:center;padding:0 0 24px;">
  <span style="font-size:22px;font-weight:700;color:#ffffff;">${title}</span>
</td></tr>

<!-- Body card -->
<tr><td style="background-color:#121212;border-radius:12px;padding:24px;">
${body}
</td></tr>

<!-- Footer -->
<tr><td style="text-align:center;padding:24px 0 0;color:#666666;font-size:12px;">
  <p style="margin:0;">TOP CIPUYIM — ציפויי רכב מקצועיים</p>
  <p style="margin:4px 0 0;">טלפון: 050-7255522 | info@topcipuyim.co.il</p>
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}

// ── Template interfaces ──

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
  lineTotal: number;
}

interface OrderConfirmationData {
  orderNumber: string;
  customerName: string;
  items: OrderItem[];
  total: number;
}

interface NewOrderAdminData {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  items: OrderItem[];
  total: number;
}

interface OrderStatusUpdateData {
  orderNumber: string;
  customerName: string;
  newStatus: string;
}

interface AbandonedCheckoutData {
  orderNumber: string;
  customerName: string;
  total: number;
}

// ── Templates ──

export function orderConfirmationEmail(data: OrderConfirmationData): { subject: string; html: string } {
  const itemsRows = data.items
    .map(
      (item) => `
    <tr>
      <td style="padding:8px 0;color:#ffffff;font-size:14px;border-bottom:1px solid #2a2a2a;">${item.name}</td>
      <td style="padding:8px 0;color:#999999;font-size:14px;text-align:center;border-bottom:1px solid #2a2a2a;">${item.quantity}</td>
      <td style="padding:8px 0;color:#999999;font-size:14px;text-align:left;border-bottom:1px solid #2a2a2a;direction:ltr;">₪${item.price.toLocaleString()}</td>
      <td style="padding:8px 0;color:#ffffff;font-size:14px;font-weight:700;text-align:left;border-bottom:1px solid #2a2a2a;direction:ltr;">₪${item.lineTotal.toLocaleString()}</td>
    </tr>`
    )
    .join("");

  const body = `
<p style="color:#cccccc;font-size:15px;margin:0 0 16px;">שלום ${data.customerName},</p>
<p style="color:#cccccc;font-size:15px;margin:0 0 24px;">ההזמנה שלך התקבלה ואושרה בהצלחה!</p>

<table width="100%" style="background-color:#1a1a1a;border-radius:8px;padding:16px;margin:0 0 16px;">
<tr>
  <td style="color:#999999;font-size:13px;">מספר הזמנה</td>
  <td style="color:#D85B2E;font-size:18px;font-weight:900;text-align:left;direction:ltr;">${data.orderNumber}</td>
</tr>
</table>

<table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;">
<tr style="border-bottom:2px solid #333333;">
  <th style="padding:8px 0;color:#999999;font-size:12px;text-align:right;font-weight:600;">מוצר</th>
  <th style="padding:8px 0;color:#999999;font-size:12px;text-align:center;font-weight:600;">כמות</th>
  <th style="padding:8px 0;color:#999999;font-size:12px;text-align:left;font-weight:600;">מחיר</th>
  <th style="padding:8px 0;color:#999999;font-size:12px;text-align:left;font-weight:600;">סה״כ</th>
</tr>
${itemsRows}
</table>

<table width="100%" style="background-color:#1a1a1a;border-radius:8px;padding:12px 16px;">
<tr>
  <td style="color:#999999;font-size:14px;">סה״כ לתשלום</td>
  <td style="color:#ffffff;font-size:20px;font-weight:900;text-align:left;direction:ltr;">₪${data.total.toLocaleString()}</td>
</tr>
</table>

<p style="color:#666666;font-size:13px;margin:20px 0 0;text-align:center;">ניצור קשר בהקדם לתיאום משלוח. תודה שבחרתם ב-TOP!</p>`;

  return {
    subject: `אישור הזמנה #${data.orderNumber} — TOP CIPUYIM`,
    html: emailWrapper("ההזמנה אושרה!", body),
  };
}

export function newOrderAdminEmail(data: NewOrderAdminData): { subject: string; html: string } {
  const itemsList = data.items
    .map((item) => `<li style="color:#cccccc;font-size:14px;padding:4px 0;">${item.name} x${item.quantity} — ₪${item.lineTotal.toLocaleString()}</li>`)
    .join("");

  const body = `
<p style="color:#cccccc;font-size:15px;margin:0 0 16px;">הזמנה חדשה התקבלה!</p>

<table width="100%" style="background-color:#1a1a1a;border-radius:8px;padding:16px;margin:0 0 16px;">
<tr><td style="color:#999999;font-size:13px;padding:4px 0;">מספר הזמנה</td><td style="color:#D85B2E;font-weight:900;text-align:left;direction:ltr;">${data.orderNumber}</td></tr>
<tr><td style="color:#999999;font-size:13px;padding:4px 0;">לקוח</td><td style="color:#ffffff;">${data.customerName}</td></tr>
<tr><td style="color:#999999;font-size:13px;padding:4px 0;">טלפון</td><td style="color:#ffffff;direction:ltr;text-align:left;">${data.customerPhone}</td></tr>
${data.customerEmail ? `<tr><td style="color:#999999;font-size:13px;padding:4px 0;">אימייל</td><td style="color:#ffffff;direction:ltr;text-align:left;">${data.customerEmail}</td></tr>` : ""}
<tr><td style="color:#999999;font-size:13px;padding:4px 0;">סה״כ</td><td style="color:#ffffff;font-weight:900;font-size:18px;text-align:left;direction:ltr;">₪${data.total.toLocaleString()}</td></tr>
</table>

<p style="color:#999999;font-size:13px;margin:0 0 8px;">פריטים:</p>
<ul style="margin:0;padding:0 20px 0 0;list-style:disc;">${itemsList}</ul>`;

  return {
    subject: `הזמנה חדשה #${data.orderNumber} — ₪${data.total.toLocaleString()}`,
    html: emailWrapper("הזמנה חדשה!", body),
  };
}

export function abandonedCheckoutReminderEmail(data: AbandonedCheckoutData): { subject: string; html: string } {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const retryUrl = `${siteUrl}/order-pending?order=${data.orderNumber}`;

  const body = `
<p style="color:#cccccc;font-size:15px;margin:0 0 16px;">שלום ${data.customerName},</p>
<p style="color:#cccccc;font-size:15px;margin:0 0 24px;">שמנו לב שלא סיימת את ההזמנה. המוצרים עדיין ממתינים לך!</p>

<table width="100%" style="background-color:#1a1a1a;border-radius:8px;padding:16px;margin:0 0 16px;">
<tr>
  <td style="color:#999999;font-size:13px;padding:4px 0;">מספר הזמנה</td>
  <td style="color:#D85B2E;font-size:18px;font-weight:900;text-align:left;direction:ltr;">${data.orderNumber}</td>
</tr>
<tr>
  <td style="color:#999999;font-size:13px;padding:4px 0;">סה״כ</td>
  <td style="color:#ffffff;font-size:18px;font-weight:900;text-align:left;direction:ltr;">₪${data.total.toLocaleString()}</td>
</tr>
</table>

<table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;">
<tr><td align="center">
  <a href="${retryUrl}" style="display:inline-block;background-color:#D85B2E;color:#ffffff;font-weight:700;font-size:16px;padding:14px 32px;border-radius:8px;text-decoration:none;">
    להשלמת ההזמנה
  </a>
</td></tr>
</table>

<p style="color:#666666;font-size:13px;margin:16px 0 0;text-align:center;">ההזמנה תישמר עוד זמן קצר. לשאלות ניתן ליצור קשר בטלפון 050-7255522</p>`;

  return {
    subject: `ההזמנה שלך ממתינה — TOP CIPUYIM`,
    html: emailWrapper("ההזמנה שלך ממתינה", body),
  };
}

export function orderStatusUpdateEmail(data: OrderStatusUpdateData): { subject: string; html: string } {
  const statusLabel = getStatusLabelHe(data.newStatus);

  const body = `
<p style="color:#cccccc;font-size:15px;margin:0 0 16px;">שלום ${data.customerName},</p>
<p style="color:#cccccc;font-size:15px;margin:0 0 24px;">סטטוס ההזמנה שלך עודכן.</p>

<table width="100%" style="background-color:#1a1a1a;border-radius:8px;padding:16px;margin:0 0 16px;">
<tr>
  <td style="color:#999999;font-size:13px;padding:4px 0;">מספר הזמנה</td>
  <td style="color:#D85B2E;font-weight:900;text-align:left;direction:ltr;">${data.orderNumber}</td>
</tr>
<tr>
  <td style="color:#999999;font-size:13px;padding:4px 0;">סטטוס חדש</td>
  <td style="color:#ffffff;font-weight:700;font-size:16px;">${statusLabel}</td>
</tr>
</table>

<p style="color:#666666;font-size:13px;margin:16px 0 0;text-align:center;">לשאלות ניתן ליצור קשר בטלפון 050-7255522</p>`;

  return {
    subject: `עדכון הזמנה #${data.orderNumber} — ${statusLabel}`,
    html: emailWrapper("עדכון סטטוס הזמנה", body),
  };
}

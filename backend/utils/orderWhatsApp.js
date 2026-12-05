/**
 * "Order placed" WhatsApp message to the customer, sent through Meta's WhatsApp
 * Cloud API once a payment is confirmed.
 *
 * WhatsApp only lets a business start a conversation with a template Meta has
 * approved, so the wording lives in WhatsApp Manager, not here. The template
 * must have an image header and exactly three body variables, in this order:
 * {{1}} customer name, {{2}} order number, {{3}} amount. See README → WhatsApp.
 *
 * Best-effort, like the order emails: a failure is logged and never affects the
 * order. Without WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID it does nothing.
 */

const API_VERSION = 'v25.0';

// Meta downloads this itself, so it has to be a public URL (JPEG/PNG, max 5 MB).
const HEADER_IMAGE = 'https://www.paavansetu.com/images/whatsapp-order.jpg';

// Meta rejects empty variables and any containing newlines, tabs or long runs
// of spaces.
const param = (value, fallback) => ({
  type: 'text',
  text: String(value == null ? '' : value).replace(/\s+/g, ' ').trim() || fallback,
});

async function sendOrderWhatsApp(order) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId) return;

  try {
    const res = await fetch(`https://graph.facebook.com/${API_VERSION}/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        // Checkout stores a validated 10-digit Indian mobile number.
        to: `91${order.customer.phone}`,
        type: 'template',
        template: {
          name: process.env.WHATSAPP_ORDER_TEMPLATE || 'order_placed',
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG || 'en' },
          components: [
            { type: 'header', parameters: [{ type: 'image', image: { link: HEADER_IMAGE } }] },
            {
              type: 'body',
              parameters: [
                param(order.customer.name, 'there'),
                param(order.orderNumber, '-'),
                param(Number(order.total || 0).toLocaleString('en-IN'), '0'),
              ],
            },
          ],
        },
      }),
      signal: AbortSignal.timeout(15000),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const e = data.error || {};
      throw new Error(`${res.status} ${e.code || ''} ${e.error_data?.details || e.message || ''}`.trim());
    }
    // "Accepted" means Meta queued it, not that it reached the phone.
    console.log('Order WhatsApp accepted:', order.orderNumber, data.messages?.[0]?.id);
  } catch (err) {
    console.error('Order WhatsApp failed:', order.orderNumber, err.message);
  }
}

module.exports = { sendOrderWhatsApp };

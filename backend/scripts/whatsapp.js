/**
 * WhatsApp Cloud API setup helper. Reads WHATSAPP_TOKEN and
 * WHATSAPP_PHONE_NUMBER_ID from backend/.env. Run from the backend folder:
 *
 *   node scripts/whatsapp.js status              Is the number ready to send?
 *   node scripts/whatsapp.js register 123456     Register it (once) with a 6-digit PIN
 *   node scripts/whatsapp.js test 9876543210     Send a sample order message
 */
require('dotenv').config();
const { sendOrderWhatsApp } = require('../utils/orderWhatsApp');

const { WHATSAPP_TOKEN: token, WHATSAPP_PHONE_NUMBER_ID: id } = process.env;
const [command, value = ''] = process.argv.slice(2);

async function graph(path, body) {
  const res = await fetch(`https://graph.facebook.com/v25.0/${id}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (data.error) throw new Error(`${data.error.code}: ${data.error.error_data?.details || data.error.message}`);
  return data;
}

async function main() {
  if (!token || !id) throw new Error('Set WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID in backend/.env first.');

  if (command === 'status') {
    const n = await graph('?fields=display_phone_number,verified_name,code_verification_status,status');
    console.log(`Number:   ${n.display_phone_number}\nName:     ${n.verified_name}\nVerified: ${n.code_verification_status}\nStatus:   ${n.status} (must be CONNECTED to send)`);
  } else if (command === 'register') {
    if (!/^\d{6}$/.test(value)) throw new Error('Give a 6-digit PIN, e.g. node scripts/whatsapp.js register 123456');
    await graph('/register', { messaging_product: 'whatsapp', pin: value });
    console.log('Number registered. Keep the PIN safe; Meta asks for it if you re-register.');
  } else if (command === 'test') {
    if (!/^[6-9]\d{9}$/.test(value)) throw new Error('Give a 10-digit Indian mobile number, without +91.');
    await sendOrderWhatsApp({ orderNumber: 'TEST0001', total: 250, customer: { name: 'Test Customer', phone: value } });
  } else {
    console.log('Usage: node scripts/whatsapp.js status | register <6-digit PIN> | test <10-digit mobile>');
  }
}

main().catch((err) => {
  console.error('Failed:', err.message);
  process.exitCode = 1;
});

/**
 * Adds the eight-book series and sets every book to ₹200, on sale at ₹100.
 *
 *   node scripts/update_catalogue.js https://paavan-setu-16mu.onrender.com
 *
 * Works through the admin API, so it needs an admin login (asked for here, never
 * stored) and no database access. Shows what it will change and asks first.
 * Safe to run again: books that already exist by title are not added twice.
 */
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { SERIES_BOOKS, LIST_PRICE, SALE_PRICE } = require('./seriesBooks');

const base = (process.argv[2] || '').replace(/\/+$/, '');
let token = '';

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const lines = rl[Symbol.asyncIterator]();
async function ask(question, { hidden = false } = {}) {
  rl.setPrompt(question);
  rl.prompt();
  const write = rl._writeToOutput;
  if (hidden) rl._writeToOutput = () => {}; // don't echo the password
  const { value } = await lines.next();
  rl._writeToOutput = write;
  if (hidden) process.stdout.write('\n');
  return (value || '').trim();
}

async function api(method, url, body) {
  const isForm = body instanceof FormData;
  const res = await fetch(base + url, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body && !isForm && { 'Content-Type': 'application/json' }),
    },
    body: isForm ? body : body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${method} ${url}: ${res.status} ${data.message || ''}`);
  return data;
}

// Covers go into the database like any admin upload, so they show immediately
// instead of waiting for the next deploy.
async function uploadCover(coverImage) {
  const file = path.join(__dirname, '..', coverImage);
  const form = new FormData();
  form.append('image', new Blob([fs.readFileSync(file)], { type: 'image/jpeg' }), path.basename(file));
  return (await api('POST', '/api/upload', form)).url;
}

async function allBooks() {
  const books = [];
  for (let page = 1, pages = 1; page <= pages; page++) {
    const res = await api('GET', `/api/books/admin/all?limit=100&sort=_id&page=${page}`);
    books.push(...res.data);
    pages = res.pagination.pages;
  }
  return books;
}

async function main() {
  if (!/^https?:\/\//.test(base)) throw new Error('Give the API address, e.g. node scripts/update_catalogue.js https://paavan-setu-16mu.onrender.com');

  const email = await ask('Admin email: ');
  const password = await ask('Admin password (hidden): ', { hidden: true });
  token = (await api('POST', '/api/admin/login', { email, password })).token;

  const books = await allBooks();
  const titles = new Set(books.map((b) => b.title.trim()));
  const toAdd = SERIES_BOOKS.filter((b) => !titles.has(b.title));
  const toPrice = books.filter((b) => b.price !== LIST_PRICE || b.salePrice !== SALE_PRICE);

  console.log(`\nOn ${base}:`);
  toPrice.forEach((b) => console.log(`  price  ${b.title}: ₹${b.price}${b.salePrice ? ` (sale ₹${b.salePrice})` : ''} → ₹${LIST_PRICE}, selling at ₹${SALE_PRICE}`));
  toAdd.forEach((b) => console.log(`  add    ${b.title} (stock ${b.stock})`));
  if (!toPrice.length && !toAdd.length) return console.log('  Nothing to change.');
  if ((await ask('\nType yes to apply: ')).toLowerCase() !== 'yes') return console.log('Cancelled. Nothing changed.');

  const category = (await api('GET', '/api/categories')).data.find((c) => c.name === 'English Books');
  const author = books.find((b) => b.authorName === 'Shweta Kothari');

  for (const b of toPrice) await api('PUT', `/api/books/admin/${b._id}`, { price: LIST_PRICE, salePrice: SALE_PRICE });
  // Last to first: "New arrivals" shows the newest first, so book 1 leads.
  for (const b of [...toAdd].reverse()) {
    await api('POST', '/api/books/admin', {
      ...b,
      coverImage: await uploadCover(b.coverImage),
      category: category?._id,
      author: author?.author,
      authorName: 'Shweta Kothari',
    });
    console.log(`  added  ${b.title}`);
  }
  console.log(`\nDone: ${toPrice.length} prices updated, ${toAdd.length} books added.`);
}

main()
  .catch((err) => { console.error('Failed:', err.message); process.exitCode = 1; })
  .finally(() => rl.close());

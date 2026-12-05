const PROJECT = process.env.FIREBASE_PROJECT_ID || 'nextor-store';
const KEY = process.env.FIREBASE_API_KEY || '';
const SERVER_SECRET = process.env.FIRESTORE_SERVER_SECRET || 'NEXTOR_FIRESTORE_SERVER_SECRET_2026';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

const FIRESTORE_HEADERS = {
  'Content-Type': 'application/json',
  'x-server-secret': SERVER_SECRET,
};

function parseFirestoreDoc(doc) {
  if (!doc?.fields) return null;
  const obj = {};
  for (const [field, value] of Object.entries(doc.fields)) {
    obj[field] = value.stringValue ?? value.booleanValue ?? value.doubleValue ?? value.integerValue ?? value.arrayValue ?? value.mapValue ?? null;
  }
  return obj;
}

function toFirestoreFields(data) {
  const fields = {};
  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;
    if (typeof value === 'boolean') fields[key] = { booleanValue: value };
    else if (Number.isInteger(value)) fields[key] = { integerValue: value };
    else if (typeof value === 'number') fields[key] = { doubleValue: value };
    else if (Array.isArray(value)) fields[key] = { arrayValue: { values: value.map(v => ({ stringValue: String(v) })) } };
    else if (typeof value === 'object') fields[key] = { mapValue: { fields: toFirestoreFields(value) } };
    else fields[key] = { stringValue: String(value) };
  }
  return fields;
}

const fbHelper = require('./firebase-admin-helper');

async function getDocument(collectionId, docId) {
  const admin = fbHelper.getAdmin && fbHelper.getAdmin();
  if (admin) {
    try {
      const doc = await admin.firestore().collection(collectionId).doc(String(docId)).get();
      if (!doc.exists) return null;
      return doc.data();
    } catch(e) { console.warn('admin.getDocument', e.message); return null; }
  }
  if (!KEY) throw new Error('Missing FIREBASE_API_KEY');
  const url = `${BASE}/${collectionId}/${encodeURIComponent(String(docId))}?key=${KEY}`;
  const res = await fetch(url, { headers: FIRESTORE_HEADERS });
  if (!res.ok) return null;
  return parseFirestoreDoc(await res.json());
}

async function patchDocument(collectionId, docId, data, updateMask = []) {
  const admin = fbHelper.getAdmin && fbHelper.getAdmin();
  if (admin) {
    try {
      await admin.firestore().collection(collectionId).doc(String(docId)).set(data, { merge: true });
      return true;
    } catch(e) { console.warn('admin.patchDocument', e.message); return null; }
  }
  if (!KEY) throw new Error('Missing FIREBASE_API_KEY');
  const url = `${BASE}/${collectionId}/${encodeURIComponent(String(docId))}?key=${KEY}${updateMask.length ? '&' + updateMask.map(k => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join('&') : ''}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: FIRESTORE_HEADERS,
    body: JSON.stringify({ fields: toFirestoreFields(data) }),
  });
  return res.ok ? await res.json() : null;
}

async function runQuery(queryBody) {
  const admin = fbHelper.getAdmin && fbHelper.getAdmin();
  if (admin) {
    // Very small/naive translation for simple queries used by the app (limited scope)
    try {
      if (queryBody?.structuredQuery && queryBody.structuredQuery.from?.[0]?.collectionId) {
        const col = queryBody.structuredQuery.from[0].collectionId;
        let q = admin.firestore().collection(col);
        const where = queryBody.structuredQuery.where;
        if (where && where.compositeFilter && Array.isArray(where.compositeFilter.filters)) {
          for (const f of where.compositeFilter.filters) {
            if (f.fieldFilter) {
              const field = f.fieldFilter.field.fieldPath;
              const op = f.fieldFilter.op;
              const val = f.fieldFilter.value;
              if (op === 'EQUAL') q = q.where(field, '==', val.stringValue ?? val.booleanValue ?? null);
            }
          }
        }
        if (queryBody.structuredQuery.limit) q = q.limit(queryBody.structuredQuery.limit);
        const snap = await q.get();
        const results = [];
        snap.forEach(d => results.push({ document: { name: d.ref.path, fields: d.data() } }));
        return results;
      }
    } catch(e) { console.warn('admin.runQuery', e.message); }
  }
  if (!KEY) throw new Error('Missing FIREBASE_API_KEY');
  const url = `${BASE}:runQuery?key=${KEY}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: FIRESTORE_HEADERS,
    body: JSON.stringify(queryBody),
  });
  return res.ok ? await res.json() : null;
}

async function fetchProductsByIds(ids) {
  const uniqueIds = [...new Set(ids.map(id => String(id).trim()).filter(Boolean))];
  const results = await Promise.all(uniqueIds.map(id => getDocument('products', id).catch(() => null)));
  return uniqueIds.reduce((map, id, index) => {
    if (results[index]) map[id] = results[index];
    return map;
  }, {});
}

async function validateOrderItems(items) {
  if (!Array.isArray(items) || !items.length) return [];
  const ids = [...new Set(items.map(item => String(item.id).trim()).filter(Boolean))];
  if (!ids.length) return [];

  const products = await fetchProductsByIds(ids);
  const validatedItems = [];

  for (const item of items) {
    const id = String(item.id || '').trim();
    const qty = Number(item.quantity || item.qty || 1);
    const product = products[id];
    if (!product) throw new Error(`Invalid product id: ${id}`);
    if (qty < 1) throw new Error(`Invalid quantity for product id: ${id}`);

    validatedItems.push({
      id,
      name: product.name || String(item.name || ''),
      desc: product.desc || String(item.desc || item.description || ''),
      quantity: qty,
      priceUSD: Number(product.priceUSD || 0),
    });
  }

  return validatedItems;
}

module.exports = {
  FIRESTORE_HEADERS,
  getDocument,
  patchDocument,
  runQuery,
  parseFirestoreDoc,
  validateOrderItems,
};

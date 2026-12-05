// ⚠️ أداة تطوير فقط — لا تُشغَّل على بيانات الإنتاج.
// تكتب أكواد عشوائية "وهمية" داخل مستند المنتج نفسه (products/{id}.codes) وهو مستند
// مقروء للعامة بقواعد Firestore، فتشغيلها على الإنتاج قد يسرّب الأكواد ويسلّم عملاءً
// أكواداً غير صالحة. الأكواد الحقيقية تُدار حصراً عبر netlify/functions/manage-codes.js.
// للتشغيل المتعمّد على بيئة تجريبية فقط:  CONFIRM_ADD_FAKE_TRIAL_CODES=yes node scripts/dev/add-trial-codes.js
if (process.env.CONFIRM_ADD_FAKE_TRIAL_CODES !== 'yes') {
  console.error('رُفض التشغيل: هذه أداة تطوير تكتب أكواداً وهمية. عيّن CONFIRM_ADD_FAKE_TRIAL_CODES=yes للتأكيد (بيئة تجريبية فقط).');
  process.exit(1);
}
require('dotenv').config();
const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { v4: uuidv4 } = require('uuid');

// Load data.js to get products
const dataPath = path.join(__dirname, '..', '..', 'data.js');
const dataContent = fs.readFileSync(dataPath, 'utf8');

// Extract DEFAULT_PRODUCTS array from data.js
const productsMatch = dataContent.match(/const DEFAULT_PRODUCTS\s*=\s*(\[[\s\S]*?\]);/);
if (!productsMatch) {
  console.error('Could not find DEFAULT_PRODUCTS in data.js');
  process.exit(1);
}

let products;
try {
  // vm.runInNewContext يقيّم التعبير بمعزل تام عن الـ scope الحالي (process, require, fs...)
  // بعكس eval() اللي ينفّذ بنفس صلاحيات هذا الملف بالكامل
  products = vm.runInNewContext(productsMatch[1], {}, { timeout: 1000 });
} catch (e) {
  console.error('Error parsing products:', e);
  process.exit(1);
}

// Initialize Firebase Admin
const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_KEY_PATH;
if (!serviceAccountPath) {
  console.error('Please set FIREBASE_SERVICE_ACCOUNT_KEY_PATH in .env file');
  process.exit(1);
}

const serviceAccount = require(serviceAccountPath);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: process.env.FIREBASE_PROJECT_ID
});

const db = admin.firestore();

async function addTrialCodes() {
  console.log('Adding trial codes to products...');

  for (const product of products) {
    const codes = [];
    for (let i = 0; i < 5; i++) {
      codes.push(uuidv4().toUpperCase().substring(0, 12)); // Generate 12-char uppercase code
    }

    try {
      await db.collection('products').doc(product.id.toString()).update({
        codes: admin.firestore.FieldValue.arrayUnion(...codes)
      });
      console.log(`Added codes to product ${product.id}: ${product.name}`);
    } catch (error) {
      console.error(`Error adding codes to product ${product.id}:`, error);
    }
  }

  console.log('Done!');
  process.exit(0);
}

addTrialCodes().catch(console.error);
const fs = require('fs');
const https = require('https');

const express = require('express');
const crypto = require('crypto');
require('dotenv').config();

const app = express();

// Middleware to parse JSON bodies
app.use(express.json({ verify: (req, res, buf) => { req.rawBody = buf } })); // Important: We need the raw body for signature verification

// Your webhook signing secret from YaYa Wallet dashboard
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;
if (!WEBHOOK_SECRET) {
  throw new Error("WEBHOOK_SECRET environment variable is required!");
}

// Webhook endpoint
app.post('/webhooks/yaya-payments', (req, res) => {
  // 1. Extract the signature from the header
  const receivedSignature = req.headers['yaya-signature']; // Note: Node.js lowercases headers
  const receivedTimestamp = req.headers['yaya-timestamp']; // Assuming they send a timestamp header

  // 2. Immediately acknowledge receipt with a 200
  // This is CRITICAL to prevent YaYa Wallet from retrying.
  res.status(200).send('Webhook received successfully');

  // 3. Verify the webhook signature (SECURITY FIRST!)
  if (!isValidSignature(req.rawBody, receivedSignature, receivedTimestamp)) {
    console.error('Invalid signature. Potential malicious request!');
    return; // Stop processing if the signature is invalid
  }

  // 4. If signature is valid, process the successful payment
  console.log('✅ Signature valid. Processing webhook...');
  processSuccessfulPayment(req.body);
});

// Function to validate the YAYA-SIGNATURE
function isValidSignature(rawBody, receivedSignature, receivedTimestamp) {
  // 4a. Prevent replay attacks: Check if the timestamp is too old (e.g., 5 minutes)
  const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
  if (parseInt(receivedTimestamp) < fiveMinutesAgo) {
    console.error('Replay attack detected: Timestamp is too old.');
    return false;
  }

  // 4b. Prepare the signed_payload exactly as YaYa Wallet does
  // According to their docs: concatenate all the VALUES from the JSON payload IN ORDER.
  const payload = JSON.parse(rawBody.toString());
  const signedPayload = Object.values(payload).join(''); // This creates the string "1dd2854e-3a79-4548-ae36-97e4a18ebf81100ETB1673381836..."

  // 4c. Generate the expected signature
  const expectedSignature = crypto
    .createHmac('sha256', WEBHOOK_SECRET)
    .update(signedPayload)
    .digest('hex');

  // 4d. Compare the signatures in a timing-safe manner
  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature),
    Buffer.from(receivedSignature)
  );
}

// Function to handle the business logic for a successful payment
function processSuccessfulPayment(paymentData) {
  // This is where you update your database, fulfill the order, send confirmation emails, etc.
  console.log('💰 Payment Successful! Data:', {
    transactionId: paymentData.id,
    amount: paymentData.amount,
    currency: paymentData.currency,
    customer: paymentData.full_name,
    cause: paymentData.cause
  });

  // Example logic:
  // - Find order in DB based on `paymentData.cause` or `paymentData.id`
  // - Update order status to 'paid'
  // - Grant user access to a product/service
  // - Send an email confirmation
}

// Start the server
const sslOptions = {
  key: fs.readFileSync('key.pem'),
  cert: fs.readFileSync('cert.pem')
};
const PORT = process.env.PORT || 3000;

https.createServer(sslOptions, app).listen(PORT, () => {
  console.log(`HTTPS server running on port ${PORT}`);
});


// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });
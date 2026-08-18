const nodemailer = require('nodemailer');
const { google } = require('googleapis');

function clean(value, max = 500) {
  return String(value ?? '').trim().slice(0, max);
}

async function appendToSheets(lead) {
  if (!process.env.GOOGLE_SERVICE_ACCOUNT_JSON || !process.env.GOOGLE_SHEET_ID) {
    throw new Error('Google Sheets is not configured');
  }
  const credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets']
  });
  const sheets = google.sheets({ version: 'v4', auth });
  await sheets.spreadsheets.values.append({
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range: process.env.GOOGLE_SHEET_RANGE || 'Sheet1!A:E',
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [[lead.name, lead.email, lead.phone, lead.service, lead.submittedAt]] }
  });
}

async function sendEmail(lead) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: 'hello@ynotstudio.in',
    replyTo: lead.email,
    subject:  `New Consultation Request — ${lead.name}`,
    text: `Name: ${lead.name}\nEmail: ${lead.email}\nPhone: ${lead.phone || 'N/A'}\nService: ${lead.service}\nSubmitted: ${lead.submittedAt}`
  });
}

// Vercel serverless function entry point.
// Runs on-demand per request — no persistent server, no idle sleep/cold-start
// behavior like a Render/Express service has.
module.exports = async (req, res) => {
  // CORS / method guard
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  let body = req.body;
  // Vercel usually parses JSON automatically, but guard in case it arrives as a string
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};

  const name = clean(body.name, 100);
  const email = clean(body.email, 254);
  const phone = clean(body.phone, 40);
  const service = clean(body.service, 100);

  // Honeypot
  if (clean(body.website, 200)) {
    return res.status(200).json({ success: true });
  }

  if (!name || !/^\S+@\S+\.\S+$/.test(email) || !service) {
    return res.status(400).json({ success: false, error: 'Please provide valid required fields.' });
  }

  const lead = { name, email, phone, service, submittedAt: new Date().toISOString() };

  const results = await Promise.allSettled([sendEmail(lead), appendToSheets(lead)]);
  const emailOk = results[0].status === 'fulfilled';
  const sheetsOk = results[1].status === 'fulfilled';

  if (!emailOk && !sheetsOk) {
    console.error(results);
    return res.status(500).json({ success: false, error: 'Unable to submit request.' });
  }
  if (!sheetsOk) console.error('Google Sheets logging failed:', results[1].reason);
  if (!emailOk) console.error('Email delivery failed:', results[0].reason);

  return res.status(200).json({ success: true });
};

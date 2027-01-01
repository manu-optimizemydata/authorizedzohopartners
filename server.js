const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

function envValue(name) {
  return (process.env[name] || '').trim();
}

function loadEnvFiles() {
  const candidates = [
    path.join(__dirname, '.env'),
    '/etc/secrets/.env',
  ];

  dotenv.config({ path: path.join(__dirname, '.env') });

  if (!envValue('BREVO_API_KEY')) {
    for (const envPath of candidates) {
      if (fs.existsSync(envPath)) {
        dotenv.config({ path: envPath, override: true });
      }
      if (envValue('BREVO_API_KEY')) {
        return envPath;
      }
    }
  }

  const secretKeyFile = '/etc/secrets/BREVO_API_KEY';
  if (!envValue('BREVO_API_KEY') && fs.existsSync(secretKeyFile)) {
    process.env.BREVO_API_KEY = fs.readFileSync(secretKeyFile, 'utf8').trim();
    return secretKeyFile;
  }

  return envValue('BREVO_API_KEY') ? 'process.env' : null;
}

const envSource = loadEnvFiles();

const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

// Bing and Google should see one host. Cloudflare already redirects the public
// site, and this covers any request that still arrives on the bare domain.
app.set('trust proxy', true);
app.use((req, res, next) => {
  if (req.hostname.toLowerCase() === 'optimizemydata.com') {
    res.redirect(301, `https://www.optimizemydata.com${req.originalUrl}`);
    return;
  }
  next();
});

// AI visibility log: one JSON line per page view from an AI crawler or an AI
// assistant's referral. Search the Render logs for "AI_VISIT". No IP is stored.
const AI_AGENTS = [
  ['ChatGPT-User', /ChatGPT-User/i], ['OAI-SearchBot', /OAI-SearchBot/i], ['GPTBot', /GPTBot/i],
  ['PerplexityBot', /PerplexityBot/i], ['Perplexity-User', /Perplexity-User/i],
  ['ClaudeBot', /ClaudeBot/i], ['Claude-User', /Claude-User/i], ['Claude-SearchBot', /Claude-SearchBot/i],
  ['Google-Extended', /Google-Extended/i], ['Googlebot', /Googlebot/i], ['Bingbot', /bingbot/i],
  ['Applebot', /Applebot/i], ['Bytespider', /Bytespider/i], ['CCBot', /CCBot/i],
];
const AI_REFERRERS = ['chatgpt.com', 'chat.openai.com', 'perplexity.ai', 'gemini.google.com',
  'copilot.microsoft.com', 'claude.ai', 'you.com', 'phind.com', 'bard.google.com'];
app.use((req, res, next) => {
  if (req.method === 'GET' && !/\.[a-z0-9]{2,5}$/i.test(req.path) && !req.path.startsWith('/api/')) {
    const ua = req.get('user-agent') || '';
    const agent = AI_AGENTS.find(([, re]) => re.test(ua));
    let refHost = '';
    try { refHost = new URL(req.get('referer') || '').hostname.toLowerCase(); } catch (e) { /* no referrer */ }
    const aiRef = AI_REFERRERS.find((h) => refHost === h || refHost.endsWith('.' + h));
    if (agent || aiRef) {
      console.log('AI_VISIT ' + JSON.stringify({
        at: new Date().toISOString(),
        kind: agent ? 'crawler' : 'referral',
        who: agent ? agent[0] : aiRef,
        path: req.path,
        ref: refHost || undefined,
        utm: req.query.utm_source || undefined,
      }));
    }
  }
  next();
});

const BREVO_API_KEY = envValue('BREVO_API_KEY') || null;
const NOTIFY_EMAIL = envValue('BREVO_NOTIFY_EMAIL') || 'manu@optimizemydata.com';
const SENDER_EMAIL = envValue('BREVO_SENDER_EMAIL') || NOTIFY_EMAIL;
const SENDER_NAME = envValue('BREVO_SENDER_NAME') || 'Optimize My Data Website';
const LIST_ID = process.env.BREVO_LIST_ID ? Number(process.env.BREVO_LIST_ID) : null;

app.use(express.json({ limit: '32kb' }));

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    brevoConfigured: Boolean(BREVO_API_KEY),
    brevoSource: envSource || 'missing',
  });
});

app.get('/case-study', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study.html'));
});

app.get('/case-study/epc', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'epc.html'));
});

app.get('/case-study/epc/solar', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'epc', 'solar.html'));
});

app.get('/case-study/travel-tourism', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'travel-tourism.html'));
});

app.get('/case-study/travel-tourism/luxury-travel', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'travel-tourism', 'luxury-travel.html'));
});

app.get('/case-study/automobile', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'automobile.html'));
});

app.get('/case-study/automobile/car-dealer', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'automobile', 'car-dealer.html'));
});

app.get('/case-study/food-beverage', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'food-beverage.html'));
});

app.get('/case-study/food-beverage/drydrnks', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'food-beverage', 'drydrnks.html'));
});

app.get('/case-study/food-beverage/multi-outlet-restaurant', (req, res) => {
  res.redirect(301, '/case-study/food-beverage/drydrnks');
});

app.get('/case-study/financial-services', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'financial-services.html'));
});

app.get('/case-study/financial-services/payassured', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'financial-services', 'payassured.html'));
});

app.get('/case-study/event-management', (req, res) => {
  res.redirect(301, '/case-study/financial-services');
});

app.get('/case-study/event-management/multi-day-conference', (req, res) => {
  res.redirect(301, '/case-study/financial-services/payassured');
});

app.get('/case-study/ecommerce', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'ecommerce.html'));
});

app.get('/case-study/ecommerce/multi-channel-retail', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'ecommerce', 'multi-channel-retail.html'));
});

app.get('/case-study/automotive-parts', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'automotive-parts.html'));
});

app.get('/case-study/automotive-parts/parts-distributor', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'automotive-parts', 'parts-distributor.html'));
});

app.get('/case-study/real-estate', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'real-estate.html'));
});

app.get('/case-study/real-estate/property-management', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'real-estate', 'property-management.html'));
});

app.get('/case-study/logistics', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'logistics.html'));
});

app.get('/case-study/logistics/multi-location-courier', (req, res) => {
  res.sendFile(path.join(__dirname, 'case-study', 'logistics', 'multi-location-courier.html'));
});

app.get('/case-study.html', (req, res) => {
  res.redirect(301, '/case-study');
});

app.get('/consultation', (req, res) => {
  res.sendFile(path.join(__dirname, 'consultation.html'));
});

app.get('/privacy', (req, res) => {
  res.sendFile(path.join(__dirname, 'privacy.html'));
});

app.get('/zoho-erp', (req, res) => {
  res.sendFile(path.join(__dirname, 'zoho-erp.html'));
});

app.get('/zoho-crm', (req, res) => {
  res.sendFile(path.join(__dirname, 'zoho-crm.html'));
});

app.get('/zoho-books', (req, res) => {
  res.sendFile(path.join(__dirname, 'zoho-books.html'));
});

app.get('/zoho-consulting-bangalore', (req, res) => {
  res.sendFile(path.join(__dirname, 'zoho-consulting-bangalore.html'));
});

app.get('/canada', (req, res) => {
  res.sendFile(path.join(__dirname, 'canada.html'));
});

app.get('/canada.html', (req, res) => {
  res.redirect(301, '/canada');
});

app.get('/zoho-inventory', (req, res) => {
  res.sendFile(path.join(__dirname, 'zoho-inventory.html'));
});

app.get('/zoho-one', (req, res) => {
  res.sendFile(path.join(__dirname, 'zoho-one.html'));
});

['manufacturing', 'healthcare', 'retail', 'education', 'professional-services', 'nonprofit'].forEach((slug) => {
  app.get('/industries/' + slug, (req, res) => {
    res.sendFile(path.join(__dirname, 'industries', slug + '.html'));
  });
});

app.get('/website-development', (req, res) => {
  res.sendFile(path.join(__dirname, 'website-development.html'));
});

app.get('/custom-software-development', (req, res) => {
  res.sendFile(path.join(__dirname, 'custom-software-development.html'));
});

app.get('/custom-software-development.html', (req, res) => {
  res.redirect(301, '/custom-software-development');
});

app.get('/blog', (req, res) => {
  res.sendFile(path.join(__dirname, 'blog.html'));
});

app.get('/blog/zoho-books-for-textile-businesses', (req, res) => {
  res.sendFile(path.join(__dirname, 'blog', 'zoho-books-for-textile-businesses.html'));
});

app.get('/blog/tally-to-zoho-books', (req, res) => {
  res.sendFile(path.join(__dirname, 'blog', 'tally-to-zoho-books.html'));
});

app.get('/blog/outgrown-excel-or-tally', (req, res) => {
  res.sendFile(path.join(__dirname, 'blog', 'outgrown-excel-or-tally.html'));
});

app.get('/blog/leads-into-zoho-crm', (req, res) => {
  res.sendFile(path.join(__dirname, 'blog', 'leads-into-zoho-crm.html'));
});

app.get('/blog/zoho-mail-pricing', (req, res) => {
  res.sendFile(path.join(__dirname, 'blog', 'zoho-mail-pricing.html'));
});

app.get('/blog.html', (req, res) => {
  res.redirect(301, '/blog');
});

app.get('/blog/zoho-books-for-textile-businesses.html', (req, res) => {
  res.redirect(301, '/blog/zoho-books-for-textile-businesses');
});

app.get('/blog/tally-to-zoho-books.html', (req, res) => {
  res.redirect(301, '/blog/tally-to-zoho-books');
});

app.get('/blog/outgrown-excel-or-tally.html', (req, res) => {
  res.redirect(301, '/blog/outgrown-excel-or-tally');
});

app.get('/blog/leads-into-zoho-crm.html', (req, res) => {
  res.redirect(301, '/blog/leads-into-zoho-crm');
});

app.get('/blog/zoho-mail-pricing.html', (req, res) => {
  res.redirect(301, '/blog/zoho-mail-pricing');
});

app.get('/blog/feed.xml', (req, res) => {
  res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(__dirname, 'blog', 'feed.xml'));
});

['/feed', '/rss', '/blog/feed', '/blog/rss', '/feed.xml', '/rss.xml', '/blog/rss.xml', '/blogs/feed'].forEach((from) => {
  app.get(from, (req, res) => {
    res.redirect(301, '/blog/feed.xml');
  });
});

const cleanUrlRedirects = {
  '/index.html': '/',
  '/zoho-erp.html': '/zoho-erp',
  '/zoho-crm.html': '/zoho-crm',
  '/zoho-books.html': '/zoho-books',
  '/zoho-inventory.html': '/zoho-inventory',
  '/zoho-one.html': '/zoho-one',
  '/consultation.html': '/consultation',
  '/website-development.html': '/website-development',
  '/privacy.html': '/privacy',
  '/industries/manufacturing.html': '/industries/manufacturing',
  '/industries/healthcare.html': '/industries/healthcare',
  '/industries/retail.html': '/industries/retail',
  '/industries/education.html': '/industries/education',
  '/industries/professional-services.html': '/industries/professional-services',
  '/industries/nonprofit.html': '/industries/nonprofit',
};

Object.entries(cleanUrlRedirects).forEach(([from, to]) => {
  app.get(from, (req, res) => {
    res.redirect(301, to);
  });
});

app.get(['/mockups', '/mockups/'], (req, res) => {
  res.redirect(301, '/website-development/mockups');
});

app.use('/website-development/mockups', express.static(path.join(__dirname, 'mockups'), {
  index: 'index.html',
  extensions: ['html'],
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
  },
}));

// Legacy URLs from the previous WordPress-era site. Google Search Console still lists these as
// 404s (or as URLs that redirect badly), so send each to its closest live page with a permanent
// redirect. Express routing is non-strict, so '/contact' also matches '/contact/'.
const legacyRedirects = {
  '/home': '/',
  '/about-us': '/',
  '/contact': '/consultation',
  '/contact-us': '/consultation',
  '/testimonial': '/case-study',
  '/brookesmanagement': '/case-study',
  '/appdevelopment': '/custom-software-development',
  '/services/website-development': '/website-development',
  '/services/cloud-services': '/',
  '/zoho-consulting-bangalore.html': '/zoho-consulting-bangalore',
  '/projects/dynamic-e-commerce-platform': '/case-study/ecommerce',
  '/services/case-studies': '/case-study',
  '/services': '/#services',
  '/policy': '/privacy',
  '/content-marketing-essentials-for-growing-your-brand': '/blog',
  '/index.html': '/',
};

Object.entries(legacyRedirects).forEach(([from, to]) => {
  app.get(from, (req, res) => {
    res.redirect(301, to);
  });
});

// Digital marketing is not a service page on the current site, so there is no equivalent page to
// redirect to. 410 Gone tells Google to drop these faster than a 404 and avoids soft-404s.
app.get(['/digital-marketing', '/services/digital-marketing', '/project-category/digital-marketing'], (req, res) => {
  res.status(410).type('text/plain').send('This page has been removed.');
});

app.get('/payment', (req, res) => {
  res.redirect(301, '/consultation');
});

// Static assets (CSS/JS/images/fonts) have no cache-busting/versioning (same filenames get
// updated in place — see git history on styles.css/script.js), so this is deliberately a
// MODERATE cache window, not a long immutable one: real repeat-visit speedup within a browsing
// session (e.g. clicking through several case-study pages reuses the cached CSS/JS instead of
// re-fetching each time), without risking a returning visitor being stuck on a stale file for
// days after a real deploy. `must-revalidate` means once the 1-hour window lapses, the browser
// properly revalidates via the ETag/Last-Modified express.static already sends, rather than
// trusting a stale copy.
// HTML is explicitly excluded from that window: it's the layer that actually changes on every
// deploy, so it must always revalidate — otherwise a returning visitor (or anyone testing a
// fresh deploy) can be served a stale page for up to an hour with no way to tell without a hard
// refresh.
app.use(express.static(path.join(__dirname), {
  maxAge: '1h',
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache');
    } else {
      res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
      // Cloudflare is currently not storing these files (cf-cache-status: DYNAMIC),
      // so visitors far from the Render origin wait on every CSS, JS, and image.
      res.setHeader('Cloudflare-CDN-Cache-Control', 'public, max-age=3600');
    }
  }
}));

async function brevoRequest(endpoint, body) {
  const response = await fetch(`https://api.brevo.com/v3${endpoint}`, {
    method: 'POST',
    headers: {
      'api-key': BREVO_API_KEY,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });

  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }
  }

  return { ok: response.ok, status: response.status, data };
}

function normalizePhone(phone) {
  let cleaned = phone.replace(/[^\d+]/g, '');
  if (!cleaned.startsWith('+')) {
    if (cleaned.startsWith('91') && cleaned.length === 12) {
      cleaned = '+' + cleaned;
    } else if (cleaned.length === 10) {
      cleaned = '+91' + cleaned;
    } else {
      cleaned = '+' + cleaned;
    }
  }
  return cleaned;
}

function splitName(fullName) {
  const parts = fullName.trim().split(/\s+/);
  return {
    firstName: parts[0] || fullName,
    lastName: parts.slice(1).join(' '),
  };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

app.post('/api/contact', async (req, res) => {
  if (!BREVO_API_KEY) {
    return res.status(500).json({
      success: false,
      message: 'Server configuration error. API key is missing.',
    });
  }

  const { name, company, email, phone, message } = req.body || {};

  if (!name || !email || !phone) {
    return res.status(400).json({
      success: false,
      message: 'Please fill in all required fields: Name, Email, and Phone.',
    });
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a valid email address.',
    });
  }

  const { firstName, lastName } = splitName(name);
  const safeCompany = company?.trim() || '';
  const safeMessage = message?.trim() || '';
  const normalizedPhone = normalizePhone(phone.trim());

  const contactPayload = {
    email: email.trim(),
    updateEnabled: true,
    attributes: {
      FIRSTNAME: firstName,
      LASTNAME: lastName,
      SMS: normalizedPhone,
    },
  };

  if (safeCompany) {
    contactPayload.attributes.COMPANY = safeCompany;
  }

  if (LIST_ID) {
    contactPayload.listIds = [LIST_ID];
  }

  try {
    let contactResult = await brevoRequest('/contacts', contactPayload);

    if (
      !contactResult.ok &&
      contactResult.status === 400 &&
      String(contactResult.data?.message || '').toLowerCase().match(/phone|sms/)
    ) {
      delete contactPayload.attributes.SMS;
      contactResult = await brevoRequest('/contacts', contactPayload);
    }

    if (!contactResult.ok && contactResult.status !== 400) {
      console.error('Brevo contact error:', contactResult.status, contactResult.data);
    }

    const emailPayload = {
      sender: { name: SENDER_NAME, email: SENDER_EMAIL },
      to: [{ email: NOTIFY_EMAIL, name: 'Optimize My Data' }],
      replyTo: { email: email.trim(), name: name.trim() },
      subject: `New Website Enquiry from ${name.trim()}`,
      htmlContent: `
        <h2>New Contact Form Enquiry</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Company:</strong> ${escapeHtml(safeCompany || 'N/A')}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(safeMessage || 'N/A').replace(/\n/g, '<br>')}</p>
      `,
    };

    const emailResult = await brevoRequest('/smtp/email', emailPayload);

    if (!emailResult.ok) {
      console.error('Brevo email error:', emailResult.status, emailResult.data);
      if (contactResult.ok || contactResult.status === 400) {
        return res.json({
          success: true,
          message: 'Thank you! Your details have been received. Our team will contact you shortly.',
        });
      }
      return res.status(502).json({
        success: false,
        message: 'Unable to submit your enquiry right now. Please try again or email us directly.',
      });
    }

    return res.json({
      success: true,
      message: 'Thank you! Your enquiry has been submitted. We will contact you shortly.',
    });
  } catch (error) {
    console.error('Contact form error:', error);
    return res.status(500).json({
      success: false,
      message: 'Something went wrong. Please try again or contact us at manu@optimizemydata.com.',
    });
  }
});

app.post('/api/canada-enquiry', async (req, res) => {
  const body = req.body || {};
  if (String(body.website || '').trim()) {
    return res.json({
      success: true,
      message: 'Thank you. Your enquiry has been received.',
    });
  }

  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const company = String(body.company || '').trim();
  const audience = String(body.audience || '').trim();
  const message = String(body.message || '').trim();
  const needs = Array.isArray(body.needs) ? body.needs.map((item) => String(item).trim()).filter(Boolean) : [];
  const allowedAudience = {
    'expand-canada': 'Expanding to Canada from another country',
    'india-canada': 'Expanding to Canada from another country',
    'canada-based': 'Canadian business looking to scale',
  };

  if (!name || !email || !allowedAudience[audience] || !needs.length) {
    return res.status(400).json({
      success: false,
      message: 'Please fill in your name, email, which describes you, and at least one need.',
    });
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a valid email address.',
    });
  }

  if (!BREVO_API_KEY) {
    return res.status(500).json({
      success: false,
      message: 'Server configuration error. API key is missing.',
    });
  }

  try {
    const emailResult = await brevoRequest('/smtp/email', {
      sender: { name: SENDER_NAME, email: SENDER_EMAIL },
      to: [{ email: NOTIFY_EMAIL, name: 'Optimize My Data' }],
      replyTo: { email, name },
      subject: `Canada enquiry from ${name}`,
      htmlContent: `
        <h2>Canada page enquiry</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Company:</strong> ${escapeHtml(company || 'N/A')}</p>
        <p><strong>Which describes you:</strong> ${escapeHtml(allowedAudience[audience])}</p>
        <p><strong>Needs:</strong> ${escapeHtml(needs.join(', '))}</p>
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(message || 'N/A').replace(/\n/g, '<br>')}</p>
      `,
    });

    if (!emailResult.ok) {
      console.error('Canada enquiry email error:', emailResult.status, emailResult.data);
      return res.status(502).json({
        success: false,
        message: 'Unable to submit your enquiry right now. Please try again or email us directly.',
      });
    }

    return res.json({
      success: true,
      message: 'Thank you. Your enquiry has been submitted. We will contact you shortly.',
    });
  } catch (error) {
    console.error('Canada enquiry error:', error);
    return res.status(500).json({
      success: false,
      message: 'Something went wrong. Please try again or contact us at manu@optimizemydata.com.',
    });
  }
});

app.post('/api/consultation-booking', async (req, res) => {
  if (!BREVO_API_KEY) {
    return res.status(500).json({
      success: false,
      message: 'Server configuration error. API key is missing.',
    });
  }

  const {
    name,
    company,
    email,
    phone,
    requirement,
    currentTools,
    preferredDate,
    preferredTime,
  } = req.body || {};

  if (!name || !company || !email || !phone || !requirement || !preferredDate || !preferredTime) {
    return res.status(400).json({
      success: false,
      message: 'Please fill in all required fields.',
    });
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a valid email address.',
    });
  }

  const { firstName, lastName } = splitName(name);
  const normalizedPhone = normalizePhone(phone.trim());

  const contactPayload = {
    email: email.trim(),
    updateEnabled: true,
    attributes: {
      FIRSTNAME: firstName,
      LASTNAME: lastName,
      SMS: normalizedPhone,
      COMPANY: company.trim(),
    },
  };

  if (LIST_ID) {
    contactPayload.listIds = [LIST_ID];
  }

  try {
    const contactResult = await brevoRequest('/contacts', contactPayload);

    const emailPayload = {
      sender: { name: SENDER_NAME, email: SENDER_EMAIL },
      to: [{ email: NOTIFY_EMAIL, name: 'Optimize My Data' }],
      replyTo: { email: email.trim(), name: name.trim() },
      subject: `Consultation Booking - ${name.trim()}`,
      htmlContent: `
        <h2>New Consultation Booking</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Company:</strong> ${escapeHtml(company)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
        <p><strong>Business Requirement:</strong></p>
        <p>${escapeHtml(requirement).replace(/\n/g, '<br>')}</p>
        <p><strong>Current Tools:</strong> ${escapeHtml(currentTools || 'N/A')}</p>
        <p><strong>Preferred Date:</strong> ${escapeHtml(preferredDate)}</p>
        <p><strong>Preferred Time:</strong> ${escapeHtml(preferredTime)}</p>
      `,
    };

    const emailResult = await brevoRequest('/smtp/email', emailPayload);

    if (!emailResult.ok) {
      console.error('Brevo consultation email error:', emailResult.status, emailResult.data);
      return res.status(502).json({
        success: false,
        message: 'Unable to send your booking right now. Please try again or email manu@optimizemydata.com directly.',
      });
    }

    if (!contactResult.ok && contactResult.status !== 400) {
      console.error('Brevo consultation contact error:', contactResult.status, contactResult.data);
    } else if (
      !contactResult.ok &&
      contactResult.status === 400 &&
      contactResult.data?.message?.toLowerCase().includes('phone')
    ) {
      delete contactPayload.attributes.SMS;
      await brevoRequest('/contacts', contactPayload);
    }

    return res.json({
      success: true,
      message: 'Thank you! Your booking request has been received. We will confirm your Zoho Meeting slot by email.',
    });
  } catch (error) {
    console.error('Consultation booking error:', error);
    return res.status(500).json({
      success: false,
      message: 'Something went wrong. Please try again or contact us at manu@optimizemydata.com.',
    });
  }
});

const INDEXNOW_KEY = 'e50b6b12403f4c2a86284e321a1107ab';
const INDEXNOW_HOST = 'www.optimizemydata.com';

function submitIndexNow() {
  if (process.env.RENDER !== 'true') return;
  let sitemap;
  try {
    sitemap = fs.readFileSync(path.join(__dirname, 'sitemap.xml'), 'utf8');
  } catch (error) {
    console.error('IndexNow sitemap read failed:', error);
    return;
  }
  const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
  if (!urlList.length) return;
  const payload = JSON.stringify({
    host: INDEXNOW_HOST,
    key: INDEXNOW_KEY,
    keyLocation: `https://${INDEXNOW_HOST}/${INDEXNOW_KEY}.txt`,
    urlList,
  });
  const post = () => fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: payload,
  });
  post()
    .then(async (response) => {
      if (response.status !== 403 && response.status !== 422) {
        console.log(`IndexNow ${response.status} for ${urlList.length} URLs`);
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 15000));
      const retry = await post();
      console.log(`IndexNow retry ${retry.status} for ${urlList.length} URLs`);
    })
    .catch((error) => {
      console.error('IndexNow submit failed:', error);
    });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Optimize My Data site running at http://localhost:${PORT}`);
  if (BREVO_API_KEY) {
    console.log(`Brevo email integration: configured (${envSource})`);
  } else {
    console.warn('WARNING: BREVO_API_KEY is not set. Contact and consultation forms will fail.');
  }
  submitIndexNow();
});

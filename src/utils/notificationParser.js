/**
 * Production-Grade Notification Content Sanitizer & Parser
 * 
 * Handles both plain text notifications and full HTML email templates 
 * (e.g., LOGIN_SUCCEEDED, EMAIL_VERIFICATION, PASSWORD_RESET, BOOKING_CONFIRMATION, PAYMENT_RECEIPT)
 * dispatched from backend `NotificationTemplateEngine.java`.
 */

export function parseNotificationContent(rawMessage, title = '', metadata = null) {
  if (!rawMessage || typeof rawMessage !== 'string') {
    return {
      cleanMessage: '',
      actionUrl: null,
      actionLabel: null,
      extractedToken: null
    };
  }

  const raw = rawMessage.trim();
  const lowerTitle = (title || '').toLowerCase();
  const isHtml = raw.includes('<!DOCTYPE') || 
                 raw.includes('<html') || 
                 raw.includes('<head') || 
                 raw.includes('<body') || 
                 /<[a-z][\s\S]*>/i.test(raw);

  if (!isHtml) {
    return {
      cleanMessage: raw,
      actionUrl: null,
      actionLabel: null,
      extractedToken: null
    };
  }

  let cleanText = '';
  let actionUrl = null;
  let actionLabel = null;
  let extractedToken = null;

  try {
    // 1. Extract verification or action token using Regex from raw HTML
    const tokenMatch = raw.match(/token=([a-zA-Z0-9_\-\.]+)/i);
    if (tokenMatch && tokenMatch[1]) {
      extractedToken = tokenMatch[1];
    }

    const hrefMatch = raw.match(/href=['"]([^'"]+)['"]/i);
    if (hrefMatch && hrefMatch[1]) {
      actionUrl = hrefMatch[1];
    }

    // 2. Parse using DOMParser
    const parser = new DOMParser();
    const doc = parser.parseFromString(raw, 'text/html');

    // Remove all non-content elements
    doc.querySelectorAll('script, style, head, meta, title, noscript, svg, img, header, footer').forEach((el) => el.remove());

    // Look for explicit CTA buttons/links
    const actionLink = doc.querySelector('a.button, a.btn, a[style*="background"], a[href*="token="], a[href*="verify"], a[href*="reset"]');
    if (actionLink) {
      if (!actionUrl) actionUrl = actionLink.getAttribute('href');
      const labelText = (actionLink.textContent || '').replace(/<[^>]+>/g, '').trim();
      if (labelText && labelText.length < 30) {
        actionLabel = labelText;
      }
    }

    // Excluded brand taglines and template boilerplate headers
    const ignoredPhrases = [
      'journeys, simplified',
      'journeys, simplified.',
      'railconnect',
      'notification',
      'alert',
      'book smarter, travel farther',
      'this is an automated notification',
      'all rights reserved'
    ];

    // 3. Extract meaningful body paragraphs
    const paragraphs = Array.from(doc.querySelectorAll('p, h2, h3, h4'))
      .map((el) => {
        const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!txt || txt.length < 3) return '';
        if (txt.includes('©') || txt.includes('All rights reserved') || txt.includes('automated notification')) return '';
        if (txt.startsWith('http://') || txt.startsWith('https://')) return '';
        if (txt.includes('<!DOCTYPE') || txt.includes('<html') || txt.includes('<div') || txt.includes('style=')) return '';

        const lower = txt.toLowerCase();
        if (ignoredPhrases.some((phrase) => lower === phrase || lower.startsWith(phrase))) return '';
        return txt;
      })
      .filter(Boolean);

    if (paragraphs.length > 0) {
      // Find the primary informational message (skip greetings like "Hello Alex,")
      const meaningful = paragraphs.filter((p) => {
        const lp = p.toLowerCase();
        if (lp.startsWith('hello ') || lp.startsWith('dear ') || lp.startsWith('hi ')) return false;
        if (ignoredPhrases.some((phrase) => lp.includes(phrase) && p.length < 35)) return false;
        return p.length > 8;
      });

      if (meaningful.length > 0) {
        // Pick the most comprehensive message paragraph
        cleanText = meaningful.join(' ');
      } else {
        cleanText = paragraphs.join(' ');
      }
    }
  } catch {
    // Fallback
  }

  // 4. Guaranteed Human-Friendly Fallbacks for Specific Railway Templates
  if (!cleanText || cleanText.length < 10 || cleanText.includes('<') || cleanText.includes('DOCTYPE') || cleanText.includes('style=')) {
    if (lowerTitle.includes('login') || raw.toLowerCase().includes('signed in') || raw.toLowerCase().includes('login successful')) {
      cleanText = 'You have successfully signed in to your RailConnect account.';
    } else if (lowerTitle.includes('verify') || raw.toLowerCase().includes('verify-email') || raw.toLowerCase().includes('verification')) {
      cleanText = 'Thank you for registering with RailConnect. Please verify your email address to activate your account and start booking train tickets.';
      if (!actionLabel) actionLabel = 'Verify Email';
    } else if (lowerTitle.includes('password') || raw.toLowerCase().includes('reset-password')) {
      cleanText = 'Your password has been updated. If you did not make this change, please contact security support immediately.';
    } else if (lowerTitle.includes('mfa') || raw.toLowerCase().includes('two-factor')) {
      cleanText = 'Two-factor authentication (MFA) status has been updated for your account.';
    } else if (lowerTitle.includes('booking') || raw.toLowerCase().includes('confirmed')) {
      cleanText = 'Your train booking is confirmed. Check your coach, seat allocation, and live travel updates.';
      if (!actionLabel) actionLabel = 'View Booking';
    } else if (lowerTitle.includes('refund') || raw.toLowerCase().includes('cancelled')) {
      cleanText = 'Your ticket cancellation is complete. The refund has been credited to your account.';
      if (!actionLabel) actionLabel = 'View Refund';
    } else {
      // Complete strip of any remaining HTML tags & CSS
      cleanText = raw
        .replace(/<!DOCTYPE[^>]*>/gi, '')
        .replace(/<head[^>]*>[\s\S]*?<\/head>/gi, '')
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&copy;/g, '©')
        .replace(/&amp;/g, '&')
        .replace(/\s+/g, ' ')
        .trim();
      
      // Clean slogans
      cleanText = cleanText
        .replace(/Journeys, Simplified/gi, '')
        .replace(/RailConnect/gi, '')
        .replace(/\s+/g, ' ')
        .trim();

      if (!cleanText || cleanText.length < 5) {
        cleanText = title ? `Update: ${title}` : 'You have a new travel update.';
      }
    }
  }

  // Ensure default action labels for common workflows
  if (!actionLabel) {
    if (lowerTitle.includes('verify') || extractedToken) actionLabel = 'Verify Email';
    else if (lowerTitle.includes('reset')) actionLabel = 'Reset Password';
  }

  return {
    cleanMessage: cleanText,
    actionUrl,
    actionLabel,
    extractedToken
  };
}

export default parseNotificationContent;

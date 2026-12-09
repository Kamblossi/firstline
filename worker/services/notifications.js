import { MAX_MEDIA_BYTES } from './r2.js';

export const LEAD_PREFIX = 'lead:';

function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function parseSelectedBriefItems(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value !== 'string' || !value.trim()) return [];

  const text = value.trim();
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => String(item).trim()).filter(Boolean);
    }
  } catch {
    // Existing submissions store these items as a pipe-delimited string.
  }

  return text.split(/\s+\|\s+|\r?\n/).map((item) => item.trim()).filter(Boolean);
}

export function buildBriefEmailHtml(inquiry, origin) {
  const selectedItems = parseSelectedBriefItems(inquiry.selected_brief_items);
  const attachmentUrl = inquiry.attachment_url && inquiry.attachment_url.startsWith('/media/')
    ? `${origin}${inquiry.attachment_url}`
    : '';
  const itemList = selectedItems.length
    ? selectedItems.map((item) => `<li style="padding:8px 0;border-bottom:1px solid #e8edf2;">${escapeHtml(item)}</li>`).join('')
    : '<li style="padding:8px 0;">No items selected.</li>';

  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px 12px;background:#f4f7fa;color:#182637;font:15px/1.5 Arial,sans-serif;">
  <div style="max-width:680px;margin:0 auto;background:#fff;border:1px solid #dce3eb;border-radius:12px;overflow:hidden;">
    <header style="padding:22px 26px;background:#132238;color:#fff;">
      <div style="font-size:12px;letter-spacing:2px;color:#d9c39d;">FIRSTLINE INTERIORS · PROJECT BRIEF</div>
      <h1 style="margin:8px 0 2px;font-size:23px;">${escapeHtml(inquiry.ref)}</h1>
      <div style="color:#dbe3ec;font-size:13px;">Submitted ${escapeHtml(inquiry.submitted_at)}</div>
    </header>
    <main style="padding:24px 26px;">
      <h2 style="margin:0 0 12px;color:#132238;font-size:17px;">Client &amp; Site Details</h2>
      <table role="presentation" style="width:100%;border-collapse:collapse;">
        <tr><td style="padding:7px 8px 7px 0;color:#64748b;width:34%;">Client</td><td style="padding:7px 0;"><strong>${escapeHtml(inquiry.name)}</strong></td></tr>
        <tr><td style="padding:7px 8px 7px 0;color:#64748b;">Phone</td><td style="padding:7px 0;">${escapeHtml(inquiry.phone)}</td></tr>
        <tr><td style="padding:7px 8px 7px 0;color:#64748b;">Email</td><td style="padding:7px 0;">${escapeHtml(inquiry.email)}</td></tr>
        <tr><td style="padding:7px 8px 7px 0;color:#64748b;">Project location</td><td style="padding:7px 0;">${escapeHtml(inquiry.location)}</td></tr>
        <tr><td style="padding:7px 8px 7px 0;color:#64748b;">Scope</td><td style="padding:7px 0;">${escapeHtml(inquiry.scope || 'Not specified')}</td></tr>
      </table>
      <section style="margin-top:22px;">
        <h2 style="margin:0 0 10px;color:#132238;font-size:17px;">Estimator Summary</h2>
        <div style="padding:14px 16px;background:#f4f7fa;border-left:3px solid #c49b58;border-radius:4px;white-space:pre-wrap;">${escapeHtml(inquiry.estimator_summary || 'No estimator summary provided.')}</div>
      </section>
      <section style="margin-top:22px;">
        <h2 style="margin:0 0 8px;color:#132238;font-size:17px;">Selected Brief Items</h2>
        <ul style="margin:0;padding-left:22px;">${itemList}</ul>
      </section>
      <section style="margin-top:22px;">
        <h2 style="margin:0 0 8px;color:#132238;font-size:17px;">Project Notes</h2>
        <div style="white-space:pre-wrap;">${escapeHtml(inquiry.notes || 'No additional notes.')}</div>
      </section>
      ${attachmentUrl ? `<p style="margin:22px 0 0;"><a href="${escapeHtml(attachmentUrl)}" style="display:inline-block;padding:10px 15px;background:#132238;color:#fff;text-decoration:none;border-radius:6px;">Open project attachment${inquiry.attachment_name ? `: ${escapeHtml(inquiry.attachment_name)}` : ''}</a></p>` : ''}
    </main>
  </div>
</body>
</html>`;
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

export async function writeLeadToKv(kv, id, lead) {
  await kv.put(
    `${LEAD_PREFIX}${Date.now()}:${lead.ref}`,
    JSON.stringify({
      ...lead,
      id,
      status: 'New',
      submittedAt: lead.submitted_at
    })
  );
}

export async function sendBriefNotification(inquiry, origin, env) {
  if (!env.RESEND_API_KEY) {
    console.warn('Inquiry email skipped because RESEND_API_KEY is not configured.');
    return;
  }

  const payload = {
    from: env.BRIEF_FROM_EMAIL || 'Firstline Interiors <onboarding@resend.dev>',
    to: ['projects@firstlineinteriors.co.ke'],
    subject: `New Firstline Interiors Project Brief: ${inquiry.ref}`,
    html: buildBriefEmailHtml(inquiry, origin)
  };

  if (inquiry.attachment_url && inquiry.attachment_url.startsWith('/media/')) {
    const match = inquiry.attachment_url.match(
      /^\/media\/(briefs\/[0-9]+-[A-Za-z0-9][A-Za-z0-9._-]{0,119})$/
    );
    if (match && !env.MEDIA) {
      console.error('Media storage is unavailable for inquiry email attachment.');
    } else if (match) {
      try {
        const object = await env.MEDIA.get(match[1]);
        if (object) {
          if (object.size > MAX_MEDIA_BYTES) {
            console.error('Inquiry attachment exceeds the email attachment size limit.');
          } else {
            payload.attachments = [{
              filename: inquiry.attachment_name || match[1].split('/').pop(),
              content: arrayBufferToBase64(await object.arrayBuffer()),
              content_type: object.httpMetadata && object.httpMetadata.contentType
                ? object.httpMetadata.contentType
                : 'application/octet-stream'
            }];
          }
        } else {
          console.error('Inquiry attachment was not found in R2.');
        }
      } catch (error) {
        console.error('Unable to retrieve inquiry attachment for email.', error);
      }
    }
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      const details = (await response.text()).slice(0, 1000);
      console.error('Resend rejected the inquiry email.', response.status, details);
    }
  } catch (error) {
    console.error('Unable to send inquiry email through Resend.', error);
  }
}

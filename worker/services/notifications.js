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

function formatSummaryRow(label, valueHtml) {
  return (
    '<tr>' +
      '<td style="padding:10px 14px;border-bottom:1px solid #E5E0D5;width:36%;font-family:\'Segoe UI\',Roboto,Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#5E5952;vertical-align:top;">' +
        escapeHtml(label) +
      '</td>' +
      '<td style="padding:10px 14px;border-bottom:1px solid #E5E0D5;font-family:\'Segoe UI\',Roboto,Arial,sans-serif;font-size:14px;color:#1E2521;vertical-align:top;">' +
        valueHtml +
      '</td>' +
    '</tr>'
  );
}

export function buildBriefEmailHtml(inquiry, origin) {
  const selectedItems = parseSelectedBriefItems(inquiry.selected_brief_items);
  const attachmentUrl = inquiry.attachment_url && inquiry.attachment_url.startsWith('/media/')
    ? `${origin}${inquiry.attachment_url}`
    : '';
  const hasAttachment = Boolean(inquiry.attachment_name || attachmentUrl);

  const summaryRows = [
    formatSummaryRow('Client Name', `<strong>${escapeHtml(inquiry.name)}</strong>`),
    inquiry.organization ? formatSummaryRow('Organization', escapeHtml(inquiry.organization)) : '',
    formatSummaryRow('Email', `<a href="mailto:${escapeHtml(inquiry.email)}" style="color:#2B3530;text-decoration:underline;">${escapeHtml(inquiry.email)}</a>`),
    formatSummaryRow('Phone / WhatsApp', `<a href="tel:${escapeHtml(inquiry.phone)}" style="color:#2B3530;text-decoration:none;">${escapeHtml(inquiry.phone)}</a>`),
    formatSummaryRow('Project Location', escapeHtml(inquiry.location)),
    formatSummaryRow('Engagement / Scope', escapeHtml(inquiry.scope || 'Not specified')),
    inquiry.sector ? formatSummaryRow('Sector Typology', escapeHtml(inquiry.sector)) : '',
    inquiry.timeline ? formatSummaryRow('Target Timeline', escapeHtml(inquiry.timeline)) : ''
  ].filter(Boolean).join('');

  const specRows = selectedItems.length
    ? selectedItems.map((item, idx) => {
        const bg = idx % 2 === 0 ? '#FFFFFF' : '#F5F3EE';
        const num = String(idx + 1).padStart(2, '0');
        return (
          `<tr style="background:${bg};">` +
            `<td style="padding:10px 12px;border-bottom:1px solid #E5E0D5;width:42px;font-family:Consolas,'Courier New',monospace;font-size:12px;font-weight:700;color:#C29B61;vertical-align:top;">${num}</td>` +
            `<td style="padding:10px 12px;border-bottom:1px solid #E5E0D5;font-family:'Segoe UI',Roboto,Arial,sans-serif;font-size:13px;line-height:1.5;color:#1E2521;vertical-align:top;">${escapeHtml(item)}</td>` +
          '</tr>'
        );
      }).join('')
    : '<tr><td style="padding:14px;font-family:\'Segoe UI\',Roboto,Arial,sans-serif;font-size:13px;color:#5E5952;">No catalog items pre-selected &mdash; standalone drawing / BOQ consultation.</td></tr>';

  const attachmentBlock = hasAttachment
    ? (
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:22px;border:1px solid #CED1BF;background:#F5F3EE;">' +
        '<tr>' +
          '<td style="padding:16px 18px;font-family:\'Segoe UI\',Roboto,Arial,sans-serif;">' +
            '<div style="font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#2B3530;margin-bottom:6px;">Attached Document</div>' +
            `<div style="font-size:14px;font-weight:700;color:#1E2521;margin-bottom:4px;">${escapeHtml(inquiry.attachment_name || 'Project Attachment')}</div>` +
            '<div style="font-size:12px;color:#5E5952;margin-bottom:12px;">Included as an email attachment and archived in Firstline R2 storage.</div>' +
            (attachmentUrl
              ? `<a href="${escapeHtml(attachmentUrl)}" style="display:inline-block;padding:10px 16px;background:#1E2521;color:#F5F3EE;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;text-decoration:none;border:1px solid #C29B61;">Download / View Attachment &rarr;</a>`
              : '') +
          '</td>' +
        '</tr>' +
      '</table>'
    )
    : '';

  const replySubject = encodeURIComponent(`Re: Firstline Interiors Brief ${inquiry.ref}`);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Firstline Interiors Project Brief ${escapeHtml(inquiry.ref)}</title>
</head>
<body style="margin:0;padding:24px 12px;background:#EFECE4;color:#1E2521;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#FFFFFF;border:1px solid #D1CCBF;">
          <!-- Section 1: Top Header Banner -->
          <tr>
            <td style="padding:24px 28px;background:#1E2521;color:#F5F3EE;border-bottom:3px solid #C29B61;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="vertical-align:top;">
                    <div style="font-family:'Segoe UI',Roboto,Arial,sans-serif;font-size:18px;letter-spacing:3px;color:#F5F3EE;line-height:1.2;">
                      <strong style="font-weight:800;">FIRST</strong><span style="font-weight:300;">LINE</span>
                      <span style="color:#C29B61;font-weight:700;letter-spacing:3.5px;"> INTERIORS</span>
                    </div>
                    <div style="margin-top:6px;font-family:'Segoe UI',Roboto,Arial,sans-serif;font-size:10px;letter-spacing:2.4px;text-transform:uppercase;color:#CED1BF;">
                      DESIGN &middot; SUPPLY &middot; FIX
                    </div>
                  </td>
                  <td align="right" style="vertical-align:top;">
                    <div style="display:inline-block;padding:4px 9px;background:#2B3530;border:1px solid #C29B61;font-family:'Segoe UI',Roboto,Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#C29B61;">
                      NEW PROJECT BRIEF
                    </div>
                    <div style="margin-top:8px;font-family:Consolas,'Courier New',monospace;font-size:18px;font-weight:700;color:#C29B61;">
                      ${escapeHtml(inquiry.ref)}
                    </div>
                    <div style="margin-top:3px;font-family:'Segoe UI',Roboto,Arial,sans-serif;font-size:11px;color:#D1CCBF;">
                      ${escapeHtml(inquiry.submitted_at)}
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="padding:26px 28px;">
              <!-- Section 2: Client & Project Summary Table -->
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:19px;font-weight:700;color:#1E2521;margin:0 0 12px;">
                Client &amp; Project Summary
              </div>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E5E0D5;border-collapse:collapse;">
                ${summaryRows}
              </table>

              <!-- Section 3: Shortlisted Specifications & BOQ Schedule -->
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:19px;font-weight:700;color:#1E2521;margin:24px 0 12px;">
                Shortlisted Specifications &amp; BOQ Schedule (${selectedItems.length})
              </div>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E5E0D5;border-collapse:collapse;">
                ${specRows}
              </table>

              <!-- Section 4: Estimator & Logistics Summary Callout -->
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:19px;font-weight:700;color:#1E2521;margin:24px 0 10px;">
                Estimator &amp; Logistics Summary
              </div>
              <div style="background:#F5F3EE;border-left:4px solid #C29B61;padding:14px 16px;font-family:'Segoe UI',Roboto,Arial,sans-serif;font-size:13px;line-height:1.55;color:#1E2521;white-space:pre-line;">${escapeHtml(inquiry.estimator_summary || 'No estimator summary provided.')}</div>

              <!-- Section 5: Project Scope Notes -->
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:19px;font-weight:700;color:#1E2521;margin:24px 0 10px;">
                Project Scope Notes
              </div>
              <div style="padding:14px 16px;background:#FFFFFF;border:1px solid #E5E0D5;font-family:'Segoe UI',Roboto,Arial,sans-serif;font-size:13px;line-height:1.6;color:#1E2521;white-space:pre-line;">${escapeHtml(inquiry.notes || 'No additional notes provided.')}</div>

              <!-- Section 6: Attached Document & Quick Action -->
              ${attachmentBlock}

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;">
                <tr>
                  <td>
                    <a href="mailto:${escapeHtml(inquiry.email)}?subject=${replySubject}" style="display:inline-block;padding:12px 20px;background:#2B3530;color:#F5F3EE;font-family:'Segoe UI',Roboto,Arial,sans-serif;font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;text-decoration:none;border-bottom:2px solid #C29B61;">
                      Reply Directly to Client &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:18px 28px;background:#1E2521;color:#CED1BF;font-family:'Segoe UI',Roboto,Arial,sans-serif;font-size:11px;line-height:1.5;border-top:1px solid #2B3530;">
              Firstline Interiors &middot; 48 East, Athi River, Mombasa Road &middot; Nairobi, Mombasa, Kisumu &amp; East Africa &middot;
              <a href="mailto:projects@firstlineinteriors.co.ke" style="color:#C29B61;text-decoration:none;">projects@firstlineinteriors.co.ke</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildBriefEmailText(inquiry, origin) {
  const selectedItems = parseSelectedBriefItems(inquiry.selected_brief_items);
  const attachmentUrl = inquiry.attachment_url && inquiry.attachment_url.startsWith('/media/')
    ? `${origin}${inquiry.attachment_url}`
    : '';

  const lines = [
    '====================================================',
    'FIRSTLINE INTERIORS — NEW PROJECT BRIEF',
    'DESIGN · SUPPLY · FIX',
    '====================================================',
    `Reference        : ${inquiry.ref}`,
    `Submitted        : ${inquiry.submitted_at}`,
    `Client Name      : ${inquiry.name}`,
    ...(inquiry.organization ? [`Organization     : ${inquiry.organization}`] : []),
    `Email            : ${inquiry.email}`,
    `Phone / WhatsApp : ${inquiry.phone}`,
    `Project Location : ${inquiry.location}`,
    `Engagement/Scope : ${inquiry.scope || 'Not specified'}`,
    ...(inquiry.sector ? [`Sector Typology  : ${inquiry.sector}`] : []),
    ...(inquiry.timeline ? [`Target Timeline  : ${inquiry.timeline}`] : []),
    '',
    `--- SHORTLISTED SPECIFICATIONS & BOQ SCHEDULE (${selectedItems.length}) ---`,
    ...(selectedItems.length
      ? selectedItems.map((item, idx) => `${String(idx + 1).padStart(2, '0')}. ${item}`)
      : ['No catalog items pre-selected — standalone drawing / BOQ consultation.']),
    '',
    '--- ESTIMATOR & LOGISTICS SUMMARY ---',
    inquiry.estimator_summary || 'No estimator summary provided.',
    '',
    '--- PROJECT SCOPE NOTES ---',
    inquiry.notes || 'No additional notes provided.',
    '',
    '--- ATTACHED DOCUMENT ---',
    inquiry.attachment_name || attachmentUrl
      ? `File: ${inquiry.attachment_name || 'Project Attachment'}${attachmentUrl ? `\nURL : ${attachmentUrl}` : ''}\n(Included as email attachment when available & archived in Firstline R2 storage)`
      : 'None attached.',
    '====================================================',
    'Firstline Interiors · 48 East, Athi River, Mombasa Road · Nairobi, Mombasa, Kisumu & East Africa · projects@firstlineinteriors.co.ke'
  ];

  return lines.join('\n');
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
    reply_to: inquiry.email,
    subject: `New Firstline Interiors Project Brief: ${inquiry.ref}`,
    html: buildBriefEmailHtml(inquiry, origin),
    text: buildBriefEmailText(inquiry, origin)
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

/**
 * Utility for reliable printing and exporting across web and sandboxed iframe environments
 */

export interface PrintDocumentOptions {
  title: string;
  subtitle?: string;
  htmlContent: string;
}

/**
 * Generates a clean, standalone, beautifully styled HTML document ready for printing or downloading.
 */
export function buildPrintableHtml(title: string, subtitle: string, bodyContent: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - KK Café Treat Studio</title>
  <style>
    @page {
      margin: 1.5cm;
      size: auto;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #1e293b;
      background: #ffffff;
      margin: 0;
      padding: 24px;
      line-height: 1.5;
      font-size: 13px;
    }
    .header {
      border-bottom: 2px solid #ec4899;
      padding-bottom: 12px;
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .brand {
      font-size: 18px;
      font-weight: 800;
      color: #db2777;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .title {
      font-size: 22px;
      font-weight: bold;
      color: #0f172a;
      margin: 4px 0 2px 0;
    }
    .subtitle {
      font-size: 12px;
      color: #64748b;
    }
    .badge {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      background: #fdf2f8;
      color: #be185d;
      border: 1px solid #fbcfe8;
      margin-right: 6px;
    }
    .section-title {
      font-size: 14px;
      font-weight: 700;
      color: #0f172a;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 6px;
      margin-top: 18px;
      margin-bottom: 10px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .checklist {
      list-style: none;
      padding: 0;
      margin: 0;
    }
    .check-item {
      padding: 6px 0;
      border-bottom: 1px dashed #f1f5f9;
      display: flex;
      align-items: baseline;
      gap: 10px;
    }
    .checkbox-square {
      width: 14px;
      height: 14px;
      border: 1.5px solid #94a3b8;
      border-radius: 3px;
      display: inline-block;
      flex-shrink: 0;
    }
    .step-num {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: #f43f5e;
      color: white;
      font-size: 11px;
      font-weight: bold;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-right: 8px;
    }
    .step-row {
      margin-bottom: 12px;
      display: flex;
      align-items: flex-start;
    }
    .tip-box {
      background: #fffbeb;
      border-left: 3px solid #f59e0b;
      padding: 8px 12px;
      font-size: 12px;
      color: #78350f;
      margin: 12px 0;
      border-radius: 4px;
    }
    .footer {
      margin-top: 30px;
      border-top: 1px solid #e2e8f0;
      padding-top: 10px;
      font-size: 10px;
      color: #94a3b8;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>
  <div class="header">
    <div style="display: flex; align-items: center; gap: 14px;">
      <img src="/src/assets/images/kkc12.jpg" alt="KK Café" style="width: 54px; height: 54px; border-radius: 50%; border: 2px solid #ec4899; object-fit: cover;" />
      <div>
        <div class="brand">KK Café Treat Studio</div>
        <div class="title">${title}</div>
        ${subtitle ? `<div class="subtitle">${subtitle}</div>` : ''}
      </div>
    </div>
    <div style="text-align: right; font-size: 11px; color: #64748b;">
      <div>Printed: ${new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</div>
      <div>Chef K. K. 👑</div>
    </div>
  </div>

  <div class="content">
    ${bodyContent}
  </div>

  <div class="footer">
    <span>KK Café - Family Baking & Treat Planner</span>
    <span>Happy Baking! ✨</span>
  </div>
</body>
</html>`;
}

/**
 * Triggers printing using a hidden iframe.
 * If blocked by iframe sandbox, automatically falls back to downloading the standalone printable HTML.
 */
export function printHtmlContent(title: string, subtitle: string, bodyContent: string): { success: boolean; method: 'iframe' | 'window' | 'download' } {
  const fullHtml = buildPrintableHtml(title, subtitle, bodyContent);

  // Strategy 1: Hidden iframe print
  try {
    const existingFrame = document.getElementById('print-sandbox-iframe');
    if (existingFrame) {
      existingFrame.remove();
    }

    const iframe = document.createElement('iframe');
    iframe.id = 'print-sandbox-iframe';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(fullHtml);
      doc.close();

      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch (printErr) {
          console.warn('Iframe print call failed, attempting window.print', printErr);
          window.print();
        }
      }, 350);

      return { success: true, method: 'iframe' };
    }
  } catch (err) {
    console.warn('Could not print via iframe sandbox:', err);
  }

  // Strategy 2: Direct window.print()
  try {
    window.print();
    return { success: true, method: 'window' };
  } catch (err2) {
    console.warn('Direct window.print() failed:', err2);
  }

  // Strategy 3: Download standalone HTML
  downloadHtmlFile(fullHtml, `${title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_printable.html`);
  return { success: true, method: 'download' };
}

/**
 * Generates an HTML grid containing 4 cut-out bakery gift tags and treat box labels.
 */
export function buildGiftTagsBodyHtml(treat?: { title: string; category?: string; dietaryBadges?: string[] }): string {
  const treatName = treat?.title || 'Delicious Bakery Treat';
  const category = treat?.category || 'Fresh Pastry';
  const badges = treat?.dietaryBadges && treat.dietaryBadges.length > 0 ? treat.dietaryBadges : ['100% Homemade'];
  const todayStr = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

  // Render 4 identical gift tags formatted for clean 2x2 cut out
  const singleTag = `
    <div style="border: 2px dashed #ec4899; border-radius: 16px; padding: 18px 20px; background: #fffdfd; position: relative; display: flex; flex-direction: column; justify-content: space-between; min-height: 270px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
      <!-- Scissor cut indicator -->
      <div style="position: absolute; top: -10px; right: 14px; background: #ffffff; padding: 0 6px; font-size: 11px; color: #ec4899; font-weight: bold;">
        ✂️ Cut along line
      </div>

      <!-- Hole punch guide -->
      <div style="position: absolute; top: 14px; left: 14px; width: 14px; height: 14px; border-radius: 50%; border: 1.5px dashed #cbd5e1; display: flex; align-items: center; justify-content: center;" title="Punch hole here for ribbon">
        <span style="font-size: 8px; color: #94a3b8;">○</span>
      </div>

      <!-- Header branding -->
      <div style="text-align: center; margin-top: 4px; padding-bottom: 8px; border-bottom: 1px solid #fce7f3;">
        <div style="font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #db2777; font-weight: 800;">
          👑 KK Café Treat Studio
        </div>
        <div style="font-size: 16px; font-weight: 800; color: #881337; margin: 3px 0 1px 0; line-height: 1.2;">
          ${treatName}
        </div>
        <div style="font-size: 11px; color: #9d174d; font-style: italic;">
          Handcrafted with Love &amp; Butter
        </div>
      </div>

      <!-- Badges row -->
      <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; margin: 8px 0;">
        <span style="display: inline-block; padding: 2px 7px; border-radius: 999px; font-size: 10px; font-weight: 700; background: #fdf2f8; color: #be185d; border: 1px solid #fbcfe8;">
          ${category}
        </span>
        ${badges.map(b => `
          <span style="display: inline-block; padding: 2px 7px; border-radius: 999px; font-size: 10px; font-weight: 700; background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0;">
            ${b}
          </span>
        `).join('')}
      </div>

      <!-- Fun Checkboxes -->
      <div style="font-size: 11px; color: #475569; margin: 6px 0; background: #fdf4f8; padding: 8px 10px; border-radius: 10px;">
        <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
          <span style="width: 12px; height: 12px; border: 1.5px solid #db2777; border-radius: 3px; display: inline-block;"></span>
          <span>🥛 Best enjoyed with cold milk or cocoa</span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
          <span style="width: 12px; height: 12px; border: 1.5px solid #db2777; border-radius: 3px; display: inline-block;"></span>
          <span>💖 100% Homemade Smiles</span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span style="width: 12px; height: 12px; border: 1.5px solid #db2777; border-radius: 3px; display: inline-block;"></span>
          <span>✨ Freshly baked on ${todayStr}</span>
        </div>
      </div>

      <!-- To / From Lines -->
      <div style="margin-top: 6px; padding-top: 6px; border-top: 1px dashed #fbcfe8; font-size: 12px; font-weight: bold; color: #1e293b;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
          <span style="color: #64748b; font-weight: 600;">To:</span>
          <span style="border-bottom: 1.5px dotted #94a3b8; flex-grow: 1; margin-left: 8px;"></span>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: #64748b; font-weight: 600;">From:</span>
          <span style="border-bottom: 1.5px dotted #94a3b8; flex-grow: 1; margin-left: 8px; color: #db2777; font-family: cursive; padding-left: 6px;">Chef K.K. &amp; Ashley</span>
        </div>
      </div>
    </div>
  `;

  return `
    <div style="margin-bottom: 14px; text-align: center; color: #64748b; font-size: 12px;">
      Print on heavy cardstock or sticker paper, cut along the dashed borders, and tie with ribbon around treat bags or pastry boxes! 🎁
    </div>
    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px;">
      ${singleTag}
      ${singleTag}
      ${singleTag}
      ${singleTag}
    </div>
  `;
}

/**
 * Triggers a direct download of an HTML file that can be opened in any browser and printed cleanly.
 */
export function downloadHtmlFile(htmlContent: string, filename: string): void {
  try {
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 2000);
  } catch (e) {
    console.error('Failed to download printable file:', e);
  }
}


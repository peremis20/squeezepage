import type { BlogPost } from '../types';
import { allSchemasToHtml } from './schema';

export function exportAsHTML(post: BlogPost): string {
  const schemaHtml = post.schemaMarkup ? allSchemasToHtml(post.schemaMarkup) : '';
  const meta = post.seoMetadata;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${meta?.metaTitle || post.selectedTitle}</title>
  <meta name="description" content="${meta?.metaDescription || ''}">
  <meta name="keywords" content="${meta?.secondaryKeywords?.join(', ') || ''}">
  <link rel="canonical" href="${meta?.canonicalUrl || ''}">

  <!-- Open Graph Tags -->
  <meta property="og:title" content="${meta?.ogTitle || post.selectedTitle}">
  <meta property="og:description" content="${meta?.ogDescription || ''}">
  <meta property="og:type" content="${meta?.ogType || 'article'}">
  <meta property="og:url" content="${meta?.canonicalUrl || ''}">

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${meta?.ogTitle || post.selectedTitle}">
  <meta name="twitter:description" content="${meta?.ogDescription || ''}">

  <!-- Schema Markup -->
  ${schemaHtml}

  <style>
    body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.8; max-width: 800px; margin: 0 auto; padding: 2rem; color: #1a1a1a; }
    h1 { font-size: 2.2rem; margin-bottom: 1rem; }
    h2 { font-size: 1.6rem; margin-top: 2rem; border-bottom: 2px solid #e5e7eb; padding-bottom: 0.5rem; }
    h3 { font-size: 1.3rem; margin-top: 1.5rem; }
    p { margin-bottom: 1rem; }
    table { width: 100%; border-collapse: collapse; margin: 1.5rem 0; }
    th, td { padding: 0.75rem; border: 1px solid #d1d5db; text-align: left; }
    th { background: #f3f4f6; font-weight: 600; }
    .faq-section { margin-top: 2rem; }
    .faq-item { margin-bottom: 1.5rem; }
    .faq-question { font-weight: 600; font-size: 1.1rem; margin-bottom: 0.5rem; }
    a { color: #4f46e5; text-decoration: underline; }
    img { max-width: 100%; height: auto; border-radius: 8px; margin: 1rem 0; }
  </style>
</head>
<body>
  <article>
    <h1>${post.selectedTitle}</h1>
    ${post.htmlContent}

    ${post.comparisonTables.length > 0 ? post.comparisonTables.map(table => `
    <table>
      <thead><tr>${table.headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
      <tbody>${table.rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>`).join('') : ''}

    ${post.faqs.length > 0 ? `
    <section class="faq-section">
      <h2>Frequently Asked Questions</h2>
      ${post.faqs.map(faq => `
      <div class="faq-item">
        <div class="faq-question">${faq.question}</div>
        <p>${faq.answer}</p>
      </div>`).join('')}
    </section>` : ''}
  </article>
</body>
</html>`;
}

export function exportAsMarkdown(post: BlogPost): string {
  let md = `# ${post.selectedTitle}\n\n`;
  md += post.content + '\n\n';

  if (post.comparisonTables.length > 0) {
    post.comparisonTables.forEach(table => {
      md += '\n| ' + table.headers.join(' | ') + ' |\n';
      md += '| ' + table.headers.map(() => '---').join(' | ') + ' |\n';
      table.rows.forEach(row => {
        md += '| ' + row.join(' | ') + ' |\n';
      });
      md += '\n';
    });
  }

  if (post.faqs.length > 0) {
    md += '\n## Frequently Asked Questions\n\n';
    post.faqs.forEach(faq => {
      md += `### ${faq.question}\n\n${faq.answer}\n\n`;
    });
  }

  return md;
}

export function exportAsWordPressXML(post: BlogPost): string {
  const meta = post.seoMetadata;
  const pubDate = new Date(post.createdAt).toUTCString();
  const slug = meta?.canonicalUrl?.replace('/blog/', '') || post.selectedTitle.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:excerpt="http://wordpress.org/export/1.2/excerpt/"
  xmlns:content="http://purl.org/rss/1.0/modules/content/"
  xmlns:wp="http://wordpress.org/export/1.2/"
>
<channel>
  <title>Blog Import</title>
  <link>https://yourdomain.com</link>
  <item>
    <title><![CDATA[${post.selectedTitle}]]></title>
    <link>https://yourdomain.com/blog/${slug}</link>
    <pubDate>${pubDate}</pubDate>
    <content:encoded><![CDATA[${post.htmlContent}]]></content:encoded>
    <excerpt:encoded><![CDATA[${meta?.metaDescription || ''}]]></excerpt:encoded>
    <wp:post_type>post</wp:post_type>
    <wp:status>draft</wp:status>
    <wp:post_name>${slug}</wp:post_name>
    <category domain="category"><![CDATA[${post.niche}]]></category>
    ${post.selectedKeyword ? `<category domain="post_tag"><![CDATA[${post.selectedKeyword.keyword}]]></category>` : ''}
  </item>
</channel>
</rss>`;
}

export function exportAsJSON(post: BlogPost): string {
  return JSON.stringify({
    title: post.selectedTitle,
    slug: post.seoMetadata?.canonicalUrl?.replace('/blog/', '') || '',
    keyword: post.selectedKeyword?.keyword || '',
    niche: post.niche,
    content: post.content,
    htmlContent: post.htmlContent,
    faqs: post.faqs,
    comparisonTables: post.comparisonTables,
    seoMetadata: post.seoMetadata,
    schemaMarkup: post.schemaMarkup,
    internalLinks: post.internalLinks,
    externalLinks: post.externalLinks,
    imageSuggestions: post.imageSuggestions,
    readabilityScore: post.readabilityScore,
    seoScore: post.seoScore,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    status: post.status,
  }, null, 2);
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

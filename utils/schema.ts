import type { BlogPost, SchemaMarkup, FAQItem } from '../types';

export function generateSchemaMarkup(post: BlogPost): SchemaMarkup {
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.selectedTitle,
    description: post.seoMetadata?.metaDescription || '',
    author: {
      '@type': 'Organization',
      name: 'Your Blog Name',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Your Blog Name',
      logo: {
        '@type': 'ImageObject',
        url: '/logo.png',
      },
    },
    datePublished: post.createdAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': post.seoMetadata?.canonicalUrl || '',
    },
    keywords: post.seoMetadata?.secondaryKeywords?.join(', ') || post.selectedKeyword?.keyword || '',
    wordCount: post.content.split(/\s+/).length,
    articleSection: post.niche,
  };

  const faqSchema = post.faqs.length > 0
    ? generateFAQSchema(post.faqs)
    : null;

  const howToSchema = post.content.toLowerCase().includes('how to')
    ? generateHowToSchema(post)
    : null;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: '/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: '/blog',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.selectedTitle,
        item: post.seoMetadata?.canonicalUrl || '',
      },
    ],
  };

  return { articleSchema, faqSchema, howToSchema, breadcrumbSchema };
}

function generateFAQSchema(faqs: FAQItem[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

function generateHowToSchema(post: BlogPost): object {
  const steps = post.content
    .split(/^##\s+/gm)
    .filter(s => s.trim())
    .slice(1)
    .map((section, i) => {
      const lines = section.split('\n');
      const name = lines[0]?.trim() || `Step ${i + 1}`;
      const text = lines.slice(1).join(' ').trim().substring(0, 200);
      return {
        '@type': 'HowToStep',
        position: i + 1,
        name,
        text,
      };
    });

  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: post.selectedTitle,
    description: post.seoMetadata?.metaDescription || '',
    step: steps,
  };
}

export function schemaToScriptTag(schema: object): string {
  return `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>`;
}

export function allSchemasToHtml(schemas: SchemaMarkup): string {
  let html = schemaToScriptTag(schemas.articleSchema);
  if (schemas.faqSchema) html += '\n' + schemaToScriptTag(schemas.faqSchema);
  if (schemas.howToSchema) html += '\n' + schemaToScriptTag(schemas.howToSchema);
  html += '\n' + schemaToScriptTag(schemas.breadcrumbSchema);
  return html;
}

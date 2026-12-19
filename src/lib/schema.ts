// Structured data (schema.org JSON-LD) that helps search engines understand the site:
// the practice, its clinicians, its services, the FAQ and each page's place in the site.
// BaseLayout always emits the practice and the breadcrumb trail; pages add their own nodes.
import { config } from '../config';
import { canonicalUrl } from './url';

export type SchemaNode = Record<string, unknown>;

/** Absolute URL on the final public domain. */
export const absolute = (path: string) => canonicalUrl(path, config.canonicalDomain);

/** The practice's id, so every page's nodes can point to it. */
export const orgId = absolute('/#organization');
export const org = { '@id': orgId };

export const areaServed = ['Sewickley, PA', 'Wexford, PA', 'Cranberry Township, PA'];

/** A path's first segment and its name in the breadcrumb trail. Team pages have no hub page. */
const sections: Record<string, string> = {
  therapy: 'Therapy',
  'reset-suites': 'Reset Suites',
  'relationship-lab': 'The SoZo Relationship Lab®',
};

/** Home > Section > Page, from the page's path and name. */
export function breadcrumbs(path: string, name: string): SchemaNode | null {
  const parts = path.split('/').filter(Boolean);
  if (parts.length === 0) return null;
  const items: { name: string; path: string }[] = [{ name: 'Home', path: '/' }];
  const section = sections[parts[0]];
  if (section) items.push({ name: section, path: `/${parts[0]}/` });
  if (parts.length > 1 || !section) items.push({ name, path });
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}

/** A service the practice offers (a therapy specialty, a Lab, a Reset Suite). */
export function service(opts: {
  name: string;
  path: string;
  description: string;
  serviceType?: string;
  price?: string;
  priceNote?: string;
}): SchemaNode {
  return {
    '@type': 'Service',
    name: opts.name,
    serviceType: opts.serviceType ?? opts.name,
    description: opts.description,
    url: absolute(opts.path),
    provider: org,
    areaServed,
    ...(opts.price && {
      offers: {
        '@type': 'Offer',
        price: opts.price.replace(/[^0-9.]/g, ''),
        priceCurrency: 'USD',
        ...(opts.priceNote && { description: opts.priceNote }),
      },
    }),
  };
}

/** Question-and-answer pairs. */
export function faqPage(faqs: { question: string; answer: string }[]): SchemaNode {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

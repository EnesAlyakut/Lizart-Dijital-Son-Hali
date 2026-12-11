import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/yonetim', '/sepet', '/odeme', '/siparis', '/en/cart', '/en/checkout', '/en/order', '/api'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/checkout-success', '/api/', '/admin/'],
    },
    sitemap: 'https://titbeattech.com/sitemap.xml',
  }
}

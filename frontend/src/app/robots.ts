import { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: ['/hexacore/', '/admin/', '/profile/'],
        },
        sitemap: 'https://hexacoreclasses.in/sitemap.xml',
    };
}

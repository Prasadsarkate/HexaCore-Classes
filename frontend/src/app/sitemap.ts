import { MetadataRoute } from 'next';
import { getPlaylists, getArticles, getSubjects } from '@/services/api';
import { slugify } from '@/lib/utils';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://hexacoreclasses.in';

    const staticUrls = [
        { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 1.0 },
        { url: `${baseUrl}/library`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.9 },
        { url: `${baseUrl}/articles`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.8 },
        { url: `${baseUrl}/about`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.5 },
        { url: `${baseUrl}/contact`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.5 },
    ];

    try {
        const [playlistsData, articlesData, subjectsData] = await Promise.all([
            getPlaylists().catch(() => []),
            getArticles().catch(() => []),
            getSubjects().catch(() => [])
        ]);

        const playlistUrls = (playlistsData || []).map((p: any) => ({
            url: `${baseUrl}/playlist/${slugify(p.title)}-${p.id}`,
            lastModified: new Date(),
            changeFrequency: 'weekly' as const,
            priority: 0.8,
        }));

        const articleUrls = (articlesData || []).map((a: any) => ({
             url: `${baseUrl}/articles/${slugify(a.title)}-${a.id}`,
             lastModified: new Date(a.updated_at || a.created_at || new Date()),
             changeFrequency: 'weekly' as const,
             priority: 0.8,
        }));

        const subjectUrls = (subjectsData || []).filter((s: any) => s.show_as_course === true).map((s: any) => ({
             url: `${baseUrl}/courses/${slugify(s.name)}-${s.id}`,
             lastModified: new Date(),
             changeFrequency: 'weekly' as const,
             priority: 0.9,
        }));

        return [...staticUrls, ...subjectUrls, ...playlistUrls, ...articleUrls];
    } catch {
        return staticUrls;
    }
}

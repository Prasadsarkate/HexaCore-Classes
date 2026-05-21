import ArticlePageClient from "./ArticlePageClient";
import { Metadata } from 'next';
import { getArticles } from '@/services/api';
import { generateSlug } from '@/utils/slug';

export async function generateMetadata({ params }: { params: { id: string } }) {
    if (!params || !params.id) return { title: 'Article | HexaCore Classes' };
    
    const parts = params.id.split('-');
    const id = parts[parts.length - 1];
    
    try {
        const articles = await getArticles();
        const article = articles?.find((a: any) => String(a.id) === id);
        if (article) {
            return {
                title: `${article.title} | HexaCore Classes`,
                description: `Read about ${article.title} on HexaCore Classes knowledge hub.`,
                openGraph: {
                    title: `${article.title} | HexaCore Classes`,
                    images: article.thumbnail_url ? [article.thumbnail_url] : [],
                }
            };
        }
    } catch {
        // Fallback
    }
    return { title: 'Article | HexaCore Classes' };
}

export async function generateStaticParams() {
    try {
        const articles = await getArticles();
        const params = articles ? articles.map(article => ({ id: `${generateSlug(article.title)}-${article.id}` })) : [];
        return [{ id: 'id' }, ...params];
    } catch (error) {
        return [{ id: 'id' }];
    }
}

export default function ArticlePage() {
    return <ArticlePageClient />;
}

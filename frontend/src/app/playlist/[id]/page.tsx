import PlaylistPageClient from "./PlaylistPageClient";
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Course | HexaCore Classes',
  description: 'Learn and master skills with expert-led courses on HexaCore Classes.',
};

import { getPlaylists } from '@/services/api';

export async function generateStaticParams() {
  const slugify = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^\w ]+/g, '')
      .replace(/ +/g, '-');
  };

  try {
    const playlists = await getPlaylists();
    if (!playlists) return [{ id: 'id' }];

    // Return both the raw IDs for fallback/legacy links and the slugified IDs for SEO links
    const params: { id: string }[] = [];
    playlists.forEach(p => {
      params.push({ id: String(p.id) }); // Raw ID
      if (p.title) {
        params.push({ id: `${slugify(p.title)}-${p.id}` }); // Slugified ID
      }
    });

    return [{ id: 'id' }, ...params];
  } catch (error) {
    // Silent in build to keep logs clean
    return [{ id: 'id' }];
  }
}

export default function PlaylistPage() {
  return <PlaylistPageClient />;
}

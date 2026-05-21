import AdminPlaylistVideosClient from "./AdminPlaylistVideosClient";

import { getPlaylists } from '@/services/api';

export async function generateStaticParams() {
  try {
    const playlists = await getPlaylists();
    const params = playlists ? playlists.map(p => ({ id: String(p.id) })) : [];
    return [{ id: 'id' }, ...params];
  } catch (error) {
    return [{ id: 'id' }];
  }
}

export default function AdminPlaylistVideosPage() {
  return <AdminPlaylistVideosClient />;
}

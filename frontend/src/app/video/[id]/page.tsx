import VideoPlayerClient from "./VideoPlayerClient";

import { getVideos } from '@/services/api';

export async function generateStaticParams() {
  try {
    const videos = await getVideos();
    const params = videos ? videos.map(v => ({ id: String(v.id) })) : [];
    return [{ id: 'id' }, ...params];
  } catch (error) {
    return [{ id: 'id' }];
  }
}

export default function VideoPlayerPage() {
  return <VideoPlayerClient />;
}

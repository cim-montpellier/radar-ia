import { fetchWithRetry, stripMarkup } from '../lib/http.mjs';
import { makeCollectedItem } from './normalize.mjs';

const CHANNELS = [
  'UCbfYPyITQ-7l4upoX8nvctg', // Two Minute Papers
  'UCUyDOdBWhC1MCxEjC46d-zw', // AI Explained style curated ID
];

export async function collectYouTubeRss() {
  const items = [];
  for (const channelId of CHANNELS) {
    const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
    try {
      const res = await fetchWithRetry(feedUrl, { accept: 'application/atom+xml', timeoutMs: 8000 });
      const xml = await res.text();
      for (const entry of xml.split(/<entry>/i).slice(1, 4)) {
        const videoId = stripMarkup(entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/i)?.[1] ?? '');
        const title = stripMarkup(entry.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '');
        const published = stripMarkup(entry.match(/<published>([\s\S]*?)<\/published>/i)?.[1] ?? '');
        if (!videoId || !title) continue;
        items.push(
          makeCollectedItem({
            title,
            creator: 'YouTube',
            url: `https://www.youtube.com/watch?v=${videoId}`,
            urlType: 'live-demo',
            sourcePlatform: 'YouTube',
            imageUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
            category: 'cinema-audio',
            tags: ['free'],
            metric: 'Vidéo démo',
            score: 80,
            publishedAt: published || new Date().toISOString(),
            summary: title,
          })
        );
      }
    } catch {
      // Skip failing channel feed cleanly
    }
  }
  return items;
}

import axios from 'axios';
import { Artwork } from './types';

const client = axios.create({ baseURL: 'https://api.artic.edu/api/v1' });

const IMAGE_BASE = 'https://www.artic.edu/iiif/2';
export const imageUrl = (image_id?: string | null, w = 400) =>
  image_id ? `${IMAGE_BASE}/${image_id}/full/${w},/0/default.jpg` : '';

export type SearchResponse = {
  data: Artwork[];
  pagination: { total: number; limit: number; current_page: number; total_pages: number };
};

export async function searchArtworks({
  q,
  page = 1,
  limit = 24,
  fields = ['id', 'title', 'artist_title', 'date_display', 'image_id', 'classification_title'],
}: {
  q: string;
  page?: number;
  limit?: number;
  fields?: string[];
}): Promise<SearchResponse> {
  const cacheKey = `aic::search::${q}::${page}::${limit}`;
  const cached = sessionStorage.getItem(cacheKey);
  if (cached) return JSON.parse(cached);

  const { data } = await client.get(`/artworks/search`, {
    params: {
      q: q || 'painting',
      fields: fields.join(','),
      page,
      limit,
    },
  });
  sessionStorage.setItem(cacheKey, JSON.stringify(data));
  return data as SearchResponse;
}

export async function getArtwork(id: string | number): Promise<Artwork> {
  const cacheKey = `aic::artwork::${id}`;
  const cached = sessionStorage.getItem(cacheKey);
  if (cached) return JSON.parse(cached);

  const { data } = await client.get(`/artworks/${id}`, {
    params: { fields: ['id', 'title', 'artist_title', 'date_display', 'image_id', 'classification_title'].join(',') },
  });
  sessionStorage.setItem(cacheKey, JSON.stringify(data.data));
  return data.data as Artwork;
}

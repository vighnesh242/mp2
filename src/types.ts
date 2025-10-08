export type Artwork = {
  id: number;
  title: string;
  artist_title: string | null;
  date_display: string | null;
  image_id: string | null;
  classification_title: string | null;
};

export type ArtworkHit = Artwork & { _score?: number };

export type SearchParamsState = {
  q: string;
  sortBy: 'title' | 'date' | 'artist';
  order: 'asc' | 'desc';
  classifications: string[]; // for gallery filters
};

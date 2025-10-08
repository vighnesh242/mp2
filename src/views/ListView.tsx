import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { imageUrl, searchArtworks } from '../api';
import { Artwork } from '../types';
import { SearchBar } from '../components/SearchBar';
import { SortControls } from '../components/SortControls';
import { useListStore } from '../store/ListStore';

function useDebounced<T>(value: T, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), delay); return () => clearTimeout(t); }, [value, delay]);
  return v;
}

export const ListView: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(false);

  const q = params.get('q') || '';
  const sortBy = (params.get('sortBy') as 'title' | 'date' | 'artist') || 'title';
  const order = (params.get('order') as 'asc' | 'desc') || 'asc';

  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    next.set(k, v);
    setParams(next, { replace: true });
  };

  const debouncedQ = useDebounced(q, 350);
  const { setSnapshot } = useListStore();

  useEffect(() => {
    let active = true;
    setLoading(true);
    searchArtworks({ q: debouncedQ, limit: 50 })
      .then(res => {
        if (!active) return;
        let arr = res.data;
        const sortAccessor = (a: Artwork) => {
          switch (sortBy) {
            case 'artist': return (a.artist_title || '').toLowerCase();
            case 'date': return (a.date_display || '');
            default: return a.title.toLowerCase();
          }
        };
        arr = [...arr].sort((a, b) => {
          const av = sortAccessor(a) as any; const bv = sortAccessor(b) as any;
          if (av < bv) return order === 'asc' ? -1 : 1;
          if (av > bv) return order === 'asc' ? 1 : -1;
          return 0;
        });
        setItems(arr);
        const key = `list::q=${debouncedQ}::sort=${sortBy}::ord=${order}`;
        setSnapshot({ key, ids: arr.map(x => x.id) });
        setLoading(false);
      })
      .catch(() => setLoading(false));
    return () => { active = false; };
  }, [debouncedQ, sortBy, order, setSnapshot]);

  const listKey = useMemo(
    () => `list::q=${debouncedQ}::sort=${sortBy}::ord=${order}`,
    [debouncedQ, sortBy, order]
  );

  return (
    <div className="container">
      <h2 className="sectionTitle">List View</h2>
      <div className="controls">
        <SearchBar value={q} onChange={(v) => setParam('q', v)} placeholder="Search artworks, artists…" />
        <SortControls
          sortBy={sortBy}
          order={order}
          onSortBy={(v) => setParam('sortBy', v)}
          onOrder={(v) => setParam('order', v)}
        />
      </div>

      {loading && <p className="muted">Loading…</p>}

      <div className="grid grid12">
        {items.map(item => (
          <div key={item.id} className="card colSpan4">
            <Link to={`/detail/${item.id}?listKey=${encodeURIComponent(listKey)}`}>
              <div className="thumb">
                {item.image_id ? (
                  <img src={imageUrl(item.image_id, 360)} alt={item.title} loading="lazy" />
                ) : (
                  <span>No Image</span>
                )}
              </div>
              <div className="cardBody">
                <h3 className="cardTitle">{item.title}</h3>
                <div className="badge">{item.artist_title || 'Unknown Artist'}</div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

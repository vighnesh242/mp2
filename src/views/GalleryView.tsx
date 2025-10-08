import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { imageUrl, searchArtworks } from '../api';
import { Artwork } from '../types';
import { FilterChips } from '../components/FilterChips';
import { useListStore } from '../store/ListStore';

export const GalleryView: React.FC = () => {
  const [params, setParams] = useSearchParams();

  const [rawItems, setRawItems] = useState<Artwork[]>([]);
  const [items, setItems] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(false);

  const q = params.get('q') || '';
  const selectedParam = params.get('cls') || '';
  const selected = useMemo(
    () => selectedParam.split(',').filter(Boolean),
    [selectedParam]
  );

  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };

  const toggle = (val: string) => {
    const set = new Set(selected);
    set.has(val) ? set.delete(val) : set.add(val);
    setParam('cls', Array.from(set).join(','));
  };

  const { setSnapshot } = useListStore();

  useEffect(() => {
    let active = true;
    setLoading(true);

    async function fetchData() {
      try {
        const res = await searchArtworks({ q: q || 'gallery', limit: 60 });
        if (!active) return;

        const all = res.data.filter(x => x.image_id);
        setRawItems(all);

        const filtered =
          selected.length > 0
            ? all.filter(x =>
                selected.includes(x.classification_title || 'Unknown')
              )
            : all;

        setItems(filtered);

        const key = `gallery::q=${q}::cls=${selected.join('|')}`;
        setSnapshot({ key, ids: filtered.map(x => x.id) });
      } catch {
        // swallow API errors gracefully
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchData();
    return () => {
      active = false;
    };
  }, [q, selected, setSnapshot]); // ✅ no warnings now

  const allClassifications = useMemo(() => {
    const set = new Set<string>();
    rawItems.forEach(i => set.add(i.classification_title || 'Unknown'));
    return Array.from(set).sort();
  }, [rawItems]);

  const chipList = useMemo(() => {
    const s = new Set([...allClassifications, ...selected]);
    return Array.from(s).sort();
  }, [allClassifications, selected]);

  const listKey = `gallery::q=${q}::cls=${selected.join('|')}`;

  return (
    <div className="container">
      <h2 className="sectionTitle">Gallery View</h2>
      <div className="controls">
        <input
          className="input"
          value={q}
          onChange={e => setParam('q', e.target.value)}
          placeholder="Search for images…"
        />
        <div className="row">
          <span className="sectionTitle">Filter by classification</span>
        </div>
        <FilterChips all={chipList} selected={selected} onToggle={toggle} />
      </div>

      {loading && <p className="muted">Loading…</p>}
      {!loading && items.length === 0 && (
        <p className="muted">No results. Try other filters.</p>
      )}

      <div className="gallery">
        {items.map(item => (
          <Link
            key={item.id}
            className="card"
            to={`/detail/${item.id}?listKey=${encodeURIComponent(listKey)}`}
          >
            <div className="thumb">
              {item.image_id ? (
                <img
                  src={imageUrl(item.image_id, 400)}
                  alt={item.title}
                  loading="lazy"
                />
              ) : (
                <span>No Image</span>
              )}
            </div>
            <div className="cardBody">
              <div className="rowBetween">
                <strong>{item.title}</strong>
                <span className="badge">
                  {item.classification_title || 'Unknown'}
                </span>
              </div>
              <small className="muted">
                {item.artist_title || 'Unknown Artist'}
              </small>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

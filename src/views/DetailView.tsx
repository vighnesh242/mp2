import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getArtwork, imageUrl } from '../api';
import { Artwork } from '../types';
import { useListStore } from '../store/ListStore';

export const DetailView: React.FC = () => {
  const { id } = useParams();
  const [params] = useSearchParams();
  const listKey = params.get('listKey') || '';
  const [item, setItem] = useState<Artwork | null>(null);
  const [loading, setLoading] = useState(false);
  const { getSnapshot } = useListStore();
  const nav = useNavigate();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getArtwork(id)
      .then(a => { setItem(a); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  const snapshot = useMemo(() => (listKey ? getSnapshot(listKey) : null), [getSnapshot, listKey]);
  const index = useMemo(() => {
    if (!snapshot || !id) return -1;
    return snapshot.ids.findIndex(x => String(x) === String(id));
  }, [snapshot, id]);

  const goPrev = () => {
    if (!snapshot) return;
    const prevId = snapshot.ids[Math.max(0, index - 1)];
    if (prevId) nav(`/detail/${prevId}?listKey=${encodeURIComponent(listKey)}`);
  };
  const goNext = () => {
    if (!snapshot) return;
    const nextId = snapshot.ids[Math.min(snapshot.ids.length - 1, index + 1)];
    if (nextId) nav(`/detail/${nextId}?listKey=${encodeURIComponent(listKey)}`);
  };

  return (
    <div className="container">
      <h2 className="sectionTitle">Detail View</h2>
      {loading && <p>Loading…</p>}
      {item && (
        <div className="detail">
          <div className="card">
            <div className="thumbSquare">
              {item.image_id ? (
                <img src={imageUrl(item.image_id, 840)} alt={item.title} />
              ) : (
                <span>No Image</span>
              )}
            </div>
          </div>
          <div>
            <div className="card cardBody">
              <h3 className="mt0">{item.title}</h3>
              <p><strong>Artist:</strong> {item.artist_title || 'Unknown'}</p>
              <p><strong>Date:</strong> {item.date_display || '—'}</p>
              <p><strong>Classification:</strong> {item.classification_title || '—'}</p>
              <div className="detailNav">
                <button className="button" onClick={goPrev} disabled={!snapshot || index <= 0}>← Previous</button>
                <button className="button" onClick={goNext} disabled={!snapshot || index < 0 || index >= (snapshot?.ids.length - 1)}>Next →</button>
              </div>
            </div>
            <div className="row mt075">
              <Link className="button" to="/">Back to List</Link>
              <Link className="button" to="/gallery">Back to Gallery</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

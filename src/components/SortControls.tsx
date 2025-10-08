
import React from 'react';

type Props = {
  sortBy: 'title' | 'date' | 'artist';
  order: 'asc' | 'desc';
  onSortBy: (v: 'title' | 'date' | 'artist') => void;
  onOrder: (v: 'asc' | 'desc') => void;
};

export const SortControls: React.FC<Props> = ({ sortBy, order, onSortBy, onOrder }) => {
  return (
    <div className="row" role="group" aria-label="sort controls">
      <label className="sectionTitle">Sort by</label>
      <select className="select" value={sortBy} onChange={e => onSortBy(e.target.value as any)}>
        <option value="title">Title</option>
        <option value="artist">Artist</option>
        <option value="date">Date</option>
      </select>
      <select className="select" value={order} onChange={e => onOrder(e.target.value as any)}>
        <option value="asc">Ascending</option>
        <option value="desc">Descending</option>
      </select>
    </div>
  );
};

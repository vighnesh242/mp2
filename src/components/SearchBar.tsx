import React from 'react';

type Props = { value: string; onChange: (v: string) => void; placeholder?: string };
export const SearchBar: React.FC<Props> = ({ value, onChange, placeholder }) => {
  return (
    <input
      className="input"
      value={value}
      placeholder={placeholder || 'Search…'}
      onChange={e => onChange(e.target.value)}
    />
  );
};

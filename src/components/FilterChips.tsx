import React from 'react';

type Props = { all: string[]; selected: string[]; onToggle: (val: string) => void };
export const FilterChips: React.FC<Props> = ({ all, selected, onToggle }) => {
  return (
    <div className="row chipsRow">
      {all.map(v => {
        const active = selected.includes(v);
        return (
          <button key={v} className="button" onClick={() => onToggle(v)} aria-pressed={active}>
            {active ? '✓ ' : ''}
            {v}
          </button>
        );
      })}
    </div>
  );
};

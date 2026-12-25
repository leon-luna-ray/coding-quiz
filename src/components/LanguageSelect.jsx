import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ESOTERIC_LANGUAGES,
  LANGUAGES,
  NEW_LANGUAGES,
  POPULAR_LANGUAGES,
  VINTAGE_LANGUAGES,
  findLanguage,
} from '../../shared/languages.js';

const GROUPS = [
  { name: 'Popular', languages: POPULAR_LANGUAGES },
  { name: 'New', languages: NEW_LANGUAGES },
  { name: 'Vintage', languages: VINTAGE_LANGUAGES },
  { name: 'Esoteric', languages: ESOTERIC_LANGUAGES },
];
const LAST = LANGUAGES.length - 1;
const TYPING_PAUSE_MS = 600;

// First language starting with the typed text, searching from `start` and wrapping around
const findByTyping = (text, start) => {
  for (let i = 0; i <= LAST; i++) {
    const index = (start + i) % LANGUAGES.length;
    if (LANGUAGES[index].label.toLowerCase().startsWith(text)) return index;
  }
  return -1;
};

// A dropdown that follows the ARIA select-only combobox pattern: focus stays on the
// closed box, and aria-activedescendant points at the highlighted option.
const LanguageSelect = ({ value, onChange, labelledBy }) => {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listRef = useRef(null);
  const typed = useRef({ text: '', time: 0 });
  const selected = LANGUAGES.findIndex(({ slug }) => slug === value);

  const optionId = (index) => `${id}-${LANGUAGES[index].slug}`;

  useEffect(() => {
    if (!isOpen) return;
    listRef.current.querySelector('[data-active]')?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, active]);

  const open = (index = selected) => {
    setActive(index);
    setIsOpen(true);
  };

  const choose = (index) => {
    onChange(LANGUAGES[index].slug);
    setIsOpen(false);
  };

  const handleTyping = (key) => {
    const now = Date.now();
    const isNewWord = now - typed.current.time > TYPING_PAUSE_MS;
    const text = (isNewWord ? '' : typed.current.text) + key.toLowerCase();
    typed.current = { text, time: now };

    // A new word starts after the current option, so pressing C again moves to the next C
    const from = isOpen ? active : selected;
    const match = findByTyping(text, isNewWord ? from + 1 : from);
    if (match !== -1) open(match);
    else if (!isOpen) open();
  };

  const handleKeyDown = (event) => {
    const { key } = event;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const isTyping = key.length === 1 && key !== ' ';
    const moves = {
      ArrowDown: Math.min(active + 1, LAST),
      ArrowUp: Math.max(active - 1, 0),
      PageDown: Math.min(active + 5, LAST),
      PageUp: Math.max(active - 5, 0),
      Home: 0,
      End: LAST,
    };

    if (isTyping) {
      handleTyping(key);
    } else if (!isOpen) {
      if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) return;
      open();
    } else if (key in moves) {
      setActive(moves[key]);
    } else if (key === 'Enter' || key === ' ') {
      choose(active);
    } else if (key === 'Escape') {
      setIsOpen(false);
    } else {
      return;
    }
    event.preventDefault();
  };

  return (
    <div className='relative flex-1 min-w-0'>
      <div
        id={`${id}-box`}
        className={`btn language-box ${value}`}
        role='combobox'
        tabIndex={0}
        aria-haspopup='listbox'
        aria-expanded={isOpen}
        aria-controls={`${id}-list`}
        aria-labelledby={`${labelledBy} ${id}-box`}
        aria-activedescendant={isOpen ? optionId(active) : undefined}
        onClick={() => (isOpen ? setIsOpen(false) : open())}
        onKeyDown={handleKeyDown}
        onBlur={() => setIsOpen(false)}
      >
        <span className='truncate'>{findLanguage(value).label}</span>
        <svg className={`w-5 shrink-0 transition-all-300 ${isOpen ? 'rotate-180' : ''}`} viewBox='0 0 20 12' fill='none' aria-hidden='true'>
          <path d='M2 2l8 8 8-8' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round' />
        </svg>
      </div>

      {/* preventDefault keeps focus on the box, so clicking or scrolling the list doesn't close it */}
      <div
        ref={listRef}
        id={`${id}-list`}
        className='language-list'
        role='listbox'
        aria-labelledby={labelledBy}
        hidden={!isOpen}
        onMouseDown={(event) => event.preventDefault()}
      >
        {GROUPS.map(({ name, languages }) => (
          <div key={name} role='group' aria-label={name}>
            <p className='label-text language-group' aria-hidden='true'>{name}</p>
            {languages.map(({ slug, label }) => {
              const index = LANGUAGES.findIndex((language) => language.slug === slug);
              return (
                <div
                  key={slug}
                  id={optionId(index)}
                  className={`btn language-option ${slug}`}
                  role='option'
                  aria-selected={index === selected}
                  data-active={index === active || undefined}
                  onMouseMove={() => index !== active && setActive(index)}
                  onClick={() => choose(index)}
                >
                  <span>{label}</span>
                  {index === selected && <span aria-hidden='true'>✓</span>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export default LanguageSelect;

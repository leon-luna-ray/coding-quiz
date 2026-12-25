import React, { useState } from 'react';

const SYMBOLS = ['{ }', '< >', ';', '( )', '=>', '[ ]', '&&', '//', '++', '#'];
const COLORS = ['#f1e05a', '#00add8', '#f05138', '#5fc45c', '#ffaff3', '#ffffff'];
const PIECES = 28;

const createPieces = () =>
  Array.from({ length: PIECES }, (_, index) => {
    const angle = (index / PIECES) * Math.PI * 2 + Math.random() * 0.3;
    const distance = 25 + Math.random() * 30;
    return {
      symbol: SYMBOLS[index % SYMBOLS.length],
      style: {
        color: COLORS[index % COLORS.length],
        fontSize: `${1 + Math.random()}rem`,
        '--x': `${Math.cos(angle) * distance}vmin`,
        '--y': `${Math.sin(angle) * distance}vmin`,
        '--spin': `${Math.random() * 720 - 360}deg`,
      },
    };
  });

// Hidden when the player prefers reduced motion
const Confetti = () => {
  const [pieces] = useState(createPieces);

  return (
    <div className='confetti' aria-hidden='true'>
      {pieces.map(({ symbol, style }, index) => <span key={index} style={style}>{symbol}</span>)}
    </div>
  );
};

export default Confetti;

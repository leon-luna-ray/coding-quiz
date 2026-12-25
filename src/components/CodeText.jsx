import React from 'react';

// Plain text where `backticks` mark code. Rendered as text, so HTML tags in a question stay visible.
const CodeText = ({ text }) =>
  text.split(/`([^`]+)`/).map((part, index) =>
    index % 2 ? <code key={index}>{part}</code> : part);

export default CodeText;

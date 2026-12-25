import { useEffect, useRef } from 'react';

// For headings that replace the button that was just used, so keyboard focus isn't lost
export const useFocusOnMount = () => {
  const ref = useRef(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  return ref;
};

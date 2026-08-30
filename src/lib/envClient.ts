'use client';

import { useEffect, useState } from 'react';

export const useDomain = (): string => {
  const [domain, setDomain] = useState('tr.ee');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setDomain(window.location.host);
    }
  }, []);

  return domain;
};

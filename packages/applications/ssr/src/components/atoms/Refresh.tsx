'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

type Props = {
  enabled: boolean;
};

export const Refresh = ({ enabled }: Props) => {
  const router = useRouter();

  useEffect(() => {
    if (!enabled) return;

    const interval = setInterval(() => {
      router.refresh();
    }, 5000);

    return () => clearInterval(interval);
  }, [enabled, router]);

  return null;
};

'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

type Props = {
  frequency: number;
};

export const Refresh = ({ frequency }: Props) => {
  const router = useRouter();

  useEffect(() => {
    if (frequency <= 0) return;

    const interval = setInterval(() => {
      router.refresh();
    }, frequency);

    return () => clearInterval(interval);
  }, [frequency, router]);

  return null;
};

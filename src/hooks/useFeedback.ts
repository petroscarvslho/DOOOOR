import { useEffect, useState } from 'react';

export function useFeedback(duration = 2000): [string, (msg: string) => void] {
  const [feedback, setFeedback] = useState<string>('');

  useEffect(() => {
    if (!feedback) {
      return;
    }

    const timeout = window.setTimeout(() => setFeedback(''), duration);
    return () => window.clearTimeout(timeout);
  }, [feedback, duration]);

  return [feedback, setFeedback];
}

import { useEffect, useState } from 'react';
import { api } from '../api/client';
import type { TimelineData } from '../api/types';

export function useTimelineData(
  projectIds: string[],
  from: Date,
  to: Date,
  refreshKey: number,
): { data: TimelineData | null; loading: boolean; error: string | null } {
  const [data, setData] = useState<TimelineData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const idsKey = projectIds.join(',');

  useEffect(() => {
    if (projectIds.length === 0) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        const result = await api.timeline(projectIds, from, to);
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Не удалось загрузить таймлайн');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    const id = window.setInterval(load, 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey, from.getTime(), to.getTime(), refreshKey]);

  return { data, loading, error };
}

import { useCallback, useMemo, useState } from 'react';
import type { LayoutMode, OverlapMode, ZoomMode } from '../api/types';
import { addDays, startOfMoscowDay } from '../lib/time';

export interface ViewState {
  projectIds: string[];
  layout: LayoutMode;
  overlap: OverlapMode;
  zoom: ZoomMode;
  from: Date;
  to: Date;
  hasProjectsParam: boolean;
}

function parseDate(value: string | null): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function readState(): ViewState {
  const params = new URLSearchParams(window.location.search);
  const today = startOfMoscowDay(new Date());
  const from = parseDate(params.get('from')) ?? addDays(today, -1);
  const to = parseDate(params.get('to')) ?? addDays(today, 2);
  const rawProjects = params.get('projects');
  return {
    projectIds: rawProjects ? rawProjects.split(',').filter(Boolean) : [],
    layout: (params.get('layout') as LayoutMode) || 'projects',
    overlap: (params.get('overlap') as OverlapMode) || 'member',
    zoom: (params.get('zoom') as ZoomMode) || '6h',
    from,
    to,
    hasProjectsParam: rawProjects !== null,
  };
}

function writeState(state: ViewState) {
  const params = new URLSearchParams();
  if (state.projectIds.length > 0 || state.hasProjectsParam) {
    params.set('projects', state.projectIds.join(','));
  }
  params.set('layout', state.layout);
  params.set('overlap', state.overlap);
  params.set('zoom', state.zoom);
  params.set('from', state.from.toISOString());
  params.set('to', state.to.toISOString());
  window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
}

export function useViewState() {
  const [state, setState] = useState<ViewState>(readState);

  const update = useCallback((patch: Partial<ViewState>) => {
    setState((prev) => {
      const next = { ...prev, ...patch };
      writeState(next);
      return next;
    });
  }, []);

  const setProjects = useCallback(
    (ids: string[]) => update({ projectIds: ids, hasProjectsParam: true }),
    [update],
  );

  return useMemo(
    () => ({
      state,
      update,
      setProjects,
    }),
    [state, update, setProjects],
  );
}

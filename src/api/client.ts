import type { ExportData, Project, TimelineData } from './types';

const BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api/v1';

interface ApiErrorBody {
  error?: { code?: string; message?: string; fields?: Record<string, string> };
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const body = (await res.json()) as ApiErrorBody;
      message = body.error?.message || message;
    } catch {
      // ignore non-json errors
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export const api = {
  projects: () => get<Project[]>('/projects'),
  exportData: () => get<ExportData>('/export'),
  timeline: (projectIds: string[], from: Date, to: Date) => {
    const params = new URLSearchParams({
      project_ids: projectIds.join(','),
      from: from.toISOString(),
      to: to.toISOString(),
    });
    return get<TimelineData>(`/timeline?${params.toString()}`);
  },
};

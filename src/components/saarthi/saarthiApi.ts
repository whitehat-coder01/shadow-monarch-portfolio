import type {
  ApiEnvelope,
  SaarthiAssignment,
  SaarthiBadge,
  SaarthiCoding,
  SaarthiModule,
  SaarthiOverviewData,
  SaarthiPlacement,
  SaarthiProfile,
  SaarthiScore,
} from './types';

const API_BASE = ((import.meta.env.VITE_SAARTHI_API_BASE as string | undefined) || '').replace(/\/$/, '');

async function fetchJson<T>(path: string, init?: RequestInit): Promise<ApiEnvelope<T>> {
  const res = await fetch(`${API_BASE}${path}`, init);
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const err = await res.json();
      if (err?.detail) detail = String(err.detail);
    } catch {
      // ignore non-json error body
    }
    throw new Error(detail);
  }
  return (await res.json()) as ApiEnvelope<T>;
}

export const saarthiApi = {
  getOverview: () => fetchJson<SaarthiOverviewData>('/api/saarthi/overview'),
  getProfile: () => fetchJson<SaarthiProfile | null>('/api/saarthi/profile'),
  getScores: () => fetchJson<SaarthiScore[]>('/api/saarthi/scores'),
  getModules: () => fetchJson<SaarthiModule[]>('/api/saarthi/modules'),
  getAssignments: () => fetchJson<SaarthiAssignment[]>('/api/saarthi/assignments'),
  getCoding: () => fetchJson<SaarthiCoding[]>('/api/saarthi/coding'),
  getBadges: () => fetchJson<SaarthiBadge[]>('/api/saarthi/badges'),
  getPlacement: () => fetchJson<SaarthiPlacement[]>('/api/saarthi/placement'),
  sync: (ownerKey: string) =>
    fetchJson<{ records_updated: number; errors: string[] }>('/api/saarthi/sync', {
      method: 'POST',
      headers: { 'X-Owner-Key': ownerKey },
    }),
  importFile: (file: File, category: string | null, ownerKey: string) => {
    const fd = new FormData();
    fd.append('file', file);
    if (category) fd.append('category', category);
    return fetchJson<{ records_updated?: number; preview?: string; note?: string }>(
      '/api/saarthi/import',
      {
        method: 'POST',
        headers: { 'X-Owner-Key': ownerKey },
        body: fd,
      }
    );
  },
};

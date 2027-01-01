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

async function fetchJson<T>(path: string, ownerKey: string, init?: RequestInit): Promise<ApiEnvelope<T>> {
  if (!import.meta.env.DEV || !['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)) {
    throw new Error('Private API is available only in local development.');
  }
  if (!ownerKey.trim()) throw new Error('HTTP 401: Owner authentication required.');
  const headers = new Headers(init?.headers);
  headers.set('X-Owner-Key', ownerKey);
  const res = await fetch(path, { ...init, headers, cache: 'no-store', redirect: 'error' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: Private API request failed.`);
  }
  if (!res.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Unexpected API response.');
  }
  return (await res.json()) as ApiEnvelope<T>;
}

export const saarthiApi = {
  getOverview: (ownerKey: string) => fetchJson<SaarthiOverviewData>('/api/saarthi/overview', ownerKey),
  getProfile: (ownerKey: string) => fetchJson<SaarthiProfile | null>('/api/saarthi/profile', ownerKey),
  getScores: (ownerKey: string) => fetchJson<SaarthiScore[]>('/api/saarthi/scores', ownerKey),
  getModules: (ownerKey: string) => fetchJson<SaarthiModule[]>('/api/saarthi/modules', ownerKey),
  getAssignments: (ownerKey: string) => fetchJson<SaarthiAssignment[]>('/api/saarthi/assignments', ownerKey),
  getCoding: (ownerKey: string) => fetchJson<SaarthiCoding[]>('/api/saarthi/coding', ownerKey),
  getBadges: (ownerKey: string) => fetchJson<SaarthiBadge[]>('/api/saarthi/badges', ownerKey),
  getPlacement: (ownerKey: string) => fetchJson<SaarthiPlacement[]>('/api/saarthi/placement', ownerKey),
  sync: (ownerKey: string) =>
    fetchJson<{ records_updated: number; errors: string[] }>('/api/saarthi/sync', ownerKey, {
      method: 'POST',
    }),
  importFile: (file: File, category: string | null, ownerKey: string) => {
    const fd = new FormData();
    fd.append('file', file);
    if (category) fd.append('category', category);
    return fetchJson<{ records_updated?: number; preview?: string; note?: string }>(
      '/api/saarthi/import',
      ownerKey,
      {
        method: 'POST',
        body: fd,
      }
    );
  },
};

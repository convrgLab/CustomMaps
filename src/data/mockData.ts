import { CustomMap, Pin } from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/v1';

async function http<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts,
  });
  if (!res.ok) {
    let payload: any;
    try { payload = await res.json(); } catch { /* ignore */ }
    const err = payload?.error || { code: 'INTERNAL_ERROR', message: res.statusText };
    throw Object.assign(new Error(err.message), { status: res.status, code: err.code, details: err.details });
  }
  return res.json();
}

export const api = {
  async listMaps(): Promise<CustomMap[]> {
    const r = await http<{ data: CustomMap[]; pagination: any }>(`/maps`);
    return r.data;
  },

  async getMap(mapId: string): Promise<CustomMap | null> {
    try {
      return await http<CustomMap>(`/maps/${mapId}`);
    } catch (e: any) {
      if (e.status === 404) return null;
      throw e;
    }
  },

  async createMap(data: Partial<CustomMap>): Promise<CustomMap> {
    return await http<CustomMap>(`/maps`, { method: 'POST', body: JSON.stringify(data) });
  },

  async updateMap(mapId: string, data: Partial<CustomMap>): Promise<CustomMap | null> {
    try {
      return await http<CustomMap>(`/maps/${mapId}`, { method: 'PATCH', body: JSON.stringify(data) });
    } catch (e: any) {
      if (e.status === 404) return null;
      throw e;
    }
  },

  async deleteMap(mapId: string): Promise<boolean> {
    try {
      await http<{ ok: boolean }>(`/maps/${mapId}`, { method: 'DELETE' });
      return true;
    } catch (e: any) {
      if (e.status === 404) return false;
      throw e;
    }
  },

  async listPins(mapId: string): Promise<Pin[]> {
    const r = await http<{ data: Pin[] }>(`/maps/${mapId}/pins`);
    return r.data;
  },

  async createPin(mapId: string, data: Partial<Pin>): Promise<Pin> {
    return await http<Pin>(`/maps/${mapId}/pins`, { method: 'POST', body: JSON.stringify(data) });
  },

  async updatePin(pinId: string, data: Partial<Pin>): Promise<Pin | null> {
    try {
      return await http<Pin>(`/pins/${pinId}`, { method: 'PATCH', body: JSON.stringify(data) });
    } catch (e: any) {
      if (e.status === 404) return null;
      throw e;
    }
  },

  async deletePin(pinId: string): Promise<boolean> {
    try {
      await http<{ ok: boolean }>(`/pins/${pinId}`, { method: 'DELETE' });
      return true;
    } catch (e: any) {
      if (e.status === 404) return false;
      throw e;
    }
  },
};

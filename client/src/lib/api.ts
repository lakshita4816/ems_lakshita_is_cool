const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001';

/* ---------- GENERIC FETCH ---------- */

async function fetchJSON<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
  });

  if (!res.ok) {
    throw new Error(`API error ${res.status}`);
  }

  return res.json();
}

/* ---------- PUBLIC API HELPERS ---------- */

export function apiGet<T>(path: string): Promise<T> {
  return fetchJSON<T>(`${API_BASE}${path}`);
}

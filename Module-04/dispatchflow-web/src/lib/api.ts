const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
export interface AuthUser { id: string; name: string; email: string; role: 'sender' | 'dispatcher' | 'admin'; }
export interface Shipment { id: string; origin: string; destination: string; weightKg: number; status: 'PENDING' | 'ASSIGNED' | 'IN_TRANSIT' | 'DELIVERED'; senderId: string; dispatcherId?: string | null; createdAt?: string; }
export function getToken() { return typeof window === 'undefined' ? null : localStorage.getItem('df_access_token'); }
export function setAuthSession(token: string, user: AuthUser) { if (typeof window !== 'undefined') { localStorage.setItem('df_access_token', token); localStorage.setItem('df_user', JSON.stringify(user)); } }
export function clearAuthSession() { if (typeof window !== 'undefined') { localStorage.removeItem('df_access_token'); localStorage.removeItem('df_user'); } }
export function getStoredUser(): AuthUser | null { if (typeof window === 'undefined') return null; try { return JSON.parse(localStorage.getItem('df_user') || 'null'); } catch { return null; } }
export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> { const token = getToken(); const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(init.headers as Record<string, string> | undefined) }; if (token) headers.Authorization = 'Bearer ' + token; const res = await fetch(API_URL + path, { ...init, headers }); const data = await res.json().catch(() => ({})); if (!res.ok) throw new Error(data.message || 'Request failed: ' + res.status); return data as T; }
export { API_URL };

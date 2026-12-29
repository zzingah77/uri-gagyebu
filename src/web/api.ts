// 서버와 주고받기
export class NeedLogin extends Error {}

// 새로고침용 기록: 받는 중인 요청 수(스크롤 되돌리기 시점), 적다 만 칸이 있는지(자동 새로고침 건너뛰기)
let inflight = 0;
let dirty = false;
export const busy = () => inflight > 0;
export const isDirty = () => dirty;
export const setDirty = (v: boolean) => (dirty = v);

export async function api<T>(path: string, body?: unknown): Promise<T> {
  inflight++;
  try {
    const res = await fetch('/api' + path, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Gagyebu': '1' }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && (data as { error?: string }).error === 'login') throw new NeedLogin();
    if (!res.ok) throw new Error((data as { error?: string }).error ?? '문제가 생겼어요.');
    if (body !== undefined) dirty = false; // 저장됨 → 적다 만 것 없음
    return data as T;
  } finally {
    inflight--;
  }
}

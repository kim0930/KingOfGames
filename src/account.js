import { ONLINE_RULES_VERSION } from './online-rules.js';

const cacheKey = 'emberhold.account-cache.v1';

class AccountError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function request(path, method = 'GET', body) {
  let response;
  try {
    response = await fetch('./api/' + path, {
      method,
      credentials: 'same-origin',
      cache: 'no-store',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(4500),
      keepalive: method === 'PUT',
    });
  } catch {
    throw new AccountError(0, '계정 서버에 연결할 수 없습니다. 연결을 확인해 주세요.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    if (response.status === 409 && path === 'progress' && data?.account) return { conflict: data };
    throw new AccountError(response.status, data?.message || '계정 서버에서 응답을 읽을 수 없습니다.');
  }
  return data;
}

function cached() {
  try {
    return JSON.parse(localStorage.getItem(cacheKey));
  } catch {
    return null;
  }
}

export function createAccountSync({ status, changed, conflict }) {
  let current = null;
  let pending = null;
  let delay;
  let inFlight;

  function record() {
    try {
      if (current) localStorage.setItem(cacheKey, JSON.stringify({ ...current, pending }));
    } catch {
      if (pending) status('브라우저 저장 공간이 부족합니다');
    }
  }

  function use(data, previous) {
    if (!data.account) return null;
    const sameAccount = previous?.account?.username === data.account.username;
    current = { ...data };
    pending = sameAccount && previous.revision === data.revision ? previous.pending : null;
    if (sameAccount && previous.pending && previous.revision !== data.revision
      && JSON.stringify(previous.pending) !== JSON.stringify(data.progress)) {
      conflict(data.progress);
    }
    record();
    changed(current.account);
    if (pending) schedule();
    else status('계정에 자동 저장');
    return pending || current.progress;
  }

  function schedule(ms = 280) {
    clearTimeout(delay);
    delay = setTimeout(() => { void flush().catch(() => {}); }, ms);
  }

  async function flush() {
    clearTimeout(delay);
    if (inFlight) {
      await inFlight;
      return flush();
    }
    if (!current || !pending) return;
    const target = current;
    const snapshot = pending;
    const work = async () => {
      status('계정에 저장 중');
      try {
        const result = await request('progress', 'PUT', {
          username: target.account.username, revision: target.revision, progress: snapshot,
        });
        if (result.conflict) {
          current = result.conflict;
          pending = null;
          conflict(current.progress);
        } else {
          current = { ...current, progress: snapshot, revision: result.revision };
          if (pending === snapshot) pending = null;
        }
        record();
        if (pending) schedule();
        else status('계정에 자동 저장');
      } catch (error) {
        status(error.status === 401 ? '다시 로그인하면 계정에 저장됩니다' : '연결 후 계정에 저장');
        if (error.status !== 401) schedule(5000);
        throw error;
      }
    };
    inFlight = work();
    try {
      await inFlight;
    } finally {
      inFlight = null;
    }
  }

  function save(progress, urgent = false) {
    const copy = structuredClone(progress);
    if (JSON.stringify(copy) !== JSON.stringify(pending || current.progress)) {
      pending = copy;
      record();
    }
    if (!pending) return;
    if (urgent) void flush().catch(() => {});
    else schedule();
  }

  async function restore() {
    const previous = cached();
    try {
      const data = await request('session');
      if (data.account) return use(data, previous);
      clearTimeout(delay);
      current = null;
      pending = null;
      changed(null);
      return null;
    } catch {
      if (!previous?.account || !previous.progress) return null;
      current = { account: previous.account, progress: previous.progress, revision: previous.revision };
      pending = previous.pending;
      changed(current.account);
      status('오프라인 · 계정 저장 대기');
      if (pending) schedule(5000);
      return pending || current.progress;
    }
  }

  async function signIn(mode, credentials) {
    if (inFlight) await inFlight.catch(() => {});
    clearTimeout(delay);
    const previous = cached();
    try {
      return use(await request(mode, 'POST', credentials), previous);
    } catch (error) {
      if (pending) schedule(5000);
      throw error;
    }
  }

  async function signOut() {
    await flush();
    await request('logout', 'POST', {});
    clearTimeout(delay);
    current = null;
    pending = null;
    try {
      localStorage.removeItem(cacheKey);
    } catch {
      // The server session has already been closed.
    }
    changed(null);
  }

  async function setVillagePublication(published) {
    if (published) await flush();
    const data = await request('village-publication', 'PUT', { published });
    current = { ...current, account: data.account };
    record();
    changed(current.account);
  }

  async function startOnline(mode, destination) {
    await flush();
    return use(await request('online/start', 'POST', { ...destination, mode, revision: current.revision, rules: ONLINE_RULES_VERSION }), null);
  }

  async function finishOnline(id, ticks, actions) {
    const data = await request('online/finish', 'POST', { id, ticks, actions, rules: ONLINE_RULES_VERSION });
    return { progress: use(data, null), receipt: data.receipt };
  }

  return {
    get account() { return current?.account || null; },
    restore, signIn, signOut, save, flush, setVillagePublication, startOnline, finishOnline,
    onlineOverview: () => request('online'),
    onlineCommand: (command, body) => request('online/' + command, 'POST', body),
    defenseHistory: async () => (await request('defense-history')).records,
    defenseRecording: id => request('defense-history/' + encodeURIComponent(id)),
    revengeVillage: id => request('defense-history/' + encodeURIComponent(id) + '/revenge'),
    listVillages: async () => (await request('villages')).villages,
    getVillage: async id => (await request('villages/' + encodeURIComponent(id))).village,
  };
}

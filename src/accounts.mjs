import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { GameRule, newGame, tickVillage } from './model.js';
import { isOnlineBattle } from './online-rules.js';
import { applyOnlineCommand, defenseHistoryList, onlineCommands, OnlineError, onlineOverview, scoutRevenge, villageName } from './online-server.mjs';
import { validSave } from './save.js';

const derive = promisify(scrypt);
const cookieName = 'emberhold_session';
const lifetime = 14 * 24 * 60 * 60;
const bodyLimit = 60 * 1024;
const attemptWindow = 10 * 60 * 1000;
const dummySalt = randomBytes(16).toString('hex');
const dummyHash = randomBytes(64);

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function json(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  }).end(JSON.stringify(body));
}

async function readBody(request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers['content-type'] || '')) {
    throw new ApiError(415, '요청 형식이 올바르지 않습니다.');
  }
  let size = 0;
  const chunks = [];
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > bodyLimit) {
      request.resume();
      throw new ApiError(413, '저장 데이터가 너무 큽니다.');
    }
    chunks.push(chunk);
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString());
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
    return body;
  } catch {
    throw new ApiError(400, '요청을 읽을 수 없습니다.');
  }
}

function tokenKey(request) {
  const raw = request.headers.cookie?.split(';').map(part => part.trim()).find(part => part.startsWith(cookieName + '='));
  const token = raw?.slice(cookieName.length + 1);
  return token && /^[\w-]{43}$/.test(token) ? digest(token) : null;
}

function digest(token) {
  return createHash('sha256').update(token).digest('hex');
}

function cookie(response, token, maxAge, secure) {
  response.setHeader('Set-Cookie', cookieName + '=' + token + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + maxAge + (secure ? '; Secure' : ''));
}

function credentials(body) {
  const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
  if (!/^[a-z0-9_가-힣]{3,20}$/u.test(username)) {
    throw new ApiError(400, '아이디는 한글, 영문, 숫자, 밑줄로 3~20자 입력해 주세요.');
  }
  if (typeof body.password !== 'string' || body.password.length < 8 || body.password.length > 128) {
    throw new ApiError(400, '비밀번호는 8~128자로 입력해 주세요.');
  }
  return [username, body.password];
}

function view(user) {
  return user ? { account: { username: user.username, villagePublished: user.villagePublished === true }, progress: user.progress, revision: user.revision } : { account: null };
}

function publicVillage(user, now = Date.now()) {
  const progress = structuredClone(user.progress);
  tickVillage(progress, now);
  const buildings = progress.buildings.filter(item => item.level > 0).map(({ id, kind, level, x, y }) => ({ id, kind, level, x, y }));
  return {
    id: user.villageId, name: villageName(user.villageId), region: '공개 마을',
    expansion: progress.expansion ?? 0, buildingCount: buildings.length,
    keepLevel: buildings.find(item => item.kind === 'keep').level, buildings,
  };
}

export async function createAccounts({ dataDir, port, publicOrigin, now = Date.now }) {
  const file = join(dataDir, 'accounts.json');
  await mkdir(dataDir, { recursive: true, mode: 0o700 });
  let db = { users: {}, sessions: {} };
  try {
    db = JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const allowed = new Set(['http://127.0.0.1:' + port, 'http://localhost:' + port]);
  if (publicOrigin) allowed.add(new URL(publicOrigin).origin);
  const attempts = new Map();
  let writes = Promise.resolve();

  function transaction(change) {
    const work = writes.then(async () => {
      const next = structuredClone(db);
      const result = change(next);
      const temporary = join(dataDir, 'accounts.next');
      await writeFile(temporary, JSON.stringify(next), { mode: 0o600 });
      await rename(temporary, file);
      db = next;
      return result;
    });
    writes = work.catch(() => {});
    return work;
  }

  function sessionUser(database, key) {
    const session = key && database.sessions[key];
    return session?.expires > Date.now() ? database.users[session.username] : null;
  }

  function startSession(database, username, priorKey) {
    const now = Date.now();
    for (const [key, session] of Object.entries(database.sessions)) {
      if (session.expires <= now || key === priorKey) delete database.sessions[key];
    }
    const token = randomBytes(32).toString('base64url');
    database.sessions[digest(token)] = { username, expires: now + lifetime * 1000 };
    return token;
  }

  function limit(address) {
    const now = Date.now();
    for (const [key, entry] of attempts) {
      if (entry.until <= now) attempts.delete(key);
    }
    const attempt = attempts.get(address) || { count: 0, until: now + attemptWindow };
    if (attempt.count >= 18) throw new ApiError(429, '시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.');
    attempt.count++;
    attempts.set(address, attempt);
  }

  return async function accounts(request, response, path) {
    try {
      const { method, headers } = request;
      const key = tokenKey(request);
      if (method === 'GET' && path === '/api/session') {
        json(response, 200, view(sessionUser(db, key)));
        return;
      }
      if (method === 'GET' && path === '/api/online') {
        const user = sessionUser(db, key);
        if (!user) throw new ApiError(401, '로그인이 필요합니다.');
        json(response, 200, onlineOverview(db, user, now(), publicVillage));
        return;
      }
      const defensePath = /^\/api\/defense-history(?:\/([a-f0-9]{32})(\/revenge)?)?$/.exec(path);
      if (method === 'GET' && defensePath) {
        const user = sessionUser(db, key);
        if (!user) throw new ApiError(401, '방어 기록을 보려면 로그인해 주세요.');
        const [, id, revenge] = defensePath;
        if (revenge) {
          json(response, 200, scoutRevenge(db, user, id, now(), publicVillage));
        } else if (id) {
          const entry = user.defenseHistory?.find(item => item.summary.id === id);
          if (!entry) throw new ApiError(404, '다시 볼 수 있는 방어 기록을 찾지 못했어요.');
          const { summary, recording } = entry;
          json(response, 200, { summary, recording });
        } else {
          json(response, 200, { records: defenseHistoryList(db, user) });
        }
        return;
      }
      if (method === 'GET' && path === '/api/villages') {
        const viewer = sessionUser(db, key);
        const villages = Object.values(db.users)
          .filter(user => user.villagePublished && user.villageId && user.username !== viewer?.username)
          .map(user => {
            const { buildings, ...summary } = publicVillage(user);
            return summary;
          });
        json(response, 200, { villages });
        return;
      }
      if (method === 'GET' && /^\/api\/villages\/[a-f0-9]{32}$/.test(path)) {
        const id = path.split('/').at(-1);
        const village = Object.values(db.users).find(user => user.villagePublished && user.villageId === id);
        if (!village) throw new ApiError(404, '이 마을은 지금 구경할 수 없어요.');
        json(response, 200, { village: publicVillage(village) });
        return;
      }
      const isSignIn = method === 'POST' && (path === '/api/register' || path === '/api/login');
      const isSignOut = method === 'POST' && path === '/api/logout';
      const isSave = method === 'PUT' && path === '/api/progress';
      const isPublication = method === 'PUT' && path === '/api/village-publication';
      const onlineCommand = method === 'POST' && path.startsWith('/api/online/') ? path.slice('/api/online/'.length) : '';
      const isOnline = onlineCommands.has(onlineCommand);
      if (!isSignIn && !isSignOut && !isSave && !isPublication && !isOnline) throw new ApiError(404, '요청을 찾을 수 없습니다.');
      if (!allowed.has(headers.origin)) throw new ApiError(403, '게임 주소에서 다시 시도해 주세요.');
      const secure = headers.origin.startsWith('https:');
      const body = await readBody(request);

      if (isSignIn) {
        limit(request.socket.remoteAddress);
        const [username, password] = credentials(body);
        const registering = path === '/api/register';
        const existing = Object.hasOwn(db.users, username) ? db.users[username] : null;
        if (registering) {
          if (existing) throw new ApiError(409, '이미 사용 중인 아이디입니다.');
          if (body.progress !== undefined && (!validSave(body.progress) || isOnlineBattle(body.progress.battle))) {
            throw new ApiError(400, '기기 저장을 읽을 수 없습니다.');
          }
          const salt = randomBytes(16).toString('hex');
          const hash = (await derive(password, salt, 64)).toString('hex');
          const result = await transaction(next => {
            if (Object.hasOwn(next.users, username)) throw new ApiError(409, '이미 사용 중인 아이디입니다.');
            const user = { username, salt, hash, progress: body.progress || newGame(), revision: 0 };
            Object.defineProperty(next.users, username, { configurable: true, enumerable: true, writable: true, value: user });
            return { token: startSession(next, username, key), user };
          });
          cookie(response, result.token, lifetime, secure);
          json(response, 201, view(result.user));
        } else {
          const hash = await derive(password, existing?.salt || dummySalt, 64);
          const matches = timingSafeEqual(hash, existing ? Buffer.from(existing.hash, 'hex') : dummyHash);
          if (!existing || !matches) throw new ApiError(401, '아이디 또는 비밀번호가 올바르지 않습니다.');
          const result = await transaction(next => ({ token: startSession(next, username, key), user: next.users[username] }));
          cookie(response, result.token, lifetime, secure);
          json(response, 200, view(result.user));
        }
        return;
      }

      if (isSignOut) {
        if (key && db.sessions[key]) await transaction(next => { delete next.sessions[key]; });
        cookie(response, '', 0, secure);
        json(response, 200, { account: null });
        return;
      }

      if (!sessionUser(db, key)) throw new ApiError(401, '로그인이 필요합니다.');
      if (isOnline) {
        const result = await transaction(next => {
          const user = sessionUser(next, key);
          if (!user) throw new ApiError(401, '로그인이 필요합니다.');
          const time = now();
          const receipt = applyOnlineCommand(next, user, onlineCommand, body, time, publicVillage);
          if (onlineCommand === 'start' || onlineCommand === 'finish') return { ...view(user), receipt };
          return onlineOverview(next, user, time, publicVillage);
        });
        json(response, 200, result);
        return;
      }
      if (isPublication) {
        if (typeof body.published !== 'boolean') throw new ApiError(400, '공개 설정을 선택해 주세요.');
        const result = await transaction(next => {
          const user = sessionUser(next, key);
          if (!user) throw new ApiError(401, '로그인이 필요합니다.');
          user.villagePublished = body.published;
          if (body.published && !user.villageId) user.villageId = randomBytes(16).toString('hex');
          return view(user).account;
        });
        json(response, 200, { account: result });
        return;
      }
      if (!Number.isSafeInteger(body.revision) || !validSave(body.progress) || isOnlineBattle(body.progress.battle)) {
        throw new ApiError(400, '게임 저장을 읽을 수 없습니다.');
      }
      const result = await transaction(next => {
        const user = sessionUser(next, key);
        if (!user) throw new ApiError(401, '로그인이 필요합니다.');
        if (user.username !== body.username) throw new ApiError(401, '저장하려는 계정으로 다시 로그인해 주세요.');
        if (user.online || user.revision !== body.revision) return { conflict: view(user) };
        user.progress = body.progress;
        user.revision++;
        return { revision: user.revision };
      });
      json(response, result.conflict ? 409 : 200, result.conflict || result);
    } catch (error) {
      const status = error instanceof GameRule ? 400 : error instanceof ApiError || error instanceof OnlineError ? error.status : 500;
      if (status === 500) console.error('Account request failed:', error.message);
      json(response, status, { message: status < 500 ? error.message : '계정 서버에서 문제가 발생했습니다.' });
    }
  };
}

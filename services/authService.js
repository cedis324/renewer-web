import bcrypt from 'bcrypt';
import AdminUser from '../models/AdminUser.js';
import { getConnectionStatus } from '../config/database.js';
import { env } from '../config/env.js';

export async function ensureDefaultAdmin() {
  if (!getConnectionStatus()) return;

  const exists = await AdminUser.findOne({ username: env.adminUser }).lean();
  if (exists) return;

  const hash = await bcrypt.hash(env.adminPass, 10);
  await AdminUser.create({ username: env.adminUser, passwordHash: hash });
}

export async function registerAdmin({ username, password }) {
  if (!getConnectionStatus()) {
    const error = new Error('DB 연결이 필요합니다.');
    error.status = 503;
    throw error;
  }

  if (!username || !password) {
    const error = new Error('username과 password 모두 필요합니다.');
    error.status = 400;
    throw error;
  }

  const exists = await AdminUser.findOne({ username }).lean();
  if (exists) {
    const error = new Error('이미 존재하는 관리자 아이디입니다.');
    error.status = 409;
    throw error;
  }

  const hash = await bcrypt.hash(password, 10);
  const user = await AdminUser.create({ username, passwordHash: hash });
  return { id: user.id, username: user.username };
}

export async function login({ username, password }) {
  if (!username || !password) {
    const error = new Error('username과 password 모두 필요합니다.');
    error.status = 400;
    throw error;
  }

  if (getConnectionStatus()) {
    const user = await AdminUser.findOne({ username });
    if (!user) {
      const error = new Error('아이디 또는 비밀번호가 올바르지 않습니다.');
      error.status = 401;
      throw error;
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      const error = new Error('아이디 또는 비밀번호가 올바르지 않습니다.');
      error.status = 401;
      throw error;
    }

    return { username: user.username };
  }

  const isValid = username === env.adminUser && password === env.adminPass;
  if (!isValid) {
    const error = new Error('아이디 또는 비밀번호가 올바르지 않습니다.');
    error.status = 401;
    throw error;
  }

  return { username };
}

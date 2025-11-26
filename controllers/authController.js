import { login, registerAdmin } from '../services/authService.js';

export async function register(req, res, next) {
  try {
    const user = await registerAdmin(req.body);
    res.status(201).json({ ok: true, data: user });
  } catch (error) {
    next(error);
  }
}

export async function signIn(req, res, next) {
  try {
    const user = await login(req.body);
    req.session.isAdmin = true;
    req.session.username = user.username;
    res.json({ ok: true, message: '로그인 성공' });
  } catch (error) {
    next(error);
  }
}

export function signOut(req, res, next) {
  req.session.destroy((err) => {
    if (err) {
      next(err);
      return;
    }
    res.clearCookie('connect.sid');
    res.json({ ok: true, message: '로그아웃 성공' });
  });
}

export function status(req, res) {
  if (req.session.isAdmin) {
    res.json({ isLoggedIn: true, username: req.session.username });
    return;
  }
  res.json({ isLoggedIn: false });
}

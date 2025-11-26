export default function sessionAuth(req, res, next) {
  if (req.session && req.session.isAdmin) {
    next();
    return;
  }

  if (req.accepts('json')) {
    res.status(401).json({ ok: false, message: '인증이 필요합니다.' });
    return;
  }

  res.redirect('/login');
}

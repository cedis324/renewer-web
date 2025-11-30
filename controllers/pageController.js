const TAILWIND_CDN = 'https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css';
const NOTO_SANS_FONT =
  'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;600;700&display=swap';

function withLayoutDefaults(options = {}) {
  return {
    pageTitle: '모시래학사 공간예약 시스템',
    bodyClass: '',
    mainClass: 'container',
    stylesheets: [],
    scripts: [],
    ...options,
  };
}

export function renderHome(req, res) {
  res.render('index', withLayoutDefaults({ pageTitle: '모시래학사 공간예약 시스템' }));
}

export function renderReservationPage(req, res) {
  res.render(
    'pages/reservation',
    withLayoutDefaults({
      pageTitle: '공간 예약',
      stylesheets: [NOTO_SANS_FONT, '/public/css/reservation.css'],
      scripts: ['/public/js/reservation.js'],
    }),
  );
}

export function renderCheckinPage(req, res) {
  res.render(
    'pages/checkin',
    withLayoutDefaults({
      pageTitle: '입ㆍ퇴실 신청',
      stylesheets: [TAILWIND_CDN, NOTO_SANS_FONT],
      scripts: ['/public/js/checkin.js'],
      mainClass: 'page-full',
      bodyClass: 'bg-gray-100',
    }),
  );
}

export function renderOvernightPage(req, res) {
  res.render(
    'pages/overnight',
    withLayoutDefaults({
      pageTitle: '외박 신청',
      stylesheets: [TAILWIND_CDN, NOTO_SANS_FONT],
      scripts: ['/public/js/overnight.js'],
      mainClass: 'page-full',
      bodyClass: 'bg-slate-100',
    }),
  );
}

export function renderApplicationPage(req, res) {
  res.render(
    'pages/application',
    withLayoutDefaults({
      pageTitle: '관생 신청',
      stylesheets: [TAILWIND_CDN, NOTO_SANS_FONT],
      scripts: ['/public/js/application.js'],
      mainClass: 'page-full',
      bodyClass: 'bg-gray-100',
    }),
  );
}

export function renderPointsPage(req, res) {
  res.render(
    'pages/points',
    withLayoutDefaults({
      pageTitle: '상벌점 조회',
      stylesheets: [TAILWIND_CDN, NOTO_SANS_FONT],
      scripts: ['/public/js/points.js'],
      mainClass: 'page-full bg-gray-100',
      bodyClass: 'bg-gray-100',
    }),
  );
}

export function renderMaintenancePage(req, res) {
  res.render(
    'pages/maintenance',
    withLayoutDefaults({
      pageTitle: '민원/수리 신청',
      stylesheets: [TAILWIND_CDN, NOTO_SANS_FONT],
      scripts: ['/public/js/maintenance.js'],
      mainClass: 'page-full',
      bodyClass: 'bg-gray-100',
    }),
  );
}

export function renderAdminReservationsPage(req, res) {
  res.render(
    'admin/reservations',
    withLayoutDefaults({
      pageTitle: '관리자 - 예약 현황',
      stylesheets: [TAILWIND_CDN, NOTO_SANS_FONT],
      scripts: ['/public/js/admin_reservations.js'],
      mainClass: 'page-full bg-slate-100',
      bodyClass: 'bg-slate-100',
    }),
  );
}

export function renderAdminPointsPage(req, res) {
  res.render(
    'admin/points',
    withLayoutDefaults({
      pageTitle: '관리자 - 상벌점 관리',
      stylesheets: [TAILWIND_CDN, NOTO_SANS_FONT],
      scripts: ['/public/js/admin_points.js'],
      mainClass: 'page-full bg-gray-100',
      bodyClass: 'bg-gray-100',
    }),
  );
}

export function renderAdminMaintenancePage(req, res) {
  res.render(
    'admin/maintenance',
    withLayoutDefaults({
      pageTitle: '관리자 - 민원/수리 관리',
      stylesheets: [TAILWIND_CDN, NOTO_SANS_FONT],
      scripts: ['/public/js/admin_maintenance.js'],
      mainClass: 'page-full bg-gray-100',
      bodyClass: 'bg-gray-100',
    }),
  );
}

export function renderLoginPage(req, res) {
  res.render(
    'pages/login',
    withLayoutDefaults({
      pageTitle: '관리자 로그인',
      stylesheets: [TAILWIND_CDN, NOTO_SANS_FONT],
      scripts: ['/public/js/login.js'],
      mainClass: 'page-full bg-gray-50',
      bodyClass: 'bg-gray-50',
    }),
  );
}

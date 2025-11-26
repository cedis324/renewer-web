import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import methodOverride from 'method-override';
import expressLayouts from 'express-ejs-layouts';
import { createSessionMiddleware } from './config/session.js';
import { env } from './config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.join(__dirname, '..');

function charsetAwareHeaders(res, filePath) {
  if (filePath.endsWith('.css')) {
    res.setHeader('Content-Type', 'text/css; charset=utf-8');
  }
  if (filePath.endsWith('.js')) {
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  }
  if (filePath.endsWith('.html')) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
  }
}

export default function createServer({ storageMode = 'memory' } = {}) {
  const app = express();

  app.locals.storageMode = storageMode;

  app.set('view engine', 'ejs');
  app.set('views', path.join(projectRoot, 'views'));
  app.use(expressLayouts);
  app.set('layout', 'layouts/main');
  app.set('layout extractScripts', true);
  app.set('layout extractStyles', true);

  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(compression());
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(methodOverride('_method'));
  app.use(cookieParser());
  app.use(createSessionMiddleware());

  app.use(
    '/public',
    express.static(path.join(projectRoot, 'public'), {
      setHeaders: charsetAwareHeaders,
    }),
  );

  app.use(
    '/assets',
    express.static(path.join(projectRoot, 'assets'), {
      setHeaders: charsetAwareHeaders,
    }),
  );

  app.get('/health', (req, res) => {
    res.json({ status: 'ok', mode: app.locals.storageMode });
  });

  app.get('/', (req, res) => {
    res.render('index', {
      pageTitle: '모시래학사 공간예약 시스템',
    });
  });

  app.use((req, res) => {
    res.status(404).render('errors/404', {
      pageTitle: '페이지를 찾을 수 없습니다',
      path: req.path,
    });
  });

  app.use((err, req, res, _next) => {
    console.error(err);
    res.status(500).render('errors/500', {
      pageTitle: '서버 오류',
      error: env.nodeEnv === 'development' ? err : null,
    });
  });

  return app;
}

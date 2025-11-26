import session from 'express-session';
import MongoStore from 'connect-mongo';
import { env } from './env.js';
import { getConnectionStatus } from './database.js';

export function createSessionMiddleware() {
  const useMongoStore = Boolean(env.mongodbUri) && getConnectionStatus();

  const sessionConfig = {
    secret: env.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: env.nodeEnv === 'production',
      sameSite: env.nodeEnv === 'production' ? 'lax' : 'none',
      maxAge: 1000 * 60 * 60 * 24 * 7,
    },
  };

  if (useMongoStore) {
    sessionConfig.store = MongoStore.create({
      mongoUrl: env.mongodbUri,
      collectionName: 'sessions',
      ttl: 60 * 60 * 24 * 7,
    });
  }

  return session(sessionConfig);
}

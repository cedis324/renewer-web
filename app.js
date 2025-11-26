import { env } from './src/config/env.js';
import { connectDatabase, getConnectionStatus } from './src/config/database.js';
import createServer from './src/server.js';

async function bootstrap() {
  const connectionResult = await connectDatabase();
  const storageMode = getConnectionStatus() ? 'mongo' : 'memory';

  const app = createServer({ storageMode });

  const port = env.port;
  app.listen(port, () => {
    console.log(`🚀 Server listening on http://localhost:${port}`);
    console.log(`📦 Storage mode: ${storageMode} (${connectionResult.message})`);
  });
}

bootstrap().catch((error) => {
  console.error('Failed to bootstrap application', error);
  process.exit(1);
});

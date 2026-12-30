import app from './app.js';
import { env, getJwtSecret } from './config/env.js';

// Fail fast if JWT secret is missing or too weak
getJwtSecret();

app.listen(env.port, () => {
  console.log(`Tripora API server running on http://localhost:${env.port} (${env.nodeEnv})`);
});

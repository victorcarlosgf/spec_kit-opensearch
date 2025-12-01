import express from 'express';
import pinoHttp from 'pino-http';
import dotenv from 'dotenv';
import { router } from './routes';
import swaggerUi from 'swagger-ui-express';
import fs from 'fs';
import yaml from 'js-yaml';
import path from 'path';
import { createOpenSearchClient } from './opensearchClient';
import clientProm from 'prom-client';

dotenv.config();

const app = express();
app.use(express.json());
app.use(pinoHttp());

// Register routes
app.use('/orders', router);

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const client = createOpenSearchClient();
    const health = await client.cluster.health();
    return res.json({ status: 'ok', opensearch: health.body.status });
  } catch (err: any) {
    return res.status(500).json({ status: 'error', error: err.message || String(err) });
  }
});

// Prometheus metrics
const collectDefaultMetrics = clientProm.collectDefaultMetrics;
collectDefaultMetrics({ prefix: 'orders_api_' });

app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', clientProm.register.contentType);
    res.end(await clientProm.register.metrics());
  } catch (err: any) {
    res.status(500).end(err.message || String(err));
  }
});

// Serve OpenAPI docs at /docs
try {
  const specPath = path.join(process.cwd(), 'contracts', 'openapi.yaml');
  if (fs.existsSync(specPath)) {
    const specRaw = fs.readFileSync(specPath, 'utf8');
    const spec = yaml.load(specRaw) as object;
    app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
  } else {
    console.warn('OpenAPI spec not found at', specPath);
  }
} catch (e) {
  console.warn('Failed to load OpenAPI spec for /docs', e);
}

const port = process.env.PORT ? Number(process.env.PORT) : 8000;
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Orders API listening on ${port}`);
});

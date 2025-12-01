import express from 'express';
import clientProm from 'prom-client';

const app = express();
const register = clientProm.register;

// Default metrics with prefix so we can differentiate
clientProm.collectDefaultMetrics({ prefix: 'orders_sync_' });

// Custom metrics
export const indexedCounter = new clientProm.Counter({
  name: 'orders_sync_indexed_total',
  help: 'Total number of orders indexed'
});

export const lastIndexedGauge = new clientProm.Gauge({
  name: 'orders_sync_last_indexed_timestamp',
  help: 'Epoch ms of last indexed order'
});

app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (err: any) {
    res.status(500).end(err.message || String(err));
  }
});

app.get('/health', async (req, res) => {
  res.json({ status: 'ok' });
});

export function startMetricsServer(port = 9091) {
  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Orders-sync metrics server listening on ${port}`);
  });
}

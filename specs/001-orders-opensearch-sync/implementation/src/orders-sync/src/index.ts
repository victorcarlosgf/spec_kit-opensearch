import dotenv from 'dotenv';
import { startSync } from './sync';
import { startMetricsServer } from './metrics';

dotenv.config();

async function main() {
  console.log('Starting orders-sync service');
  // start metrics/health server
  const metricsPort = process.env.METRICS_PORT ? Number(process.env.METRICS_PORT) : 9091;
  startMetricsServer(metricsPort);
  await startSync();
}

main().catch((err) => {
  console.error('Fatal error in orders-sync', err);
  process.exit(1);
});

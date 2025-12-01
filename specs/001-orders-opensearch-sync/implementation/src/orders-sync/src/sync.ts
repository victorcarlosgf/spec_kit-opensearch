import { createPool } from 'mysql2/promise';
import { Client } from '@opensearch-project/opensearch';
import { indexedCounter, lastIndexedGauge } from './metrics';

const MYSQL_HOST = process.env.MYSQL_HOST || 'localhost';
const MYSQL_USER = process.env.MYSQL_USER || 'orders_user';
const MYSQL_PASSWORD = process.env.MYSQL_PASSWORD || 'orders_pass';
const MYSQL_DATABASE = process.env.MYSQL_DATABASE || 'orders';

const OPENSEARCH_HOST = process.env.OPENSEARCH_HOST || 'localhost';
const OPENSEARCH_PORT = process.env.OPENSEARCH_PORT ? Number(process.env.OPENSEARCH_PORT) : 9200;

const pool = createPool({
  host: MYSQL_HOST,
  user: MYSQL_USER,
  password: MYSQL_PASSWORD,
  database: MYSQL_DATABASE,
  waitForConnections: true,
  connectionLimit: 10
});

const osClient = new Client({ node: `http://${OPENSEARCH_HOST}:${OPENSEARCH_PORT}` });

export async function startSync() {
  // Simple polling-based sync: read latest updated_at and fetch newer rows
  let lastSeen = await getLastSynced();
  if (!lastSeen) lastSeen = new Date(0);

  console.log('Initial lastSeen', lastSeen.toISOString());

  while (true) {
    try {
      const [rows]: any = await pool.query(
        'SELECT id, customer_id, total_amount, currency, status, created_at, updated_at, metadata FROM orders WHERE updated_at > ? ORDER BY updated_at ASC LIMIT 500',
        [lastSeen]
      );

      if (rows.length > 0) {
        const bulk: any[] = [];
        for (const r of rows) {
          bulk.push({ index: { _index: 'orders', _id: r.id } });
          bulk.push({
            id: r.id,
            customer_id: r.customer_id,
            total_amount: Number(r.total_amount),
            currency: r.currency,
            status: r.status,
            created_at: r.created_at,
            updated_at: r.updated_at,
            metadata: r.metadata
          });
          lastSeen = new Date(r.updated_at);
        }

        const resp = await osClient.bulk({ refresh: true, body: bulk });
        if (resp.body.errors) {
          console.error('Bulk indexing reported errors', resp.body.items);
        } else {
          await setLastSynced(lastSeen);
          // update metrics
          try {
            indexedCounter.inc(rows.length);
            lastIndexedGauge.set(Number(lastSeen.getTime()));
          } catch (e) {
            // ignore metric errors
          }
          console.log(`Indexed ${rows.length} orders, lastSeen=${lastSeen.toISOString()}`);
        }
      }
    } catch (err: any) {
      console.error('Error during sync cycle', err.message || err);
    }

    // Poll interval
    await new Promise((r) => setTimeout(r, 1000));
  }
}

async function getLastSynced(): Promise<Date | null> {
  try {
    const [rows]: any = await pool.query('SELECT last_updated_at FROM sync_offsets WHERE id = 1');
    if (rows.length === 0) return null;
    return new Date(rows[0].last_updated_at);
  } catch (err) {
    return null;
  }
}

async function setLastSynced(t: Date) {
  try {
    await pool.query('INSERT INTO sync_offsets (id, last_updated_at) VALUES (1, ?) ON DUPLICATE KEY UPDATE last_updated_at = VALUES(last_updated_at)', [t]);
  } catch (err) {
    console.error('Failed to set last synced', err);
  }
}

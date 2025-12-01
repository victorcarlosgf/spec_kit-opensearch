import { Client } from '@opensearch-project/opensearch';

export function createOpenSearchClient() {
  const host = process.env.OPENSEARCH_HOST || 'localhost';
  const port = process.env.OPENSEARCH_PORT ? Number(process.env.OPENSEARCH_PORT) : 9200;
  const node = `http://${host}:${port}`;
  return new Client({ node });
}

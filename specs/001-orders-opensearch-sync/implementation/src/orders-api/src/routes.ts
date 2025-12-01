import { Router, Request, Response } from 'express';
import { createOpenSearchClient } from './opensearchClient';

const client = createOpenSearchClient();
export const router = Router();

router.get('/:id', async (req: Request, res: Response) => {
  const id = req.params.id;
  try {
    const resp = await (client as any).get({ index: 'orders', id });
    if (!resp.body || resp.statusCode === 404) {
      return res.status(404).json({ message: 'Order not found' });
    }
    return res.json(resp.body._source);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || String(err) });
  }
});

router.get('/', async (req: Request, res: Response) => {
  const { customer_id, status, from_date, to_date, size = '20', search_after } = req.query;
  const must: any[] = [];
  if (customer_id) must.push({ term: { customer_id } });
  if (status) must.push({ term: { status } });
  if (from_date || to_date) {
    const range: any = {};
    if (from_date) range.gte = from_date;
    if (to_date) range.lte = to_date;
    must.push({ range: { created_at: range } });
  }

  const body: any = {
    size: Number(size),
    query: must.length ? { bool: { must } } : { match_all: {} },
    sort: [{ created_at: 'desc' }]
  };
  if (search_after) body.search_after = [search_after];

  try {
    const resp = await (client as any).search({ index: 'orders', body });
    const hits = resp.body.hits;
    return res.json({ total: hits.total?.value ?? 0, results: hits.hits.map((h: any) => h._source) });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || String(err) });
  }
});

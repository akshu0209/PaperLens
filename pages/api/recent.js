import { query } from '../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { rows } = await query(
      `SELECT id, status, paper_title, input_type, created_at FROM analyses ORDER BY created_at DESC LIMIT 10`
    );
    return res.status(200).json({ analyses: rows });
  } catch (err) {
    console.error('Recent error:', err);
    return res.status(500).json({ error: 'Failed to fetch recent analyses' });
  }
}

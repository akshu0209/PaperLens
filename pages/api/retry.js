import { query } from '../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { id } = req.body;
  if (!id) return res.status(400).json({ error: 'id is required' });

  try {
    const { rows } = await query(`SELECT status FROM analyses WHERE id = $1`, [id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    if (rows[0].status !== 'failed') return res.status(400).json({ error: 'Can only retry failed analyses' });

    await query(
      `UPDATE analyses SET status = 'pending', error = NULL, updated_at = NOW() WHERE id = $1`,
      [id]
    );

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
    fetch(`${baseUrl}/api/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-internal-key': process.env.INTERNAL_SECRET || 'paperlens-internal' },
      body: JSON.stringify({ analysisId: id }),
    }).catch(console.error);

    return res.status(200).json({ message: 'Retry started', status: 'pending' });
  } catch (err) {
    console.error('Retry error:', err);
    return res.status(500).json({ error: 'Failed to retry' });
  }
}

import { query } from '../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'id is required' });

  try {
    const { rows } = await query(
      `SELECT id, status, paper_title, result, error, created_at, updated_at FROM analyses WHERE id = $1`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    const record = rows[0];
    return res.status(200).json({
      id: record.id,
      status: record.status,
      title: record.paper_title,
      result: record.result,
      error: record.error,
      createdAt: record.created_at,
      updatedAt: record.updated_at,
    });
  } catch (err) {
    console.error('Status check error:', err);
    return res.status(500).json({ error: 'Failed to check status' });
  }
}

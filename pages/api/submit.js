import { query } from '../../lib/db';
import { v4 as uuidv4 } from 'uuid';

export const config = {
  api: { bodyParser: { sizeLimit: '10mb' } },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { inputType, content, title, url, pdfBase64 } = req.body;

    if (!inputType) {
      return res.status(400).json({ error: 'inputType is required' });
    }

    let rawContent = '';
    let paperTitle = title || '';

    if (inputType === 'text') {
      if (!content || content.trim().length < 100) {
        return res.status(400).json({ error: 'Content too short. Please paste at least a paragraph.' });
      }
      rawContent = content.trim();
    } else if (inputType === 'url') {
      if (!url) return res.status(400).json({ error: 'URL is required' });
      rawContent = `URL_FETCH:${url}`;
    } else if (inputType === 'pdf') {
      if (!pdfBase64) return res.status(400).json({ error: 'PDF data is required' });
      rawContent = `PDF_BASE64:${pdfBase64}`;
    } else {
      return res.status(400).json({ error: 'Invalid inputType' });
    }

    // Create analysis record
    const id = uuidv4();
    await query(
      `INSERT INTO analyses (id, status, input_type, paper_title, raw_content) VALUES ($1, $2, $3, $4, $5)`,
      [id, 'pending', inputType, paperTitle, rawContent]
    );

    // Trigger async processing (fire and forget)
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
    fetch(`${baseUrl}/api/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-internal-key': process.env.INTERNAL_SECRET || 'paperlens-internal' },
      body: JSON.stringify({ analysisId: id }),
    }).catch(err => console.error('Failed to trigger processing:', err));

    return res.status(201).json({ analysisId: id, status: 'pending' });
  } catch (err) {
    console.error('Submit error:', err);
    return res.status(500).json({ error: 'Failed to submit paper for analysis' });
  }
}

import { query } from '../../lib/db';
import { analyzeWithClaude, fetchArxivContent } from '../../lib/ai';

export const config = {
  api: { bodyParser: { sizeLimit: '20mb' } },
};

async function extractPdfText(base64Data) {
  // Dynamic import to avoid SSR issues
  const pdfParse = (await import('pdf-parse')).default;
  const buffer = Buffer.from(base64Data, 'base64');
  const data = await pdfParse(buffer);
  return data.text;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Light internal auth
  const internalKey = req.headers['x-internal-key'];
  if (internalKey !== (process.env.INTERNAL_SECRET || 'paperlens-internal')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { analysisId } = req.body;
  if (!analysisId) return res.status(400).json({ error: 'analysisId required' });

  // Acknowledge immediately
  res.status(202).json({ message: 'Processing started' });

  // --- Async processing starts below ---
  try {
    // Mark as processing
    await query(
      `UPDATE analyses SET status = 'processing', updated_at = NOW() WHERE id = $1`,
      [analysisId]
    );

    // Fetch the record
    const { rows } = await query(
      `SELECT * FROM analyses WHERE id = $1`,
      [analysisId]
    );

    if (!rows.length) return;

    const record = rows[0];
    let paperContent = record.raw_content;
    let paperTitle = record.paper_title;

    // Handle URL fetch
    if (paperContent.startsWith('URL_FETCH:')) {
      const url = paperContent.replace('URL_FETCH:', '');
      try {
        const fetched = await fetchArxivContent(url);
        paperContent = fetched.content;
        if (!paperTitle) paperTitle = fetched.title;
      } catch (e) {
        // Try generic fetch
        const res2 = await fetch(url, { headers: { 'User-Agent': 'PaperLens/1.0' } });
        const html = await res2.text();
        // Strip HTML tags
        paperContent = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 8000);
      }
    }

    // Handle PDF
    if (paperContent.startsWith('PDF_BASE64:')) {
      const base64 = paperContent.replace('PDF_BASE64:', '');
      try {
        paperContent = await extractPdfText(base64);
      } catch (e) {
        throw new Error('Failed to extract text from PDF: ' + e.message);
      }
    }

    if (!paperContent || paperContent.length < 50) {
      throw new Error('Could not extract meaningful content from the provided input');
    }

    // Run AI analysis
    const result = await analyzeWithClaude(paperContent, paperTitle);

    // Store result
    await query(
      `UPDATE analyses SET status = 'completed', result = $1, paper_title = $2, updated_at = NOW() WHERE id = $3`,
      [JSON.stringify(result), result.title || paperTitle, analysisId]
    );

  } catch (err) {
    console.error('Processing error for', analysisId, err);
    await query(
      `UPDATE analyses SET status = 'failed', error = $1, updated_at = NOW() WHERE id = $2`,
      [err.message || 'Unknown error', analysisId]
    ).catch(() => {});
  }
}

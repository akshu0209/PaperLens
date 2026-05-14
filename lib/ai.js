const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

export const ANALYSIS_PROMPT = `You are PaperLens AI, an expert at analyzing and explaining academic research papers in a clear, visual, and beginner-friendly way.

Analyze the provided research paper content and return a structured JSON response ONLY (no markdown, no preamble, no backticks, pure JSON object).

The JSON must follow this exact structure:
{
  "title": "Full paper title",
  "category": "Field category (e.g., Machine Learning, Neuroscience, Physics)",
  "difficulty": "Beginner | Intermediate | Advanced",
  "oneLiner": "One sentence that captures the entire paper",
  "problemSolved": "2-3 sentences: what problem this paper addresses",
  "methodUsed": "2-3 sentences: the core method or approach",
  "abstract": "A clean 3-4 sentence summary of the paper",
  "keyConcepts": [
    {"term": "Concept Name", "definition": "Brief 1-sentence definition"},
    {"term": "Concept Name", "definition": "Brief 1-sentence definition"},
    {"term": "Concept Name", "definition": "Brief 1-sentence definition"},
    {"term": "Concept Name", "definition": "Brief 1-sentence definition"},
    {"term": "Concept Name", "definition": "Brief 1-sentence definition"}
  ],
  "mathSection": {
    "hasEquations": true,
    "mainEquation": "LaTeX equation string or null",
    "equationName": "Name of the equation",
    "whatItMeans": "Plain English meaning",
    "symbolExplanations": [
      {"symbol": "x", "meaning": "what x means"}
    ],
    "stepByStep": [
      "Step 1: explanation",
      "Step 2: explanation"
    ],
    "simpleExplanation": "One analogy for a 10-year-old"
  },
  "mindMap": {
    "root": "Short title max 3 words",
    "branches": [
      {"label": "Problem", "color": "#6366f1", "children": ["child1", "child2"]},
      {"label": "Method", "color": "#34d399", "children": ["child1", "child2"]},
      {"label": "Results", "color": "#fbbf24", "children": ["child1", "child2"]},
      {"label": "Impact", "color": "#fb7185", "children": ["child1", "child2"]}
    ]
  },
  "learningCards": [
    {"question": "What problem does this paper solve?", "answer": "answer here", "icon": "target", "color": "#6366f1"},
    {"question": "What is the main idea?", "answer": "answer here", "icon": "lightbulb", "color": "#fbbf24"},
    {"question": "Why does the method work?", "answer": "answer here", "icon": "zap", "color": "#34d399"},
    {"question": "Where can this be applied?", "answer": "answer here", "icon": "globe", "color": "#c084fc"},
    {"question": "What should I learn next?", "answer": "answer here", "icon": "book", "color": "#fb7185"}
  ],
  "relatedTopics": [
    {"topic": "Topic Name", "description": "why related"},
    {"topic": "Topic Name", "description": "why related"},
    {"topic": "Topic Name", "description": "why related"}
  ]
}

CRITICAL: Return ONLY valid JSON. Start with { end with }. No markdown, no backticks, no extra text.`;

export async function analyzeWithGemini(paperContent, paperTitle) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set in .env.local');

  const userMessage = paperTitle
    ? `Paper Title: ${paperTitle}\n\nPaper Content:\n${paperContent.slice(0, 12000)}`
    : `Paper Content:\n${paperContent.slice(0, 12000)}`;

  const url = `${GEMINI_API_URL}?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: ANALYSIS_PROMPT + '\n\n' + userMessage }] }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 4000,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Gemini API error: ${response.status} - ${err}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

  if (!text) throw new Error('Empty response from Gemini API');

  const clean = text.replace(/```json\n?|```\n?/g, '').trim();

  try {
    return JSON.parse(clean);
  } catch (e) {
    const match = clean.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Failed to parse Gemini response as JSON');
  }
}

export async function fetchArxivContent(url) {
  const arxivId = url.match(/arxiv\.org\/(?:abs|pdf)\/([^\s?#]+)/)?.[1];
  if (!arxivId) throw new Error('Invalid arXiv URL. Use format: https://arxiv.org/abs/XXXX.XXXXX');

  const cleanId = arxivId.replace('.pdf', '');
  const res = await fetch(`https://export.arxiv.org/abs/${cleanId}`, {
    headers: { 'User-Agent': 'PaperLens/1.0' },
  });

  if (!res.ok) throw new Error(`Could not fetch arXiv page: ${res.status}`);
  const html = await res.text();

  const titleMatch = html.match(/class="title[^"]*"[^>]*>[\s\S]*?<span[^>]*>([\s\S]*?)<\/span>/);
  const abstractMatch = html.match(/class="abstract[^"]*"[^>]*>[\s\S]*?Abstract:<\/span>([\s\S]*?)<\/blockquote>/);

  const title = titleMatch?.[1]?.replace(/<[^>]+>/g, '').trim() || `arXiv:${cleanId}`;
  const abstract = abstractMatch?.[1]?.replace(/<[^>]+>/g, '').trim() || '';

  if (!abstract) throw new Error('Could not extract abstract. Try pasting the text instead.');

  return { title, content: abstract, sourceUrl: url };
}

// Alias so process.js works without changes
export const analyzeWithClaude = analyzeWithGemini;
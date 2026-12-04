import express from 'express';
import fetch from 'node-fetch';

const router = express.Router();

const ACTION_PROMPTS = {
  explain_english: (text) => `Explain the following in simple English suitable for a competitive exam student:\n\n${text}`,
  explain_kannada: (text) => `Explain the following content in Kannada language (ಕನ್ನಡದಲ್ಲಿ ವಿವರಿಸಿ):\n\n${text}`,
  give_example: (text) => `Give a real-world example to illustrate:\n\n${text}`,
  summarise_points: (text) => `Summarise the following into exactly 5 key bullet points for exam revision:\n\n${text}`,
  short_notes: (text) => `Convert the following into concise short notes format with headings and bullet points:\n\n${text}`,
  kas_relevance: (text) => `Explain the relevance of the following topic to the KAS (Karnataka Administrative Service) exam syllabus and likely question patterns:\n\n${text}`,
};

router.post('/', async (req, res) => {
  const { text, action } = req.body;
  const apiKey = req.headers['x-api-key'] || process.env.CLAUDE_API_KEY;

  if (!apiKey) {
    return res.status(400).json({ error: 'API key not configured. Add it in Settings.' });
  }

  if (!text || !action) {
    return res.status(400).json({ error: 'text and action are required' });
  }

  const promptFn = ACTION_PROMPTS[action];
  if (!promptFn) {
    return res.status(400).json({ error: `Unknown action: ${action}` });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-5-5',
        max_tokens: 1024,
        messages: [{ role: 'user', content: promptFn(text) }],
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      return res.status(response.status).json({ error: err.error?.message || 'Claude API error' });
    }

    const data = await response.json();
    res.json({ result: data.content[0].text });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

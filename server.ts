import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '1mb' }));

  // Initialize Gemini AI Client
  const getGenAI = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return null;
    }
    return new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // API Route: Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', hasGeminiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  // API Route: AI Coach Move Analysis / Hint
  app.post('/api/gemini/coach', async (req, res) => {
    try {
      const { fen, moveHistory, mode, question } = req.body;
      const ai = getGenAI();

      if (!ai) {
        return res.status(500).json({
          error: 'Gemini API key is not configured in server environment.',
        });
      }

      const prompt = `
You are an expert, encouraging Grandmaster Chess Coach teaching a beginner or intermediate player.
Current Board Position FEN: "${fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'}"
Recent Moves History: ${JSON.stringify(moveHistory || [])}
User Context / Question: ${question || 'Analyze the position and give me advice.'}

Provide a concise, highly insightful evaluation in JSON format with:
1. "evaluation": A friendly 1-2 sentence overview of who has the advantage and why.
2. "bestMoveSan": Suggested next move in standard notation (e.g. "Nf3" or "e4") or null.
3. "explanation": Clear, beginner-friendly explanation of the tactical or strategic reason for this move or position.
4. "tacticalNote": An encouraging tip (e.g., "Watch out for open diagonals!" or "Control the center!").

Format your response as raw JSON without markdown backticks if possible, or standard clean JSON.
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          temperature: 0.7,
          responseMimeType: 'application/json',
        },
      });

      const text = response.text || '{}';
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = {
          evaluation: 'Position is balanced.',
          explanation: text,
          tacticalNote: 'Keep developing your pieces and control the center!',
        };
      }

      return res.json({ success: true, advice: parsed });
    } catch (err: unknown) {
      console.error('Error calling Gemini Coach API:', err);
      return res.status(500).json({
        error: 'Failed to generate coach response',
        details: err instanceof Error ? err.message : String(err),
      });
    }
  });

  // API Route: Post-game analysis
  app.post('/api/gemini/analyze-game', async (req, res) => {
    try {
      const { pgn, result, pgnMoves } = req.body;
      const ai = getGenAI();

      if (!ai) {
        return res.status(500).json({
          error: 'Gemini API key is not configured.',
        });
      }

      const prompt = `
You are a Chess Master reviewing a completed match.
Game Result: ${result || 'Game Finished'}
Move Sequence: ${JSON.stringify(pgnMoves || [])}

Provide a short, constructive 3-bullet match summary:
1. Key strength in player's play
2. Turning point or mistake to learn from
3. One key practice tip for next game.

Return as JSON object with key "summaryPoints": string[].
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const text = response.text || '{}';
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = { summaryPoints: ['Great effort!', 'Focus on piece activity.', 'Control the center early.'] };
      }

      return res.json({ success: true, summary: parsed });
    } catch (err: unknown) {
      console.error('Error in post-game analysis:', err);
      return res.status(500).json({ error: 'Failed to analyze game' });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

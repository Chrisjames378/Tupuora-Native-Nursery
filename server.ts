import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const DATA_DIR = path.resolve(__dirname, '.data');
const WORKSPACE_FILE = path.join(DATA_DIR, 'nursery-workspace.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({ apiKey });
}

interface ExtractedInteraction {
  id: string;
  outputText: string;
  thoughts: string[];
  usage?: unknown;
}

function extractInteractionDetails(interaction: {
  id?: string;
  output_text?: string | null;
  usage?: unknown;
  steps?: Array<{
    type?: string;
    content?: Array<{ type?: string; text?: string }>;
    summary?: Array<{ type?: string; text?: string }>;
  }>;
}): ExtractedInteraction {
  const thoughts: string[] = [];
  let combinedOutput = '';

  if (Array.isArray(interaction.steps)) {
    for (const step of interaction.steps) {
      if (step.type === 'thought' && Array.isArray(step.summary)) {
        const thoughtText = step.summary
          .map((part) => part.text || '')
          .join('')
          .trim();
        if (thoughtText) thoughts.push(thoughtText);
      }
      if (step.type === 'model_output' && Array.isArray(step.content)) {
        for (const c of step.content) {
          if (c.type === 'text' && c.text) {
            combinedOutput += c.text;
          }
        }
      }
    }
  }

  return {
    id: interaction.id || '',
    outputText: (combinedOutput || interaction.output_text || '').trim(),
    thoughts,
    usage: interaction.usage,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
      model: 'gemini-4-hydrogen',
    });
  });

  app.get('/api/workspace', (_req, res) => {
    try {
      ensureDataDir();
      if (!fs.existsSync(WORKSPACE_FILE)) {
        res.json({ exists: false, state: null });
        return;
      }
      const raw = fs.readFileSync(WORKSPACE_FILE, 'utf-8');
      res.json({ exists: true, state: JSON.parse(raw) });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message || 'Failed to read workspace store.' });
    }
  });

  app.put('/api/workspace', (req, res) => {
    try {
      const payload = req.body?.state;
      if (!payload || typeof payload !== 'object') {
        res.status(400).json({ error: 'Invalid workspace payload.' });
        return;
      }
      ensureDataDir();
      fs.writeFileSync(WORKSPACE_FILE, JSON.stringify(payload, null, 2), 'utf-8');
      res.json({ ok: true, savedAt: new Date().toISOString() });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message || 'Failed to persist workspace store.' });
    }
  });

  app.post('/api/swarm/ask', async (req, res) => {
    try {
      const { prompt, contextSummary, previousInteractionId } = req.body || {};
      if (!prompt || typeof prompt !== 'string') {
        res.status(400).json({ error: 'Prompt is required.' });
        return;
      }

      const ai = getGenAIClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `Nursery Workspace Snapshot:\n${JSON.stringify(contextSummary || {}, null, 2)}\n\nOperator Question:\n${prompt}`,
        ...(previousInteractionId ? { previous_interaction_id: String(previousInteractionId) } : {}),
        system_instruction:
          'You are the 24/7 Hybrid AI Nursery & WINZ Operations Swarm for Tupuora Native Nursery in Pukekohe, Aotearoa New Zealand. ' +
          'Be practical, concise, and grounded strictly in the provided nursery snapshot. Cover WINZ Self-Employment Start-Up rules ($10,000 NZD cap, weekly drawings, 12-20 week viability), ' +
          'Southern Hemisphere NZ native seed/cutting windows, low-phosphorus custom potting mix (25% compost, 15% worm castings, 40% bark fines, 20% pumice/fret), ' +
          '100% natural botanical/biological IPM (zero synthetic insecticides/fungicides), road verge <600mm sightline compliance, and Auckland Council / Trade Me / Market sales.',
        generation_config: {
          thinking_level: 'high',
        },
      });

      const details = extractInteractionDetails(interaction);
      res.json(details);
    } catch (err) {
      const message = (err as Error).message || 'Swarm interaction failed.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/swarm/audit', async (req, res) => {
    try {
      const { contextSummary } = req.body || {};
      const ai = getGenAIClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `Run a full 6-agent operational & WINZ audit on this nursery workspace snapshot:\n${JSON.stringify(contextSummary || {}, null, 2)}`,
        system_instruction:
          'You coordinate 6 specialist nursery agents in Aotearoa New Zealand: WINZ $10k & Drawings Agent, Seed & Cutting Window Agent, ' +
          'Worm Farm & Substrate Agent, Natural IPM & Biosecurity Agent, Channel & Pricing Agent, and Weather & Polar Pass Agent. ' +
          'Return crisp, actionable JSON grounded in the actual numbers provided.',
        generation_config: {
          thinking_level: 'high',
        },
        response_format: {
          type: Type.OBJECT,
          properties: {
            executiveHeadline: { type: Type.STRING },
            priorityActions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            agentReports: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  agent: { type: Type.STRING },
                  statusLabel: { type: Type.STRING },
                  finding: { type: Type.STRING },
                  nextAction: { type: Type.STRING },
                },
                required: ['agent', 'statusLabel', 'finding', 'nextAction'],
              },
            },
          },
          required: ['executiveHeadline', 'priorityActions', 'agentReports'],
        },
      });

      const details = extractInteractionDetails(interaction);
      const parsed = JSON.parse(details.outputText);
      res.json({
        interactionId: details.id,
        thoughts: details.thoughts,
        audit: parsed,
      });
    } catch (err) {
      const message = (err as Error).message || 'Swarm audit failed.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/swarm/draft-winz', async (req, res) => {
    try {
      const { business, budgetItems, stock, sales } = req.body || {};
      const ai = getGenAIClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `Draft or upgrade the 3 WINZ Self-Employment Start-Up Plan sections using this live nursery data:\n${JSON.stringify({ business, budgetItems, stock, sales }, null, 2)}`,
        system_instruction:
          'Write clear, persuasive, practical New Zealand English prose tailored for a Work and Income NZ (WINZ) Case Manager reviewing a $10,000 Self-Employment Start-Up Grant application. ' +
          'Keep each section concise (3-5 sentences), grounded in the exact equipment, channels, eco-sourced native species, worm farm circularity, and weekly drawings target.',
        generation_config: {
          thinking_level: 'high',
        },
        response_format: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            productionModel: { type: Type.STRING },
            marketPlan: { type: Type.STRING },
          },
          required: ['summary', 'productionModel', 'marketPlan'],
        },
      });

      const details = extractInteractionDetails(interaction);
      const parsed = JSON.parse(details.outputText);
      res.json({
        interactionId: details.id,
        thoughts: details.thoughts,
        draft: parsed,
      });
    } catch (err) {
      const message = (err as Error).message || 'WINZ plan drafting failed.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tupuora Native Nursery OS running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

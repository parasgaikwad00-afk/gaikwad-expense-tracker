import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

const ALLOWED_AUDIO_MIME_TYPES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
  'audio/aac',
  'audio/x-m4a',
]);

const VALID_CATEGORIES = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Bills & Utilities',
  'Health & Fitness',
  'Entertainment',
  'Education',
  'Income / Salary',
];

const VALID_PAYMENT_METHODS = [
  'Card',
  'Digital Wallet / UPI',
  'Cash',
  'Bank Transfer',
];

const VALID_CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'SGD', 'AED'];

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '8mb' }));
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
    return next(err);
  });

  app.post('/api/parse-entry', async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'AI parsing requires a Gemini API key in Settings > Secrets.',
        });
      }

      const body = req.body as {
        text?: unknown;
        image?: { mimeType?: unknown; data?: unknown };
        audio?: { mimeType?: unknown; data?: unknown };
        defaultCurrency?: unknown;
        todayISO?: unknown;
      };

      const rawText = typeof body.text === 'string' ? body.text.trim().slice(0, 1500) : '';
      const defaultCurrency =
        typeof body.defaultCurrency === 'string' && VALID_CURRENCIES.includes(body.defaultCurrency)
          ? body.defaultCurrency
          : 'INR';
      const todayISO =
        typeof body.todayISO === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.todayISO)
          ? body.todayISO
          : new Date().toISOString().slice(0, 10);

      const hasImage =
        body.image &&
        typeof body.image === 'object' &&
        typeof body.image.mimeType === 'string' &&
        typeof body.image.data === 'string' &&
        body.image.data.length > 0;

      const hasAudio =
        body.audio &&
        typeof body.audio === 'object' &&
        typeof body.audio.mimeType === 'string' &&
        typeof body.audio.data === 'string' &&
        body.audio.data.length > 0;

      if (!rawText && !hasImage && !hasAudio) {
        return res.status(400).json({
          error: 'Provide an expense note, voice recording, SMS alert, or receipt photo to extract.',
        });
      }

      const parts: Array<
        | { text: string }
        | { inlineData: { mimeType: string; data: string } }
      > = [];

      if (hasImage && body.image) {
        const mimeType = String(body.image.mimeType).split(';')[0].trim().toLowerCase();
        const base64Data = String(body.image.data);
        if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
          return res.status(400).json({
            error: 'Unsupported image format. Please upload a PNG, JPG, or WebP receipt.',
          });
        }
        if (base64Data.length > 7_000_000) {
          return res.status(400).json({
            error: 'Receipt image is too large. Please keep it under 5 MB.',
          });
        }
        parts.push({
          inlineData: {
            mimeType,
            data: base64Data,
          },
        });
      }

      if (hasAudio && body.audio) {
        const normalizedAudioMime = String(body.audio.mimeType)
          .split(';')[0]
          .trim()
          .toLowerCase();
        const base64Audio = String(body.audio.data);
        if (!ALLOWED_AUDIO_MIME_TYPES.has(normalizedAudioMime)) {
          return res.status(400).json({
            error: 'Unsupported voice recording format. Please try recording again or typing your note.',
          });
        }
        if (base64Audio.length > 7_000_000) {
          return res.status(400).json({
            error: 'Voice recording is too long. Please keep voice notes under 60 seconds.',
          });
        }
        parts.push({
          inlineData: {
            mimeType: normalizedAudioMime,
            data: base64Audio,
          },
        });
      }

      const promptText = [
        `Extract transaction details from the user input${hasImage ? ', receipt image,' : ''}${hasAudio ? ' and/or voice recording' : ''}.`,
        `Today's date is ${todayISO}. Default currency if not specified is ${defaultCurrency}.`,
        `Categories allowed: ${VALID_CATEGORIES.join(', ')}.`,
        `Payment methods allowed: ${VALID_PAYMENT_METHODS.join(', ')}.`,
        `If the input mentions UPI, GPay, PhonePe, Paytm, or digital wallet, map paymentMethod to "Digital Wallet / UPI".`,
        `If it mentions credit/debit card or POS swipe, map paymentMethod to "Card".`,
        `If it mentions salary, refund, cashback, or received credit, set type to "income" and category to "Income / Salary" if applicable.`,
        rawText
          ? `User input:\n"""${rawText}"""`
          : hasAudio
            ? 'Transcribe the spoken expense or income note and extract the merchant/title, amount, category, payment method, and date.'
            : 'Extract the total paid, merchant name, date, and category from the receipt.',
      ].join('\n');

      parts.push({ text: promptText });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction:
            'You are a precise personal finance parser. Extract exactly one structured transaction matching the JSON schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Short merchant or expense title' },
              amount: { type: Type.NUMBER, description: 'Positive numeric total amount' },
              currencyCode: {
                type: Type.STRING,
                description: `One of: ${VALID_CURRENCIES.join(', ')}`,
              },
              type: {
                type: Type.STRING,
                description: 'Either "expense" or "income"',
              },
              category: {
                type: Type.STRING,
                description: `One of: ${VALID_CATEGORIES.join(', ')}`,
              },
              paymentMethod: {
                type: Type.STRING,
                description: `One of: ${VALID_PAYMENT_METHODS.join(', ')}`,
              },
              date: {
                type: Type.STRING,
                description: 'Date in YYYY-MM-DD format',
              },
              notes: {
                type: Type.STRING,
                description: 'Optional concise details such as items or reference',
              },
            },
            required: ['title', 'amount', 'type', 'category', 'paymentMethod', 'date'],
          },
        },
      });

      const rawJson = (response.text ?? '').trim();
      if (!rawJson) {
        return res.status(502).json({
          error: 'Could not extract details from this input. Try adding a clearer description.',
        });
      }

      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      const title =
        typeof parsed.title === 'string' && parsed.title.trim()
          ? parsed.title.trim().slice(0, 80)
          : 'Parsed Expense';
      const amount = Number(parsed.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        return res.status(422).json({
          error: 'Could not detect a valid positive amount. Please enter or adjust the amount manually.',
        });
      }

      const currencyCode =
        typeof parsed.currencyCode === 'string' && VALID_CURRENCIES.includes(parsed.currencyCode)
          ? parsed.currencyCode
          : defaultCurrency;
      const type = parsed.type === 'income' ? 'income' : 'expense';
      const category =
        typeof parsed.category === 'string' && VALID_CATEGORIES.includes(parsed.category)
          ? parsed.category
          : type === 'income'
            ? 'Income / Salary'
            : 'Food & Dining';
      const paymentMethod =
        typeof parsed.paymentMethod === 'string' &&
        VALID_PAYMENT_METHODS.includes(parsed.paymentMethod)
          ? parsed.paymentMethod
          : 'Digital Wallet / UPI';
      const date =
        typeof parsed.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date)
          ? parsed.date
          : todayISO;
      const notes = typeof parsed.notes === 'string' ? parsed.notes.trim().slice(0, 200) : '';

      return res.json({
        title,
        amount,
        currencyCode,
        type,
        category,
        paymentMethod,
        date,
        notes,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to parse entry.';
      console.error('Error in /api/parse-entry:', msg);
      return res.status(500).json({
        error: 'Unable to parse transaction right now. Please try again or enter details manually.',
      });
    }
  });

  app.post('/api/financial-insights', async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'AI financial insights require a Gemini API key in Settings > Secrets.',
        });
      }

      const body = req.body as {
        monthKey?: unknown;
        monthLabel?: unknown;
        currency?: unknown;
        monthlyBudget?: unknown;
        totalExpenses?: unknown;
        totalIncome?: unknown;
        netCashflow?: unknown;
        savingsRatePercent?: unknown;
        remainingBudget?: unknown;
        dailySafeSpend?: unknown;
        budgetUsagePercent?: unknown;
        categories?: unknown;
        topExpenses?: unknown;
        recurringBillsCount?: unknown;
        recurringBillsTotal?: unknown;
      };

      const monthKey = typeof body.monthKey === 'string' ? body.monthKey : 'Selected Month';
      const monthLabel = typeof body.monthLabel === 'string' ? body.monthLabel : monthKey;
      const currency = typeof body.currency === 'string' ? body.currency : 'INR';
      const monthlyBudget = Number(body.monthlyBudget) || 0;
      const totalExpenses = Number(body.totalExpenses) || 0;
      const totalIncome = Number(body.totalIncome) || 0;
      const netCashflow = Number(body.netCashflow) || 0;
      const savingsRatePercent = Number(body.savingsRatePercent) || 0;
      const remainingBudget = Number(body.remainingBudget) || 0;
      const dailySafeSpend = Number(body.dailySafeSpend) || 0;
      const budgetUsagePercent = Number(body.budgetUsagePercent) || 0;
      const recurringBillsCount = Number(body.recurringBillsCount) || 0;
      const recurringBillsTotal = Number(body.recurringBillsTotal) || 0;

      const categories = Array.isArray(body.categories) ? body.categories.slice(0, 10) : [];
      const topExpenses = Array.isArray(body.topExpenses) ? body.topExpenses.slice(0, 10) : [];

      const promptData = {
        month: monthLabel,
        currency,
        financialOverview: {
          monthlyBudget,
          totalExpenses,
          totalIncome,
          netCashflow,
          savingsRatePercent: `${savingsRatePercent}%`,
          remainingBudget,
          budgetUsagePercent: `${budgetUsagePercent}%`,
          dailySafeSpendPace: `${currency} ${dailySafeSpend}/day`,
          recurringCommitments: {
            activeBillsCount: recurringBillsCount,
            monthlyTotal: recurringBillsTotal,
          },
        },
        categoryBreakdown: categories,
        topDiscretionaryAndFixedExpenses: topExpenses,
      };

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [
          {
            text: `Analyze the user's monthly spending habits and cashflow for ${monthLabel}. Provide a comprehensive financial health evaluation and personalized, high-impact saving recommendations based directly on these numbers:\n\n${JSON.stringify(promptData, null, 2)}`,
          },
        ],
        config: {
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
          systemInstruction:
            'You are a senior fintech analyst and wealth advisor. Evaluate the user\'s monthly cashflow metrics, spending habits, and recurring bills. Generate an honest, quantitative financial health score (1-100), key strengths, specific risk areas or spending leaks, and realistic saving recommendations. Be constructive and specific.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              healthScore: {
                type: Type.INTEGER,
                description: 'Financial health score between 1 and 100 based on cashflow, budget discipline, and savings rate',
              },
              healthStatus: {
                type: Type.STRING,
                description: 'One of: "Excellent", "Good", "Fair", "Needs Attention"',
              },
              headline: {
                type: Type.STRING,
                description: 'A sharp, 1-sentence analytical headline summarizing their monthly financial habits',
              },
              summary: {
                type: Type.STRING,
                description: 'A 2-3 sentence executive summary explaining cashflow pacing, discretionary leaks, and savings status',
              },
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2-3 distinct positive financial habits demonstrated this month',
              },
              riskAreas: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '1-3 vulnerabilities or spending leaks to monitor',
              },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: 'Actionable recommendation title' },
                    potentialSavings: { type: Type.STRING, description: 'Estimated savings amount with currency symbol or percentage' },
                    category: { type: Type.STRING, description: 'Target category' },
                    action: { type: Type.STRING, description: 'Specific, concrete guidance for execution' },
                    impact: { type: Type.STRING, description: 'One of: "High", "Medium", "Quick Win"' },
                  },
                  required: ['title', 'potentialSavings', 'category', 'action', 'impact'],
                },
                description: '3-4 tailored saving recommendations',
              },
              keyMetricTakeaway: {
                type: Type.STRING,
                description: 'One key takeaway advising on safe daily pacing or long-term goals',
              },
            },
            required: [
              'healthScore',
              'healthStatus',
              'headline',
              'summary',
              'strengths',
              'riskAreas',
              'recommendations',
              'keyMetricTakeaway',
            ],
          },
        },
      });

      const rawJson = (response.text ?? '').trim();
      if (!rawJson) {
        return res.status(502).json({
          error: 'AI did not return a response. Please try analyzing again.',
        });
      }

      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      return res.json({
        ...parsed,
        monthKey,
        analyzedAt: Date.now(),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate financial insights.';
      console.error('Error in /api/financial-insights:', msg);
      return res.status(500).json({
        error: 'Unable to analyze monthly habits right now. Please try again in a moment.',
      });
    }
  });


  const httpServer = http.createServer(app);

  app.get('/sitemap.xml', (_req: Request, res: Response) => {
    const sitemapPath = path.resolve(__dirname, 'public', 'sitemap.xml');
    const distSitemap = path.resolve(__dirname, 'dist', 'sitemap.xml');
    const target = fs.existsSync(distSitemap) ? distSitemap : sitemapPath;
    if (fs.existsSync(target)) {
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.sendFile(target);
    } else {
      res.status(404).send('Sitemap not found');
    }
  });

  app.get('/robots.txt', (_req: Request, res: Response) => {
    const robotsPath = path.resolve(__dirname, 'public', 'robots.txt');
    const distRobots = path.resolve(__dirname, 'dist', 'robots.txt');
    const target = fs.existsSync(distRobots) ? distRobots : robotsPath;
    if (fs.existsSync(target)) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.sendFile(target);
    } else {
      res.status(404).send('Robots not found');
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: ['.run.app', 'localhost', '127.0.0.1'],
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
        ws: { server: httpServer },
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();

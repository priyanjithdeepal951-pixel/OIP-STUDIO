import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  validateQuoteForm,
  hasValidationErrors,
  generateQuoteReference,
} from './src/utils/validation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface StoredQuoteRecord {
  referenceCode: string;
  fullName: string;
  email: string;
  company: string;
  projectBrief: string;
  attachedEstimateSummary?: string;
  submittedAt: string;
}

const recentQuotes: StoredQuoteRecord[] = [];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '100kb' }));

  app.post('/api/quotes', (req, res) => {
    const body = req.body ?? {};
    const fullName = typeof body.fullName === 'string' ? body.fullName : '';
    const email = typeof body.email === 'string' ? body.email : '';
    const company = typeof body.company === 'string' ? body.company : '';
    const projectBrief = typeof body.projectBrief === 'string' ? body.projectBrief : '';
    const attachedEstimateSummary =
      typeof body.attachedEstimateSummary === 'string'
        ? body.attachedEstimateSummary.slice(0, 500)
        : undefined;

    const errors = validateQuoteForm({ fullName, email, company, projectBrief });
    if (hasValidationErrors(errors)) {
      res.status(400).json({
        ok: false,
        message: 'Please correct the highlighted form fields.',
        errors,
      });
      return;
    }

    const record: StoredQuoteRecord = {
      referenceCode: generateQuoteReference(),
      fullName: fullName.trim(),
      email: email.trim(),
      company: company.trim(),
      projectBrief: projectBrief.trim(),
      attachedEstimateSummary,
      submittedAt: new Date().toISOString(),
    };

    recentQuotes.unshift(record);
    if (recentQuotes.length > 50) {
      recentQuotes.pop();
    }

    res.status(201).json({
      ok: true,
      receipt: record,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OIP STUDIO server listening on http://localhost:${PORT}`);
  });
}

startServer();

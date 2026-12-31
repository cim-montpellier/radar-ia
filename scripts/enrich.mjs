import { GoogleGenAI } from '@google/genai';

const MODEL_CASCADE = [
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
];

export const DEFAULT_BATCH_SIZE = 25;

function fallbackItem(item) {
  return {
    ...item,
    shortDescription: (item.shortDescription || item.shortDescriptionEn || item.title).slice(0, 200),
    shortDescriptionEn: (item.shortDescriptionEn || item.shortDescription || item.title).slice(0, 200),
  };
}

async function callGeminiCascade(ai, prompt) {
  let lastError;
  for (const model of MODEL_CASCADE) {
    try {
      const interaction = await ai.interactions.create({
        model,
        input: prompt,
        system_instruction:
          'Tu es un éditeur technique concis. Réponds uniquement en JSON valide respectant le schéma, sans markdown.',
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              shortDescription: { type: 'string' },
              shortDescriptionEn: { type: 'string' },
            },
            required: ['shortDescription', 'shortDescriptionEn'],
          },
        },
        store: false,
      });

      const raw = interaction.output_text?.trim();
      if (!raw) throw new Error(`Empty response from ${model}`);
      return { parsed: JSON.parse(raw), model };
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('All Gemini models failed');
}

export async function enrichProjects(items, options = {}) {
  const apiKey = process.env.GEMINI_API_KEY;
  const maxItems = options.batchSize ?? DEFAULT_BATCH_SIZE;

  if (!apiKey) {
    return {
      mode: 'deterministic',
      modelUsed: null,
      batchSize: maxItems,
      items: items.map(fallbackItem),
    };
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const output = [];
  let modelUsed = null;

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    if (i >= maxItems) {
      output.push(fallbackItem(item));
      continue;
    }
    const prompt = [
      `Titre: ${item.title}`,
      `Modèle: ${item.primaryModel}`,
      `Description actuelle: ${item.shortDescriptionEn || item.shortDescription || ''}`,
      'Écris 2 courtes phrases claires en français (max 165 caractères) et équivalent anglais (max 165 caractères).',
    ].join('\n');
    try {
      const { parsed, model } = await callGeminiCascade(ai, prompt);
      modelUsed = model;
      output.push({
        ...item,
        shortDescription: String(parsed.shortDescription || item.shortDescription).slice(0, 200),
        shortDescriptionEn: String(parsed.shortDescriptionEn || item.shortDescriptionEn).slice(0, 200),
      });
    } catch {
      output.push(fallbackItem(item));
    }
  }

  return {
    mode: modelUsed ? 'gemini' : 'deterministic',
    modelUsed,
    batchSize: maxItems,
    items: output,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('Run `npm run data:build` to execute the full 9-source pipeline.');
}

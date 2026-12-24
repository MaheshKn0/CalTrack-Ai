import { fetchJson, NetworkError } from '@/services/http';

import { ASSISTANT_SYSTEM_PROMPT, FOOD_PHOTO_PROMPT, FOOD_PHOTO_SCHEMA, LABEL_PROMPT, LABEL_SCHEMA } from './prompts';
import {
  AiError,
  type AiProvider,
  type ChatTurn,
  foodPhotoResultSchema,
  type ImageInput,
  nutritionLabelSchema,
} from './types';

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const API_REVISION = '2026-05-20';

type InputPart = { type: 'text'; text: string } | { type: 'image'; data: string; mime_type: string };

interface InteractionResponse {
  output_text?: string;
  steps?: { type?: string; content?: { type?: string; text?: string }[] }[];
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  error?: { message?: string; status?: string };
}

function extractText(data: InteractionResponse | null): string | null {
  if (!data) return null;
  if (typeof data.output_text === 'string' && data.output_text) return data.output_text;
  const fromSteps = (data.steps ?? [])
    .filter((s) => s.type === 'model_output')
    .flatMap((s) => s.content ?? [])
    .filter((c) => c.type === 'text' && typeof c.text === 'string')
    .map((c) => c.text)
    .join('');
  if (fromSteps) return fromSteps;
  const fromCandidates = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('');
  return fromCandidates || null;
}

function parseJson(text: string): unknown {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '');
  try {
    return JSON.parse(cleaned);
  } catch {
    throw new AiError('The AI returned an unreadable answer. Please try again.', 'invalid_response');
  }
}

/** Google Gemini via the Interactions API. */
export class GeminiProvider implements AiProvider {
  readonly name = 'Google Gemini';

  constructor(
    private readonly apiKey: string,
    private readonly model: string,
  ) {}

  private async request(body: Record<string, unknown>): Promise<string> {
    let result: { status: number; data: InteractionResponse | null };
    try {
      result = await fetchJson<InteractionResponse | null>(
        ENDPOINT,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': this.apiKey,
            'Api-Revision': API_REVISION,
          },
          body: JSON.stringify({ model: this.model, ...body }),
        },
        60_000,
      );
    } catch (error) {
      if (error instanceof NetworkError) throw new AiError(error.message, 'network');
      throw error;
    }

    const { status, data } = result;
    const apiMessage = data?.error?.message ?? '';
    if (status === 401 || status === 403 || /api key/i.test(apiMessage)) {
      throw new AiError('Your Gemini API key was rejected. Check it in Profile → AI settings.', 'auth');
    }
    if (status === 429) throw new AiError('AI usage limit reached. Wait a little and try again.', 'quota');
    if (status === 404) {
      throw new AiError(`Model "${this.model}" was not found. Change the model in AI settings.`, 'model');
    }
    if (status >= 400) throw new AiError(apiMessage || `AI request failed (HTTP ${status}).`, 'unknown');

    const text = extractText(data);
    if (!text) throw new AiError('The AI returned an empty answer. Please try again.', 'invalid_response');
    return text;
  }

  private jsonRequest(prompt: string, image: ImageInput, schema: object) {
    const input: InputPart[] = [
      { type: 'text', text: prompt },
      { type: 'image', data: image.base64, mime_type: image.mimeType },
    ];
    return this.request({
      input,
      response_format: { type: 'text', mime_type: 'application/json', schema },
    });
  }

  async analyzeFoodPhoto(image: ImageInput) {
    const text = await this.jsonRequest(FOOD_PHOTO_PROMPT, image, FOOD_PHOTO_SCHEMA);
    const parsed = foodPhotoResultSchema.safeParse(parseJson(text));
    if (!parsed.success) throw new AiError('The AI answer did not match the expected format.', 'invalid_response');
    return parsed.data;
  }

  async readNutritionLabel(image: ImageInput) {
    const text = await this.jsonRequest(LABEL_PROMPT, image, LABEL_SCHEMA);
    const parsed = nutritionLabelSchema.safeParse(parseJson(text));
    if (!parsed.success) throw new AiError('The AI answer did not match the expected format.', 'invalid_response');
    return parsed.data;
  }

  async chat({ context, history, question }: { context: string; history: ChatTurn[]; question: string }) {
    const transcript = history.map((t) => `${t.role === 'user' ? 'User' : 'Assistant'}: ${t.text}`).join('\n');
    const input = `CONTEXT (JSON):\n${context}\n\n${transcript ? `CONVERSATION SO FAR:\n${transcript}\n\n` : ''}User: ${question}`;
    const text = await this.request({ system_instruction: ASSISTANT_SYSTEM_PROMPT, input });
    return text.trim();
  }

  async ping() {
    await this.request({ input: 'Reply with the single word OK.' });
  }
}

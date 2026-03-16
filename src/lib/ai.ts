import type { CoachPayload, DailySummary } from '@/src/types/app';

import { buildFallbackCoachRecommendation, buildTomorrowCoachNote } from '@/src/lib/nutrition';

const RESPONSES_API_URL = 'https://api.openai.com/v1/responses';
const DEFAULT_MODEL = 'gpt-4.1-mini';

function extractOutputText(payload: any): string {
  if (typeof payload?.output_text === 'string' && payload.output_text.trim()) {
    return payload.output_text.trim();
  }

  if (Array.isArray(payload?.output)) {
    const text = payload.output
      .flatMap((item: any) => item?.content ?? [])
      .map((content: any) => content?.text)
      .filter((value: unknown): value is string => typeof value === 'string')
      .join('\n')
      .trim();

    if (text) {
      return text;
    }
  }

  return '';
}

async function callOpenAI(apiKey: string, instructions: string, input: object) {
  const response = await fetch(RESPONSES_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      instructions,
      input: JSON.stringify(input),
      max_output_tokens: 160,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed with status ${response.status}`);
  }

  const json = await response.json();
  const text = extractOutputText(json);
  if (!text) {
    throw new Error('OpenAI response did not include text output');
  }

  return text;
}

export async function generateCoachRecommendation(
  payload: CoachPayload,
  apiKey?: string | null
): Promise<{ message: string; focus: 'protein' | 'carbs' | 'fat' | 'balanced'; source: 'rules' | 'openai' }> {
  const fallback = buildFallbackCoachRecommendation(payload);

  if (!apiKey?.trim()) {
    return {
      ...fallback,
      source: 'rules',
    };
  }

  try {
    const message = await callOpenAI(
      apiKey,
      'You are a practical nutrition coach for fat loss while preserving muscle. Use the real remaining calories and macros. Reply in at most two short sentences. Give a specific next meal direction and never suggest crash dieting or unsafe restriction.',
      payload
    );

    return {
      message,
      focus: fallback.focus,
      source: 'openai',
    };
  } catch {
    return {
      ...fallback,
      source: 'rules',
    };
  }
}

export async function generateTomorrowNote(summary: DailySummary, apiKey?: string | null) {
  const fallback = buildTomorrowCoachNote(summary);

  if (!apiKey?.trim()) {
    return fallback;
  }

  try {
    return callOpenAI(
      apiKey,
      'You are a practical nutrition coach. Based on this completed day, write one short coaching sentence for tomorrow. Keep it supportive, concrete, and specific to calories and macros.',
      summary
    );
  } catch {
    return fallback;
  }
}

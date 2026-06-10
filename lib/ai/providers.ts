import type { ProductInsight } from '../types';

export type AiProviderName = 'none' | 'openai' | 'claude' | 'gemini' | 'ollama';

export type AiRecommendationInput = {
  item: ProductInsight;
  language: 'ja';
};

export type AiRecommendation = {
  shouldBuy: boolean;
  explanation: string;
};

export interface AiProvider {
  name: AiProviderName;
  explain(input: AiRecommendationInput): Promise<AiRecommendation>;
}

export class NoAiProvider implements AiProvider {
  name: AiProviderName = 'none';
  async explain({ item }: AiRecommendationInput): Promise<AiRecommendation> {
    return {
      shouldBuy: item.recommendationScore >= 70,
      explanation: item.reason
    };
  }
}

export function getAiProvider(): AiProvider {
  // 将来: OPENAI_API_KEY / ANTHROPIC_API_KEY / GEMINI_API_KEY / OLLAMA_HOST を見て差し替える。
  // 現在はAPI契約のないPCでも必ず動く NoAiProvider を返す。
  return new NoAiProvider();
}

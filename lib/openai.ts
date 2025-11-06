import OpenAI from 'openai';
import { OpenAIAnalysisRequest, OpenAIAnalysisResponse } from '@/types/api.types';

if (!process.env.OPENAI_API_KEY) {
  console.warn('OPENAI_API_KEY is not set. AI analysis features will not work.');
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'dummy-key',
});

export async function analyzeToken(
  request: OpenAIAnalysisRequest
): Promise<OpenAIAnalysisResponse> {
  const { coinId, symbol, currentPrice, priceChange24h, volume, marketCap, analysisType = 'quick' } = request;

  const priceChangePercent = ((priceChange24h / currentPrice) * 100).toFixed(2);

  const prompt = analysisType === 'quick'
    ? `As a crypto analyst, provide a BRIEF analysis (max 150 words) of ${symbol.toUpperCase()}:
Current Price: $${currentPrice}
24h Change: ${priceChangePercent}%
24h Volume: $${volume.toLocaleString()}
Market Cap: $${marketCap.toLocaleString()}

Format your response as JSON with these fields:
{
  "sentiment": "bullish|bearish|neutral",
  "verdict": "one sentence verdict",
  "summary": "2-3 sentence market summary",
  "technicals": "brief technical outlook",
  "riskLevel": "low|medium|high",
  "recommendation": "hold|buy|sell|wait"
}`
    : `As a senior crypto analyst, provide a DETAILED analysis of ${symbol.toUpperCase()}:
Current Price: $${currentPrice}
24h Change: ${priceChangePercent}%
24h Volume: $${volume.toLocaleString()}
Market Cap: $${marketCap.toLocaleString()}

Analyze:
1. Price action and momentum
2. Volume analysis
3. Market sentiment
4. Risk factors
5. Entry/exit recommendations

Format as JSON with: sentiment, verdict, summary, technicals, riskLevel, recommendation`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert cryptocurrency analyst. Always respond with valid JSON only, no markdown or extra text.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: analysisType === 'quick' ? 300 : 800,
    });

    const content = completion.choices[0]?.message?.content || '{}';

    let parsed;
    try {
      parsed = JSON.parse(content.replace(/```json\n?/g, '').replace(/```\n?/g, ''));
    } catch {
      parsed = {
        sentiment: 'neutral',
        verdict: content.substring(0, 100),
        summary: content,
        technicals: 'Unable to parse technical analysis',
        riskLevel: 'medium',
        recommendation: 'wait',
      };
    }

    return {
      sentiment: parsed.sentiment || 'neutral',
      verdict: parsed.verdict || 'Analysis in progress',
      summary: parsed.summary || '',
      technicals: parsed.technicals || '',
      riskLevel: parsed.riskLevel || 'medium',
      recommendation: parsed.recommendation || 'wait',
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new Error('Failed to generate AI analysis. Please try again.');
  }
}

export function getMockAnalysis(symbol: string): OpenAIAnalysisResponse {
  return {
    sentiment: 'neutral',
    verdict: `${symbol} shows mixed signals in current market conditions`,
    summary: 'Market analysis unavailable. OpenAI API key not configured.',
    technicals: 'Please configure OPENAI_API_KEY to enable AI analysis.',
    riskLevel: 'medium',
    recommendation: 'wait',
    timestamp: new Date().toISOString(),
  };
}

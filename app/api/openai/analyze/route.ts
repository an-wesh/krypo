import { NextResponse } from 'next/server';
import { analyzeToken, getMockAnalysis } from '@/lib/openai';
import { getServerSupabaseClient } from '@/lib/supabase';
import { OpenAIAnalysisRequest } from '@/types/api.types';

export async function POST(request: Request) {
  try {
    const supabase = getServerSupabaseClient();

    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const body: OpenAIAnalysisRequest = await request.json();
    const { coinId, symbol, currentPrice, priceChange24h, volume, marketCap, analysisType } = body;

    if (!coinId || !symbol || !currentPrice) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const today = new Date().toISOString().split('T')[0];
    const { data: todayUsage, error: usageError } = await supabase
      .from('api_usage')
      .select('cost_units')
      .eq('user_id', user.id)
      .eq('api_service', 'openai')
      .gte('created_at', today);

    if (usageError) {
      console.error('Usage check error:', usageError);
    }

    const totalUsageToday = todayUsage?.length || 0;
    const limits = {
      free: 3,
      pro: 20,
      premium: -1,
    };

    const userLimit = limits[profile.subscription_tier as keyof typeof limits];
    if (userLimit !== -1 && totalUsageToday >= userLimit) {
      return NextResponse.json(
        { error: 'Daily AI analysis limit reached. Please upgrade your plan.' },
        { status: 429 }
      );
    }

    let analysis;
    if (!process.env.OPENAI_API_KEY) {
      analysis = getMockAnalysis(symbol);
    } else {
      analysis = await analyzeToken(body);
    }

    await supabase.from('ai_analysis').insert({
      user_id: user.id,
      coin_id: coinId,
      symbol,
      analysis_type: analysisType || 'quick',
      sentiment: analysis.sentiment,
      verdict: analysis.verdict,
      full_analysis: analysis,
      market_data_snapshot: { currentPrice, priceChange24h, volume, marketCap },
    });

    await supabase.from('api_usage').insert({
      user_id: user.id,
      endpoint: '/api/openai/analyze',
      api_service: 'openai',
      cost_units: 1,
    });

    return NextResponse.json({ success: true, analysis });
  } catch (error: any) {
    console.error('Analysis error:', error);
    return NextResponse.json({ error: error.message || 'Failed to analyze token' }, { status: 500 });
  }
}

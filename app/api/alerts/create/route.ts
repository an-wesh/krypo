import { NextResponse } from 'next/server';
import { getServerSupabaseClient } from '@/lib/supabase';
import { CreateAlertRequest, SUBSCRIPTION_LIMITS } from '@/types/api.types';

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

    const body: CreateAlertRequest = await request.json();
    const { coinId, symbol, alertType, targetValue, notificationChannels } = body;

    if (!coinId || !symbol || !alertType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const { data: existingAlerts } = await supabase
      .from('alerts')
      .select('id')
      .eq('user_id', user.id)
      .eq('is_active', true);

    const alertLimit = SUBSCRIPTION_LIMITS[profile.subscription_tier as keyof typeof SUBSCRIPTION_LIMITS].alerts;

    if (alertLimit !== -1 && (existingAlerts?.length || 0) >= alertLimit) {
      return NextResponse.json(
        { error: 'Alert limit reached. Please upgrade your plan or disable existing alerts.' },
        { status: 429 }
      );
    }

    const { data: newAlert, error: insertError } = await supabase
      .from('alerts')
      .insert({
        user_id: user.id,
        coin_id: coinId,
        symbol,
        alert_type: alertType,
        target_value: targetValue,
        notification_channels: notificationChannels,
        is_active: true,
      })
      .select()
      .single();

    if (insertError) {
      throw insertError;
    }

    return NextResponse.json({ success: true, alert: newAlert });
  } catch (error: any) {
    console.error('Alert creation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create alert' },
      { status: 500 }
    );
  }
}

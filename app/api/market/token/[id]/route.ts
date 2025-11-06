import { NextResponse } from 'next/server';
import { coinGeckoApi } from '@/lib/coingecko';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const token = await coinGeckoApi.getCoinDetails(id);

    if (!token) {
      return NextResponse.json(
        { error: 'Token not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ token });
  } catch (error: any) {
    console.error('Token fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch token data' },
      { status: 500 }
    );
  }
}

import { NextResponse } from 'next/server';
import { generateText } from '@/services/ai/providerRouter';

export async function GET() {
  try {
    const res = await generateText('Say hello in one word.');
    return NextResponse.json({ success: true, ai: res });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

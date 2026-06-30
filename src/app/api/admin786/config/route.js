import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/utils/supabaseServer';
import { requireAdmin } from '@/utils/authMiddleware';

export async function GET(req) {
  try {
    await requireAdmin(req);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: error.status || 401 });
  }
  const supabase = createServerSupabaseClient();
  try {
    const { data, error } = await supabase
      .from('system_config')
      .select('value')
      .eq('key', 'ai_hyperparameters')
      .single();

    if (error) {
      // If table doesn't exist or row missing, return defaults
      console.warn('System config not found, returning defaults:', error.message);
      return NextResponse.json({
        config: {
          primary_text_engine: "meta/llama-3.1-70b-instruct",
          vision_analysis_model: "nv-microsoft-kosmos-2",
          global_temperature: 0.3,
          smart_routing: true
        }
      });
    }

    return NextResponse.json({ config: data.value });
  } catch (error) {
    console.error('Error fetching system config:', error);
    return NextResponse.json({ error: 'Failed to fetch config' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await requireAdmin(req);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: error.status || 401 });
  }
  const supabase = createServerSupabaseClient();
  try {
    const { config } = await req.json();

    const { data, error } = await supabase
      .from('system_config')
      .upsert({
        key: 'ai_hyperparameters',
        value: config,
        updated_at: new Date().toISOString()
      }, { onConflict: 'key' })
      .select()
      .single();

    if (error) {
      console.error('Error updating system config:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, config: data.value });
  } catch (error) {
    console.error('Error saving system config:', error);
    return NextResponse.json({ error: 'Failed to save config' }, { status: 500 });
  }
}

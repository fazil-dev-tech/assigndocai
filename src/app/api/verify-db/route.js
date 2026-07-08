import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export async function GET() {
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const results = {};

  try {
    // Check users table
    const { data: users, error: uErr } = await supabase.from('users').select('*').limit(5);
    results.users = { 
      status: uErr ? 'error' : 'ok', 
      error: uErr?.message, 
      count: users?.length,
      sample: users
    };

    // Check reports table
    const { data: reports, error: rErr } = await supabase.from('reports').select('*').limit(5);
    results.reports = { 
      status: rErr ? 'error' : 'ok', 
      error: rErr?.message, 
      count: reports?.length 
    };

    // Check saved_reports table
    const { data: saved_reports, error: sErr } = await supabase.from('saved_reports').select('*').limit(5);
    results.saved_reports = { 
      status: sErr ? 'error' : 'ok', 
      error: sErr?.message, 
      count: saved_reports?.length 
    };

    return NextResponse.json(results, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

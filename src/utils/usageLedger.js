import { createClient } from '@supabase/supabase-js';

// Using server-side client for ledger actions
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

/**
 * Enterprise Usage Ledger
 * Tracks every generation, token count, and engine used for billing/limits.
 */
export async function logGenerationActivity(userId, reportId, engineUsed, wordCount, meta = {}) {
  const supabase = createClient(supabaseUrl, supabaseKey);
  try {
    const { data, error } = await supabase.from('usage_ledger').insert([
      {
        user_id: userId,
        report_id: reportId,
        engine_used: engineUsed,
        word_count: wordCount,
        metadata: meta,
        created_at: new Date().toISOString()
      }
    ]);

    if (error) throw error;
    return { success: true, data };
  } catch (err) {
    console.error('Usage Ledger Error:', err);
    // Silent fail in production to not block user flow
    return { success: false, error: err.message };
  }
}

export async function getUserCurrentMonthUsage(userId) {
  const supabase = createClient(supabaseUrl, supabaseKey);
  try {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const { data, error, count } = await supabase
      .from('usage_ledger')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .gte('created_at', startOfMonth.toISOString());

    if (error) throw error;

    const totalWords = data.reduce((acc, curr) => acc + (curr.word_count || 0), 0);

    return {
      success: true,
      generationsThisMonth: count,
      wordsThisMonth: totalWords
    };
  } catch (err) {
    console.error('Usage Fetch Error:', err);
    return { success: false, generationsThisMonth: 0, wordsThisMonth: 0 };
  }
}

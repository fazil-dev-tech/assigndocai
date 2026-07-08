-- Creates an RPC to calculate the total word count for a given user.
-- This prevents N+1 query memory issues when loading the reports dashboard.

CREATE OR REPLACE FUNCTION get_user_word_count(p_user_id text)
RETURNS bigint AS $$
  SELECT COALESCE(SUM(word_count), 0) FROM reports WHERE user_id = p_user_id;
$$ LANGUAGE sql SECURITY DEFINER;

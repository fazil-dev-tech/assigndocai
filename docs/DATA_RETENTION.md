# Data Retention Policy

## 1. OTPs
OTPs are ephemeral. They expire 10 minutes after generation and are hard-deleted from the database upon successful verification.

## 2. Active Reports
Saved reports persist in the `reports` table indefinitely, unless the user manually deletes them or requests account deletion.

## 3. Rate Limit Logs
Upstash Redis caches rate limits with a TTL. They are naturally evicted from memory when the interval expires.

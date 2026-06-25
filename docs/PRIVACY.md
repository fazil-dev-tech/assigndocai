# Data Privacy Policy

## 1. No Training on User Data
We do not use user reports or uploaded PDFs to train any underlying foundational models. Data sent to NVIDIA NIMs is processed statelessly.

## 2. Row Level Security
User reports are isolated via Supabase Row Level Security (RLS). Users cannot query reports belonging to other UUIDs.

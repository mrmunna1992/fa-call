-- FA Call: user profiles and friend requests
-- Apply to the Neon production branch after reviewing this migration.

CREATE TABLE IF NOT EXISTS public.profiles (
  user_id uuid PRIMARY KEY REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  username text NOT NULL UNIQUE,
  bio text NOT NULL DEFAULT '',
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT profiles_username_format CHECK (
    username ~ '^[a-zA-Z0-9_]{3,24}$'
  )
);

CREATE TABLE IF NOT EXISTS public.friend_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  receiver_id uuid NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  pair_low uuid GENERATED ALWAYS AS (LEAST(sender_id, receiver_id)) STORED,
  pair_high uuid GENERATED ALWAYS AS (GREATEST(sender_id, receiver_id)) STORED,
  CONSTRAINT friend_requests_not_self CHECK (sender_id <> receiver_id),
  CONSTRAINT friend_requests_unique_pair UNIQUE (pair_low, pair_high)
);

CREATE INDEX IF NOT EXISTS friend_requests_receiver_status_idx
  ON public.friend_requests (receiver_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS friend_requests_sender_status_idx
  ON public.friend_requests (sender_id, status, created_at DESC);

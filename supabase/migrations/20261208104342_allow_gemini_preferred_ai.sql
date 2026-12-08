-- Expand optional AI preference without altering existing profiles, permissions or RLS.
alter table public.profiles drop constraint profiles_preferred_ai_check, add constraint profiles_preferred_ai_check check (preferred_ai in ('chatgpt','claude','gemini','other'));

-- Applied to the Supabase project "Super Shiny BUP Mocks" as migration create_enrolments.
create table public.enrolments (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  status text not null default 'checking' check (status in ('checking', 'verified', 'problem')),
  name text not null check (char_length(name) between 1 and 120),
  whatsapp text not null check (whatsapp ~ '^01[3-9][0-9]{8}$'),
  programs text[] not null check (cardinality(programs) between 1 and 3 and programs <@ array['english', 'maths', 'mocks']),
  amount integer not null check (amount between 0 and 100000),
  coupon text check (char_length(coupon) <= 40),
  method text not null check (method in ('bkash', 'nagad')),
  transaction_id text not null check (transaction_id ~ '^[A-Z0-9]{8,12}$'),
  sent_from text not null check (sent_from ~ '^01[3-9][0-9]{8}$'),
  reference text not null check (char_length(reference) between 1 and 120),
  applying_to text not null check (applying_to in ('BUP FBS', 'BUP BBA General', 'both')),
  whatsapp_chat text generated always as ('https://wa.me/88' || whatsapp) stored,
  team_note text,
  submission_id uuid not null unique
);
comment on table public.enrolments is 'Payment forms from the Super Shiny BUP Mocks site. The site can only add rows.';
comment on column public.enrolments.status is 'Set by the team: checking, verified or problem.';
comment on column public.enrolments.submission_id is 'Made in the browser so a retry never saves the same form twice.';
create index enrolments_transaction_id_idx on public.enrolments (transaction_id);

alter table public.enrolments enable row level security;
revoke all on table public.enrolments from public, anon, authenticated;
grant insert (name, whatsapp, programs, amount, coupon, method, transaction_id, sent_from, reference, applying_to, submission_id)
  on table public.enrolments to anon;
create policy "the site can add a form" on public.enrolments
  for insert to anon
  with check (status = 'checking' and team_note is null);

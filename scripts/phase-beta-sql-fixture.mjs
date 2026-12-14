// Disposable SQL fixture: exact authority migrations; minimal synthetic pack/route tables.
// No credentials, real accounts, provider calls or production connection.
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8"),m=p=>read("supabase/migrations/"+p);
const source=m("20261205215742_locale_routes_teaching_packs_and_study_runs.sql");
const slice=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i);if(i<0||j<=i)throw Error("DDL boundary");return source.slice(i,j);};
process.stdout.write([
 read("supabase/staging/greeting_fixture_prelude.sql"),
 "create role service_role nologin bypassrls; create table public.profiles(user_id uuid primary key); insert into public.profiles select distinct user_id from public.adventures;",
 slice("create table public.curriculum_locale_phases(","insert into public.curriculum_locale_phases"),
 slice("create table public.locale_phase_approvals(","create function public.lexorune_locale_route"),
 slice("create table public.island_study_runs(","create function lexorune_private.start_island_run"),
 slice("create table public.island_study_receipts(","create function lexorune_private.grade_island_receipt"),
 "alter table public.island_study_runs add column activity_policy text not null default 'fixed-v1',add column activity_order integer[];",
 "create table public.world_teaching_packs(adventure_id uuid,user_id uuid,world_id text,target_locale text,curriculum_version text,pack_revision integer); create table public.world_pack_approvals(like public.world_teaching_packs); create table public.world_prerequisites(world_id text,prerequisite_id text); create table public.world_approvals(adventure_id uuid,world_id text,curriculum_version text);",
 "grant select on public.curriculum_locale_phases,public.curriculum_worlds,public.adventures,public.world_teaching_packs,public.world_pack_approvals,public.world_prerequisites,public.world_approvals to authenticated; grant usage on schema lexorune_private to authenticated;",
 "drop function public.lexorune_locale_route(uuid);",
 m("20261211014253_official_guardian_rescue_contract.sql"),
 m("20261211014331_guardian_narrow_ownership_lookup.sql"),
 m("20261211030825_guardian_audio_beta_budget.sql"),
 "alter table public.guardian_beta_attempts add column development boolean not null default false;",
 m("20261211040810_island_revised_learning_history.sql"),
 m("20261211042638_guardian_official_four_form_runtime.sql"),
 m("20261211043232_guardian_official_narrow_eligibility.sql"),
 m("20261214125850_guardian_beta_single_official_checkpoint.sql"),
 m("20261214130639_island_phase_multimodal_beta_authority.sql"),
 m("20261214131234_cutover_island_beta_assessment_routes.sql"),
 "create trigger start_island_run before insert on public.island_study_runs for each row execute function lexorune_private.start_island_run();"
].join("\n"));

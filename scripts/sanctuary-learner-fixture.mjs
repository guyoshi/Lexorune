// Builds a disposable PostgreSQL fixture from the existing migration DDL.
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const migrations="supabase/migrations/";
const source=read(migrations+"20261205215742_locale_routes_teaching_packs_and_study_runs.sql");
function ddl(start,end){const a=source.indexOf(start),b=source.indexOf(end,a+start.length);if(a<0||b<0)throw Error("DDL boundary changed");return source.slice(a,b);}
if(process.argv.length!==2)throw Error("no parameters accepted");
process.stdout.write([
 read("supabase/staging/greeting_fixture_prelude.sql"),
 "create role service_role nologin bypassrls;",
 "create table public.profiles(user_id uuid primary key);",
 "insert into public.profiles select distinct user_id from public.adventures;",
 "alter table public.adventures enable row level security; grant select on public.adventures to authenticated; create policy fixture_adventure_owner on public.adventures for select to authenticated using(user_id=auth.uid());",
 "grant usage on schema lexorune_private to authenticated;",
 ddl("create table public.curriculum_locale_phases(","insert into public.curriculum_locale_phases"),
 ddl("create table public.locale_phase_approvals(","create function public.lexorune_locale_route"),
 read(migrations+"20261211014253_official_guardian_rescue_contract.sql"),
 read(migrations+"20261211014331_guardian_narrow_ownership_lookup.sql"),
 read(migrations+"20261211022434_first_world_sanctuary_persistence.sql")
].join("\n"));

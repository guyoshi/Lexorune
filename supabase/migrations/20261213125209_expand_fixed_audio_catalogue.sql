-- Expand the existing private ledger, not its grants. Edge allowlist still matches exact authored ID+locale.
alter table public.lexo_fixed_audio_ledger drop constraint lexo_fixed_audio_ledger_asset_key_check,
 drop constraint lexo_fixed_audio_ledger_line_id_check,
 drop constraint lexo_fixed_audio_ledger_locale_check;
alter table public.lexo_fixed_audio_ledger
 add constraint lexo_fixed_audio_ledger_asset_key_check check (asset_key ~ '^v1/(pt-BR|en-GB|en-US|es-ES)/[0-9a-f]{64}[.]mp3$' and split_part(asset_key,'/',2)=locale),
 add constraint lexo_fixed_audio_ledger_locale_check check (locale in ('pt-BR','en-GB','en-US','es-ES')),
 add constraint lexo_fixed_audio_ledger_line_id_check check (line_id in ('voice-sample','lesson:greet:intro','lesson:greet:apply','lesson:greet:practiceDone','lesson:greet:verified') or line_id ~ '^general::[0-9]{1,4}$');

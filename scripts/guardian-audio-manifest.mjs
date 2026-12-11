// Lists only required authored stimuli and narrative. No network, generation or expenditure.
import {guardianMediaCatalogue} from "../supabase/functions/_shared/guardian-media.ts";
const rows=await guardianMediaCatalogue();console.log(JSON.stringify({revision:"island-guardian-audio-v2",assessment:rows.filter(r=>r.assessment).length,narrative:rows.filter(r=>!r.assessment).length,rows},null,2));

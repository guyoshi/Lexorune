import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const source=name=>readFileSync(new URL("../src/"+name+".tsx",import.meta.url),"utf8");
test("learning and assessment recording surfaces reuse the shared two-row grid",()=>{
 for(const name of ["PronunciationPractice","SpeechRecallCheck","LessonReview","GuardianIntentSpeech"])assert.match(source(name),/<AudioPracticeRows\b/,name);
 const guardian=source("GuardianIntentSpeech");
 assert.match(guardian,/const rows=<AudioPracticeRows model=\{\{levels:modelLevels\?\?emptyWave,button:lead/);
 assert.doesNotMatch(guardian,/className="speech-row"/);
 assert.match(source("OfficialGuardian"),/<GuardianIntentSpeech modelLevels=\{modelLevels\} modelProgress=\{modelProgress\}/);
 assert.match(source("IslandCheckpointPreview"),/<SpeechRecallCheck compact model=\{model\} recordEnabled=/);
});
test("recall review preserves local replay without exposing the answer",()=>{
 const review=source("LessonReview");
 assert.match(review,/<AudioPracticeRows model=\{\{levels:emptyWave\}\}/);
 assert.match(review,/recorded:\(blob,seconds\)=>/);
 assert.match(review,/<LocalAudioButton src=\{clip\} fallbackSeconds=\{clipSeconds.current\}/);
 assert.match(review,/waveformFromBlob\(blob\)/);
 assert.match(review,/liveWaveLevel\(rms\)/);
 assert.match(review,/void verify\(false,true\)/);
});

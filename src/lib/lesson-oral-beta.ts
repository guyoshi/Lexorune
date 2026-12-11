export type LessonOralBetaTask={form:0|1|2|3;ordinal:0|2|3|7|9};
const tasks:Readonly<Record<string,LessonOralBetaTask>>={
 "island.greet:morning":{form:0,ordinal:0},
 "island.greet:greet-afternoon":{form:1,ordinal:0},
 "island.name:my-name":{form:0,ordinal:2},
 "island.name:island-ref-yes-ana":{form:1,ordinal:2},
 "island.name:island-ref-from":{form:2,ordinal:2},
 "island.need:need-water":{form:0,ordinal:7},
 "island.need:like-water":{form:0,ordinal:7},
 "island.need:want-map":{form:1,ordinal:7},
 "island.need:island-ref-two-coffees":{form:2,ordinal:7},
 "island.need:island-ref-card":{form:3,ordinal:7},
 "island.help:island-ref-doctor":{form:1,ordinal:9},
 "island.help:island-ref-ambulance":{form:2,ordinal:9},
 "island.help:island-ref-police":{form:3,ordinal:9},
};
export function lessonOralBetaTask(phase:string,chunks:readonly string[],variant:string,enabled=false):LessonOralBetaTask|undefined{
 if(!enabled||chunks.length!==1||!["en-GB","en-US","es-ES","es-MX"].includes(variant))return;
 return tasks[phase+":"+chunks[0]];
}

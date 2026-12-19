// Equivalent first-person identity answers for communicative exercises only.
// Do not modify the stored assessment bank/hash or use for exact repetition.
export function contextualOriginAliases(id:string,locale:string):readonly string[]{
 if(!["island-ref-from","v-origin"].includes(id))return [];
 return locale.startsWith("es")?["Soy brasileño","Soy brasileña","Yo soy brasileño","Yo soy brasileña","Soy de Brasil","Yo soy de Brasil","Vengo de Brasil","Yo vengo de Brasil"]:["I'm Brazilian","I am Brazilian","I'm from Brazil","I am from Brazil","I come from Brazil"];
}

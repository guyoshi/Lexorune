// Ferramentas de teste (reiniciar prévia, trocar variante, simular 24h, rever abertura) existem só em
// desenvolvimento ou em builds de pré-visualização com VITE_DEV_TOOLS=1. Builds de release nunca as mostram,
// nem para administradores. `import.meta.env` pode não existir fora do Vite (testes em Node), por isso o `?.`.
type Env={DEV?:boolean;VITE_DEV_TOOLS?:string};
const env=(import.meta as unknown as {env?:Env}).env;
export const devToolsEnabled:boolean=env?.DEV===true||env?.VITE_DEV_TOOLS==="1";

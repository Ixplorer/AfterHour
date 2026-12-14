export const careerKey=/^(?:afterhours-nysc-v1(?:-(?:amina|tunde))?|afterhours-abuja-city-1-(?:amina|tunde)(?:-first-week-[a-z0-9-]{1,48})?)$/;
export const maxSaveBytes=180000;
export function validSaves(s){
 if(!s||typeof s!=='object'||Array.isArray(s)||Object.keys(s).length>32)return false;
 return Object.entries(s).every(([k,v])=>{
  if(!careerKey.test(k)||typeof v!=='string'||v.length>80000)return false;
  try{const row=JSON.parse(v);return Boolean(row&&typeof row==='object'&&!Array.isArray(row));}catch{return false;}
 });
}

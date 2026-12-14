// Keep a deliberately selected compatibility renderer across in-game links in this tab.
export function preferCanvas(url=location.href,storage=null){
 const requested=new URL(url).searchParams.get('renderer');
 try{
  const saved=storage??globalThis.sessionStorage;
  if(requested==='canvas')saved?.setItem('afterhours-renderer','canvas');
  if(requested==='auto')saved?.removeItem('afterhours-renderer');
  return requested==='canvas'||(requested!=='auto'&&saved?.getItem('afterhours-renderer')==='canvas');
 }catch{return requested==='canvas';}
}

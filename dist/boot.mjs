const panel=document.getElementById('bootStatus');
const message=document.getElementById('bootMessage');
const retry=document.getElementById('bootRetry');
const compatibility=document.getElementById('bootCompatibility');
const entry=document.querySelector('script[data-game-entry]').dataset.gameEntry;
const safe=new URL(location.href);
safe.searchParams.set('renderer','canvas');
compatibility.href=safe.href;
function hint(text,state){
 panel.dataset.state=state;
 message.textContent=text;
 retry.hidden=false;
 compatibility.hidden=new URL(location.href).searchParams.get('renderer')==='canvas';
}
const pending=setTimeout(()=>hint('Still loading the game…','slow'),7000);
try{
 const {initializeCareer}=await import('./careerStorage.mjs');
 await initializeCareer();
 await import(entry);
 document.documentElement.dataset.gameReady='true';
 panel.hidden=true;
}catch(error){
 console.error('After Hours startup failed:',error);
 hint('The game couldn’t start. Try reloading or use compatibility mode.','error');
}finally{clearTimeout(pending);}

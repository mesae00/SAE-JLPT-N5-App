// Install prompt, online/offline status, start the app
'use strict';
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();
  deferredInstall=e;
  $('#installBtn').classList.remove('hidden');
});
$('#installBtn').addEventListener('click',async()=>{
  if(!deferredInstall){
    toast('Use Chrome menu → Install app / Add to Home screen.');
    return;
  }
  deferredInstall.prompt();
  await deferredInstall.userChoice;
  deferredInstall=null;
  $('#installBtn').classList.add('hidden');
});
window.addEventListener('online',()=>$('#offlineStatus').textContent='Online · cached offline');
window.addEventListener('offline',()=>$('#offlineStatus').textContent='Offline');
init();

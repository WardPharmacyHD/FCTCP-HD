/* Keeps appearance independent of portal authentication, reports and sync. */
(() => {
  const engine=window.HDTheme;
  if (!engine) return;
  engine.apply();
  const mount=()=>{
    const button=document.getElementById('portal-theme-settings');
    if (!button) return;
    engine.mount(button);
    const panel=document.getElementById('hd-appearance-panel');
    panel?.querySelector('button:last-child')?.classList.add('hd-theme-reset');
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();

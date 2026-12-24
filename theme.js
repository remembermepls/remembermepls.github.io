/* Light/dark switch shared by the main page and work/*.html. Loaded in <head>, so a saved choice applies before first paint. */
(()=>{
  const root=document.documentElement,KEY="theme";
  const read=()=>{try{return localStorage.getItem(KEY)}catch{return null}};
  const save=v=>{try{localStorage.setItem(KEY,v)}catch{}};
  const dark=()=>root.dataset.theme==="dark";
  const apply=on=>{
    if(on)root.dataset.theme="dark";else delete root.dataset.theme;
    const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=on?"#121513":"#fbfbf9";
    document.querySelectorAll(".theme").forEach(b=>{
      const t=on?"밝게 보기":"어둡게 보기";
      b.setAttribute("aria-label",t);b.title=t;b.querySelector("span").textContent=t;
    });
    dispatchEvent(new Event("themechange"));
  };
  apply(read()==="dark");
  addEventListener("DOMContentLoaded",()=>{
    apply(dark());
    document.querySelectorAll(".theme").forEach(b=>b.addEventListener("click",()=>{const on=!dark();save(on?"dark":"light");apply(on)}));
  });
  /* keep other open tabs in step */
  addEventListener("storage",e=>{if(e.key===KEY)apply(e.newValue==="dark")});
})();

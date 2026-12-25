const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./render-DCgMqZqx.js","./grow-esCVB7Ph.js","./index-CJrVTyse.js","./index-DfqiAhgp.css"])))=>i.map(i=>d[i]);
import{E as e,H as t,R as n,Z as r,jt as i,lt as a}from"./index-CJrVTyse.js";import{n as o,t as s}from"./scene-C8cws_u0.js";var c=650,l=2e4;function u(u,f){r(),document.querySelector(`#card`)?.remove();let{name:p}=t(u.melody,u.story),m=matchMedia(`(prefers-reduced-motion: reduce)`).matches,h=document.createElement(`dialog`);h.id=`card`,h.innerHTML=`
    <button type="button" class="close" aria-label="Close the card">×</button>
    <button type="button" class="envelope">
      <span class="flap" aria-hidden="true"></span><span class="front" aria-hidden="true"></span>
      <span class="stamp" aria-hidden="true"></span>
      <span class="to"><small>For</small><b></b></span>
      <span class="tap">Tap to open</span>
    </button>
    <div class="opened" hidden>
      <div class="scene"></div>
      <div class="inside" tabindex="-1" hidden>
        <p class="message"></p>
        <p class="from"></p>
        <div class="doing">
          <button type="button" class="again">Sing it again</button>
          <button type="button" class="own">Hatch your own</button>
          <button type="button" class="back">Sing back</button>
        </div>
      </div>
    </div>`;let g=e=>h.querySelector(e);g(`.to b`).textContent=u.name,g(`.stamp`).innerHTML=e[u.occasion],g(`.message`).textContent=u.message,g(`.message`).hidden=!u.message,g(`.from`).textContent=`Sung by ${p}, a creature hatched from a tune`,h.setAttribute(`aria-label`,`A singing card for ${u.name}`),document.body.append(h),h.showModal(),g(`.envelope`).focus(),o(g(`.to b`),44,18),n(()=>import(`./render-DCgMqZqx.js`).then(e=>e.t),__vite__mapDeps([0,1,2,3]),import.meta.url).catch(()=>{});let _=s(g(`.scene`),u),v=!1,y=e=>{v||(v=!0,_.dispose(),h.close(),h.remove(),e())};g(`.close`).addEventListener(`click`,()=>y(f.close)),h.addEventListener(`cancel`,e=>{e.preventDefault(),y(f.close)}),g(`.own`).addEventListener(`click`,()=>y(f.hatchOwn)),g(`.back`).addEventListener(`click`,()=>y(f.singBack));let b=()=>{!v&&g(`.inside`).hidden&&(g(`.inside`).hidden=!1,document.activeElement===g(`.close`)&&g(`.inside`).focus({preventScroll:!0}))};g(`.again`).addEventListener(`click`,()=>_.play()),g(`.envelope`).addEventListener(`click`,async()=>{h.classList.contains(`opening`)||(h.classList.add(`opening`),i(),m||await new Promise(e=>setTimeout(e,c)),v||(g(`.envelope`).hidden=!0,g(`.opened`).hidden=!1,a(g(`.close`)),_.set(u),await _.enter(!0),v||(m||d(h),_.play(b),setTimeout(b,l))))})}function d(e){let t=document.createElement(`div`);t.className=`confetti`,t.setAttribute(`aria-hidden`,`true`);for(let e=0;e<48;e++){let n=document.createElement(`i`);n.style.cssText=`left:${Math.random()*100}%;background:hsl(${e*47%360} 85% 65%);--turn:${Math.random()*900-450}deg;--drift:${Math.random()*120-60}px;animation-delay:${Math.random()*.9}s;animation-duration:${2.2+Math.random()*1.6}s`,t.append(n)}e.append(t),setTimeout(()=>t.remove(),5e3)}export{u as openCard};
const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./render-DVSN4Gsk.js","./grow-B-VjXSJo.js","./index-CVxN4RX6.js","./index-Cr3qsus0.css"])))=>i.map(i=>d[i]);
import{E as e,Et as t,F as n,J as r,q as i}from"./index-CVxN4RX6.js";import{n as a,t as o}from"./scene-CpqdrMkn.js";var s=650,c=2e4;function l(l,d){n(),document.querySelector(`#card`)?.remove();let{name:f}=r(l.melody,l.story),p=matchMedia(`(prefers-reduced-motion: reduce)`).matches,m=document.createElement(`dialog`);m.id=`card`,m.innerHTML=`
    <button type="button" class="close" aria-label="Close the card">×</button>
    <button type="button" class="envelope">
      <span class="flap" aria-hidden="true"></span><span class="front" aria-hidden="true"></span>
      <span class="stamp" aria-hidden="true"></span>
      <span class="to"><small>For</small><b></b></span>
      <span class="tap">Tap to open</span>
    </button>
    <div class="opened" hidden>
      <div class="scene"></div>
      <div class="inside" hidden>
        <p class="message"></p>
        <p class="from"></p>
        <div class="doing">
          <button type="button" class="again">Sing it again</button>
          <button type="button" class="own">Hatch your own</button>
          <button type="button" class="back">Sing back</button>
        </div>
      </div>
    </div>`;let h=e=>m.querySelector(e);h(`.to b`).textContent=l.name,h(`.stamp`).innerHTML=e[l.occasion],h(`.message`).textContent=l.message,h(`.message`).hidden=!l.message,h(`.from`).textContent=`Sung by ${f}, a creature hatched from a tune`,m.setAttribute(`aria-label`,`A singing card for ${l.name}`),document.body.append(m),m.showModal(),h(`.envelope`).focus(),a(h(`.to b`),44,18),i(()=>import(`./render-DVSN4Gsk.js`).then(e=>e.t),__vite__mapDeps([0,1,2,3]),import.meta.url).catch(()=>{});let g=o(h(`.scene`),l),_=!1,v=e=>{_||(_=!0,g.dispose(),m.close(),m.remove(),e())};h(`.close`).addEventListener(`click`,()=>v(d.close)),m.addEventListener(`cancel`,e=>{e.preventDefault(),v(d.close)}),h(`.own`).addEventListener(`click`,()=>v(d.hatchOwn)),h(`.back`).addEventListener(`click`,()=>v(d.singBack));let y=()=>h(`.inside`).hidden=!1;h(`.again`).addEventListener(`click`,()=>g.play()),h(`.envelope`).addEventListener(`click`,async()=>{m.classList.contains(`opening`)||(m.classList.add(`opening`),t(),p||await new Promise(e=>setTimeout(e,s)),_||(h(`.envelope`).hidden=!0,h(`.opened`).hidden=!1,g.set(l),await g.enter(!0),_||(p||u(m),g.play(y),setTimeout(y,c))))})}function u(e){let t=document.createElement(`div`);t.className=`confetti`,t.setAttribute(`aria-hidden`,`true`);for(let e=0;e<48;e++){let n=document.createElement(`i`);n.style.cssText=`left:${Math.random()*100}%;background:hsl(${e*47%360} 85% 65%);--turn:${Math.random()*900-450}deg;--drift:${Math.random()*120-60}px;animation-delay:${Math.random()*.9}s;animation-duration:${2.2+Math.random()*1.6}s`,t.append(n)}e.append(t),setTimeout(()=>t.remove(),5e3)}export{l as openCard};
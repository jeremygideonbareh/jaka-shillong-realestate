import{i as S,a as b,b as q,P as w,c as C}from"./shared-BPaDHVXA.js";/* empty css             */function E(){const n=document.querySelector("[data-props-grid]"),h=document.querySelector("[data-props-count]"),i=document.querySelector("[data-props-empty]"),s=document.querySelector("[data-filter-type]"),r=document.querySelector("[data-filter-zone]"),l=document.querySelector("[data-filter-sort]"),$=document.querySelectorAll("[data-filter-reset]");if(!n)return;const u=new URLSearchParams(window.location.search);u.get("type")&&s&&(s.value=u.get("type")),u.get("zone")&&r&&(r.value=u.get("zone"));const g=()=>{const a=new URLSearchParams;s&&s.value!=="all"&&a.set("type",s.value),r&&r.value!=="all"&&a.set("zone",r.value),l&&l.value!=="featured"&&a.set("sort",l.value);const p=a.toString();history.replaceState(null,"",p?`?${p}`:location.pathname)},f=()=>{const a=(s==null?void 0:s.value)||"all",p=(r==null?void 0:r.value)||"all",m=(l==null?void 0:l.value)||"featured";let o=w.filter(e=>!(a!=="all"&&e.type!==a||p!=="all"&&e.zone!==p));if(m==="area-desc"?o=[...o].sort((e,d)=>(d.areaSqFt||0)-(e.areaSqFt||0)):m==="rate-asc"&&(o=[...o].sort((e,d)=>(e.rateSqFt??999999)-(d.rateSqFt??999999))),h&&(h.textContent=String(o.length)),n.innerHTML="",o.length===0){i==null||i.classList.add("is-visible"),g();return}i==null||i.classList.remove("is-visible");const c=[{title:"Heritage Resilience",desc:"Assam-type homes answer the hills with Khasi stone footings, timber frames, and steep roofs that shed the monsoon."},{title:"UPVC Architectural Upgrade",desc:"Dedicated weather-sealed UPVC window and door systems supplied through JAKA for year-round highland comfort."}];o.forEach((e,d)=>{var y;const v=document.createElement("article");v.className="prop-card";const L=encodeURIComponent(`Hello JAKA Shillong Real Estate, I would like details on ${e.title} (${e.locality}, ${e.areaText}, Ref ${e.ref}).`);if(v.innerHTML=`
        <div>
          <div class="prop-card_meta l1 reg">
            <span>${e.typeLabel} · ${e.zone}</span>
            <span>${e.badge}</span>
          </div>
          <div class="prop-card_media" style="margin-top: var(--u-12);">
            <img src="${e.img}" alt="${e.title}" loading="lazy" />
          </div>
        </div>
        <div>
          <h2 class="h6" style="margin-bottom: var(--u-8);">${e.title}</h2>
          <p class="p1" style="color: var(--ink-navy-muted); margin-bottom: var(--u-12);">${e.landmark}</p>
          <div class="prop-card_meta l1" style="margin-bottom: var(--u-12); color: var(--ink-navy);">
            <span>${e.areaText}</span>
            <span>${e.priceText}</span>
          </div>
          <div class="prop-card_tags">
            ${e.features.map(t=>`<span class="prop-tag p2">${t}</span>`).join("")}
          </div>
        </div>
        <div class="prop-card_actions">
          <a class="l1" href="${C.whatsappUrl}?text=${L}" target="_blank" rel="noopener">WhatsApp</a>
          <button type="button" class="btn-pill" data-inquire-prop="${e.title}">
            <span class="btn-pill_text l1">Book Visit</span>
          </button>
        </div>
      `,(y=v.querySelector("[data-inquire-prop]"))==null||y.addEventListener("click",()=>{var t;(t=window.__jakaOpenCallModal)==null||t.call(window,e.title)}),n.appendChild(v),d===2&&c[0]){const t=document.createElement("aside");t.className="prop-card pillar-card",t.innerHTML=`
          <span class="l2">HILL BUILDING</span>
          <h3 class="h5">${c[0].title}</h3>
          <p class="p1">${c[0].desc}</p>
        `,n.appendChild(t)}else if(d===7&&c[1]){const t=document.createElement("aside");t.className="prop-card pillar-card",t.innerHTML=`
          <span class="l2">UPVC WINDOW</span>
          <h3 class="h5">${c[1].title}</h3>
          <p class="p1">${c[1].desc}</p>
        `,n.appendChild(t)}}),g()};[s,r,l].forEach(a=>a==null?void 0:a.addEventListener("change",f)),$.forEach(a=>{a.addEventListener("click",()=>{s&&(s.value="all"),r&&(r.value="all"),l&&(l.value="featured"),f()})}),f()}document.addEventListener("DOMContentLoaded",()=>{const n=S();b(n),q(),E()});

import{i as q,a as L,b,P as A,c as C}from"./shared-TjAGLb9T.js";/* empty css             */function w(){const n=document.querySelector("[data-props-grid]"),h=document.querySelector("[data-props-count]"),c=document.querySelector("[data-props-empty]"),r=document.querySelector("[data-filter-type]"),s=document.querySelector("[data-filter-zone]"),l=document.querySelector("[data-filter-sort]"),$=document.querySelectorAll("[data-filter-reset]");if(!n)return;const u=new URLSearchParams(window.location.search);u.get("type")&&r&&(r.value=u.get("type")),u.get("zone")&&s&&(s.value=u.get("zone"));const g=()=>{const e=new URLSearchParams;r&&r.value!=="all"&&e.set("type",r.value),s&&s.value!=="all"&&e.set("zone",s.value),l&&l.value!=="featured"&&e.set("sort",l.value);const p=e.toString();history.replaceState(null,"",p?`?${p}`:location.pathname)},f=()=>{const e=(r==null?void 0:r.value)||"all",p=(s==null?void 0:s.value)||"all",y=(l==null?void 0:l.value)||"featured";let o=A.filter(a=>!(e!=="all"&&a.type!==e||p!=="all"&&a.zone!==p));if(y==="area-desc"?o=[...o].sort((a,d)=>(d.areaSqFt||0)-(a.areaSqFt||0)):y==="rate-asc"&&(o=[...o].sort((a,d)=>(a.rateSqFt??999999)-(d.rateSqFt??999999))),h&&(h.textContent=String(o.length)),n.innerHTML="",o.length===0){c==null||c.classList.add("is-visible"),g();return}c==null||c.classList.remove("is-visible");const i=[{title:"Heritage Resilience",desc:"Meghalaya plots and Assam-type structures selected for sound drainage, Khasi stone footing, and clear approach roads."},{title:"UPVC Architectural Upgrade",desc:"Dedicated weather-sealed UPVC window and door systems supplied through JAKA for year-round highland comfort."}];o.forEach((a,d)=>{var m;const v=document.createElement("article");v.className="prop-card";const S=encodeURIComponent(`Hello JAKA Shillong Real Estate, I would like details on ${a.title} (${a.locality}, ${a.areaText}, Ref ${a.ref}).`);if(v.innerHTML=`
        <div>
          <div class="prop-card_meta l1 reg">
            <span>${a.typeLabel} · ${a.zone}</span>
            <span>${a.badge}</span>
          </div>
          <div class="prop-card_media" style="margin-top: var(--u-12);">
            <img src="${a.img}" alt="${a.title}" loading="lazy" />
          </div>
        </div>
        <div>
          <h2 class="h6" style="margin-bottom: var(--u-8);">${a.title}</h2>
          <p class="p1" style="color: var(--ink-navy-muted); margin-bottom: var(--u-12);">${a.landmark}</p>
          <div class="prop-card_meta l1" style="margin-bottom: var(--u-12); color: var(--ink-navy);">
            <span>${a.areaText}</span>
            <span>${a.priceText}</span>
          </div>
          <div class="prop-card_tags">
            ${a.features.map(t=>`<span class="prop-tag p2">${t}</span>`).join("")}
          </div>
        </div>
        <div class="prop-card_actions">
          <a class="l1" href="${C.whatsappUrl}?text=${S}" target="_blank" rel="noopener">WhatsApp</a>
          <button type="button" class="btn-pill" data-inquire-prop="${a.title}">
            <span class="btn-pill_text l1">Book Visit</span>
          </button>
        </div>
      `,(m=v.querySelector("[data-inquire-prop]"))==null||m.addEventListener("click",()=>{var t;(t=window.__jakaOpenCallModal)==null||t.call(window,a.title)}),n.appendChild(v),d===2&&i[0]){const t=document.createElement("aside");t.className="prop-card pillar-card",t.innerHTML=`
          <span class="l2">JAKA STANDARD</span>
          <h3 class="h5">${i[0].title}</h3>
          <p class="p1">${i[0].desc}</p>
        `,n.appendChild(t)}else if(d===7&&i[1]){const t=document.createElement("aside");t.className="prop-card pillar-card",t.innerHTML=`
          <span class="l2">UPVC WINDOW</span>
          <h3 class="h5">${i[1].title}</h3>
          <p class="p1">${i[1].desc}</p>
        `,n.appendChild(t)}}),g()};[r,s,l].forEach(e=>e==null?void 0:e.addEventListener("change",f)),$.forEach(e=>{e.addEventListener("click",()=>{r&&(r.value="all"),s&&(s.value="all"),l&&(l.value="featured"),f()})}),f()}document.addEventListener("DOMContentLoaded",()=>{const n=q();L(n),b(),w()});

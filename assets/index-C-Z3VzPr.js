const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/Home-DRKHOUDy.js","assets/seo-B6AmKXFq.js","assets/rolldown-runtime-BWaJ3C7D.js","assets/vendor-f-S_iqeh.js","assets/vendor-BT0Vjsp1.css","assets/vendor-styled-hHsDlxmx.js","assets/vendor-router-BQ9RHRiO.js","assets/vendor-react-D0u1HkT4.js","assets/About-d6UJrqOZ.js","assets/vendor-query-CQiKVmA9.js","assets/Projects-Dw2Tl2kY.js","assets/Skills-CqBR8KqC.js","assets/Admin-BWEnE2so.js","assets/Admin-D54U4KVN.css"])))=>i.map(i=>d[i]);
import{a as e}from"./rolldown-runtime-BWaJ3C7D.js";import{a as t,c as n,d as r,f as i,g as a,h as o,i as s,l as c,m as ee,n as te,p as ne,r as re,s as ie,u as ae,v as oe}from"./vendor-f-S_iqeh.js";import{t as se}from"./vendor-react-D0u1HkT4.js";import{a as ce,i as le,o as ue,r as l,t as de}from"./vendor-router-BQ9RHRiO.js";import{a as fe,i as u,n as pe,r as d,t as me}from"./vendor-styled-hHsDlxmx.js";import{i as he,n as ge,r as _e}from"./vendor-query-CQiKVmA9.js";import{t as ve}from"./vendor-supabase-Bnx7lmgR.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var f=e(oe()),ye=se(),be=me`
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
`,p=d`
  background-color: rgba(128, 128, 128, 0.18);
  background-image: linear-gradient(
    90deg,
    rgba(128, 128, 128, 0) 0%,
    rgba(128, 128, 128, 0.3) 50%,
    rgba(128, 128, 128, 0) 100%
  );
  background-size: 200% 100%;
  background-repeat: no-repeat;
  animation: ${be} 1.5s ease-in-out infinite;
  pointer-events: none;
  user-select: none;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`,xe=u.div`
  ${p}
  width: ${({$width:e})=>e??`100%`};
  height: ${({$height:e})=>e??`1rem`};
  border-radius: ${({$radius:e})=>e??`8px`};
  display: block;
`,Se=u.div`
  ${p}
  width: ${({$size:e})=>e??`48px`};
  height: ${({$size:e})=>e??`48px`};
  border-radius: 50%;
  flex-shrink: 0;
`,m=u.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
`,h=u.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
`,Ce=u.div`
  width: ${({$width:e})=>e??`100%`};
  height: ${({$height:e})=>e??`auto`};
  padding: 20px;
  border-radius: 20px;
  border: 1px solid rgba(160, 160, 160, 0.5);
  background: transparent;
  box-sizing: border-box;
`,we=u.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`,g=u.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`,Te=u.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  padding: 48px 20px;
  box-sizing: border-box;
`,Ee=u.div`
  width: 100%;
  max-width: 620px;
  flex: 1 1 auto;
`,De=u.div`
  margin-block: 18px 10px;
`,Oe=u.div`
  margin-top: 18px;
`,ke=u.div`
  flex-shrink: 0;
  width: 500px;
  max-width: 100%;
`,Ae=u.div`
  width: 100%;
  max-width: 900px;
  margin-inline: auto;
`,je=u.div`
  width: 100%;
  max-width: 900px;
  margin-top: 60px;
`,Me=u.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 30px;
`,Ne=u.main`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1rem;
  padding: 1rem;
  max-width: 1200px;
  margin: 0 auto;
  height: 76vh;
  overflow-y: auto;
`,Pe=u.div`
  display: flex;
  flex-direction: column;
  width: 300px;
  height: 300px;
  border-radius: 10px;
  border: 1px solid rgba(160, 160, 160, 0.5);
  overflow: hidden;
`,Fe=u.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
`,Ie=u.div`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  padding: 0 16px 16px;
`,_=e=>{if(e!==void 0)return typeof e==`number`?`${e}px`:e},v=({width:e,height:t,radius:n})=>o(xe,{$width:_(e),$height:_(t),$radius:_(n)}),Le=({size:e})=>o(Se,{$size:_(e)}),y=({lines:e=3,widths:t,lineHeight:n=14,gap:r=10})=>o(m,{style:{gap:_(r)},children:Array.from({length:e},(r,i)=>{let a=t?.[i]??(i===e-1&&e>1?`62%`:`100%`);return o(v,{width:a,height:n},i)})}),b=({label:e=`Carregando conteúdo…`,children:t})=>a(we,{role:`status`,"aria-live":`polite`,"aria-busy":`true`,children:[o(g,{children:e}),t]}),Re=()=>o(b,{label:`Carregando apresentação…`,children:a(Ee,{children:[a(h,{style:{justifyContent:`flex-start`,gap:`10px`},children:[o(Le,{size:16}),o(v,{width:168,height:16})]}),o(De,{children:o(v,{width:`78%`,height:38,radius:10})}),o(y,{lines:3,widths:[`100%`,`92%`,`58%`],lineHeight:14}),o(Oe,{children:o(v,{width:172,height:16})})]})}),ze=()=>o(b,{label:`Carregando foto…`,children:o(ke,{children:o(Le,{size:`500px`})})}),Be=()=>o(b,{label:`Carregando sobre mim…`,children:o(Ae,{children:a(m,{style:{gap:`22px`},children:[o(y,{lines:3,widths:[`100%`,`96%`,`72%`]}),o(y,{lines:2,widths:[`98%`,`64%`]}),o(y,{lines:2,widths:[`94%`,`48%`]})]})})}),Ve=()=>o(b,{label:`Carregando habilidades…`,children:o(je,{children:o(Me,{children:Array.from({length:3},(e,t)=>a(Ce,{$width:`280px`,children:[a(h,{style:{marginBottom:`16px`},children:[o(v,{width:110,height:18}),o(v,{width:62,height:12})]}),o(m,{style:{gap:`14px`},children:Array.from({length:4},(e,t)=>a(h,{children:[o(v,{width:t%2==0?96:78,height:14}),o(v,{width:72,height:12})]},t))})]},t))})})}),He=()=>o(b,{label:`Carregando projetos…`,children:o(Ne,{children:Array.from({length:6},(e,t)=>a(Pe,{children:[o(v,{width:`100%`,height:150,radius:`0`}),a(Fe,{children:[o(v,{width:`70%`,height:20}),o(y,{lines:2,widths:[`100%`,`80%`],lineHeight:12,gap:8})]}),a(Ie,{children:[o(v,{width:74,height:22}),o(v,{width:54,height:22})]})]},t))})}),x=()=>o(b,{label:`Carregando página…`,children:a(Te,{children:[o(v,{width:`38%`,height:32,radius:10}),o(y,{lines:3,widths:[`100%`,`88%`,`64%`],lineHeight:14})]})}),Ue=u.nav`
  position: fixed;
  z-index: 900;
  bottom: 0;
  left: 0;
  width: 100%;
  display: none;
  flex-direction: row;
  justify-content: space-around;
  align-items: center;
  padding: 0.35rem 0 0.25rem;
  background-color: ${({theme:e})=>e.semantic.surfaceElevated};
  border-top: 1px solid ${({theme:e})=>e.semantic.border};

  .mobileLinks {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 2px;
    text-decoration: none;
    color: ${({theme:e})=>e.semantic.textMuted};
    font-size: 0.7rem;
    transition: color 0.2s linear, opacity 0.2s linear;

    .mobileIcon {
      display: inline-flex;
      font-size: 1.35rem;
      line-height: 1;
    }

    &:hover {
      color: ${({theme:e})=>e.semantic.text};
    }
  }

  .mobileLinks.active {
    color: ${({theme:e})=>e.semantic.text};
  }

  /* Botão de tema: mesmo visual dos links, mas é <button> (sem navegação). */
  .mobileThemeButton {
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
    font-family: inherit;
  }

  @media (max-width: 640.2px) {
    display: flex;
  }
`;function We(){if(!(`serviceWorker`in navigator))return;let e=()=>{navigator.serviceWorker.register(`/service-worker.js`).then(e=>{console.log(`SW registered: `,e.scope)}).catch(e=>{console.log(`SW registration failed: `,e)})};document.readyState===`complete`?e():window.addEventListener(`load`,e,{once:!0})}var S={mobile:`24.375rem`,tablet:`52.125rem`,laptop:`90rem`};function Ge(e,t){let{mobile:n,tablet:r,laptop:i}=S,a={mobile:`(max-width: ${n})`,tablet:`(min-width: calc(${n} + 1px)) and (max-width: ${r})`,laptop:`(min-width: calc(${r} + 1px)) and (max-width: ${i})`},o=e=>{let n=a[e];return n?d`
          @media ${n} {
            ${t}
          }
        `:d`
          ${t}
        `};return Array.isArray(e)?e.map(o):o(e)}var C={10:`#0C0C0C`,20:`#333`,30:`#3D3D3D`,40:`#555`,50:`#6B6B6B`,60:`#858585`,70:`#9A9A9A`,75:`#A6A6A6`,80:`#B8B8B8`,90:`#D6D6D6`,100:`#F2F2F2`,110:`#FBFBFB`},Ke={color:{dark:{10:`#1e1e1f`,20:`#2e2e2f`,30:`#3e3e3f`,40:`#4e4e4f`,50:`#5e5e5f`,60:`#6e6e6f`,70:`#7e7e7f`,80:`#8e8e8f`,90:`#9e9e9f`,100:`#aeaeaf`,110:`#fbfbfb`},light:{10:`#fbfbfb`,20:`#f2f2f2`,30:`#d6d6d6`,40:`#b8b8b8`,50:`#9a9a9a`,60:`#858585`,70:`#6b6b6b`,80:`#555`,90:`#3d3d3d`,100:`#333`,110:`#0c0c0c`}}},w={color:{dark:{10:`#fffae6`,20:`#ffefb1`,30:`#ffe78c`,40:`#ffdc57`,50:`#ffd536`,60:`#ffcb04`,70:`#e8b904`,80:`#b59003`,90:`#8c7002`,100:`#6b5502`,110:`#4e4e4f`},light:{10:`#4e4e4f`,20:`#6b5502`,30:`#8c7002`,40:`#b59003`,50:`#e8b904`,60:`#ffcb04`,70:`#ffd536`,80:`#ffdc57`,90:`#ffe78c`,100:`#ffefb1`,110:`#fffae6`}}},qe={color:{dark:{10:`#e6f4ff`,20:`#b3d9ff`,30:`#80bdff`,40:`#4da2ff`,50:`#1a87ff`,60:`#006ed1`,70:`#005bb3`,80:`#004593`,90:`#003073`,100:`#001c54`,110:`#000735`},light:{10:`#000735`,20:`#001c54`,30:`#003073`,40:`#004593`,50:`#005bb3`,60:`#006ed1`,70:`#1a87ff`,80:`#4da2ff`,90:`#80bdff`,100:`#b3d9ff`,110:`#e6f4ff`}}},Je={color:{dark:{10:`#f7f4f9`,20:`#ebe3ef`,30:`#d8c7df`,40:`#c3a8cc`,50:`#af89ba`,60:`#9b6aa8`,70:`#81558b`,80:`#67426d`,90:`#4d3050`,100:`#331e34`,110:`#19080e`},light:{10:`#19080e`,20:`#331e34`,30:`#4d3050`,40:`#67426d`,50:`#81558b`,60:`#9b6aa8`,70:`#af89ba`,80:`#c3a8cc`,90:`#d8c7df`,100:`#ebe3ef`,110:`#f7f4f9`}}},Ye={color:{dark:{10:`#f2f8f4`,20:`#e1efe7`,30:`#c7e1ce`,40:`#aacdb1`,50:`#8cbb94`,60:`#6fa978`,70:`#558a5f`,80:`#3e6c47`,90:`#284e31`,100:`#112f1b`,110:`#001505`},light:{10:`#001505`,20:`#112f1b`,30:`#284e31`,40:`#3e6c47`,50:`#558a5f`,60:`#6fa978`,70:`#8cbb94`,80:`#aacdb1`,90:`#c7e1ce`,100:`#e1efe7`,110:`#f2f8f4`}}},Xe={dark:{1:{color:{1:Ke.color.dark,2:w.color.dark}},2:{color:{1:qe.color.dark,2:Ye.color.dark,3:Je.color.dark}}},light:{1:{color:{1:Ke.color.light,2:w.color.light}},2:{color:{1:qe.color.light,2:Ye.color.light,3:Je.color.light}}}},Ze={light:{surface:C[110],surfaceElevated:C[100],border:C[90],text:C[10],textMuted:C[40],accent:w.color.light[30],accentStrong:w.color.light[20],onAccent:C[10],scrollbar:{track:C[100],thumb:C[60],thumbHover:C[40]}},dark:{surface:C[10],surfaceElevated:C[20],border:C[40],text:C[110],textMuted:C[75],accent:w.color.dark[60],accentStrong:w.color.dark[60],onAccent:C[10],scrollbar:{track:C[20],thumb:C[80],thumbHover:C[90]}}},Qe={titles:d`
    padding: 0 100px;
  `,articleHeader:d`
    padding: 0 145px;

    @media (max-width: 600px) {
      padding: 20px;
    }
  `,articleBody:d`
    padding: 0 170px;

    @media (max-width: 600px) {
      padding: 0 20px;
    }
  `},$e={h1:d`
    font-family: 'Lexend', 'Open sans', sans-serif;
    font-size: 2.5rem;
    font-style: normal;
    font-weight: 800;
    line-height: 4.375rem;
  `,h2:d`
    font-family: 'Lexend', 'Open sans', sans-serif;
    font-size: 2rem;
    font-style: normal;
    font-weight: 800;
    line-height: 2.5rem;
  `,h3:d`
    font-family: 'Lexend', 'Open sans', sans-serif;
    font-size: 2rem;
    font-style: normal;
    font-weight: 700;
    line-height: 2.5rem;
  `,h4:d`
    font-family: 'Lexend', 'Open sans', sans-serif;
    font-size: 1.25rem;
    font-style: normal;
    font-weight: 700;
    line-height: 1.5625rem;
  `,h5:d`
    font-family: 'Lexend', 'Open sans', sans-serif;
    font-size: 0.875rem;
    font-style: normal;
    font-weight: 700;
    line-height: 1.09rem;
  `,btnEM:d`
    font-family: 'Lexend', 'Open sans', sans-serif;
    font-size: 1.5rem;
    font-style: normal;
    font-weight: 700;
    line-height: 1.25rem;
  `,normal:d`
    font-family: 'Inter', 'Open Sans', sans-serif;
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.5rem;
    letter-spacing: 0em;
    text-align: left;
  `,subtitle:d`
    font-family: 'Inter', 'Open Sans', sans-serif;
    font-size: 0.875rem;
    font-weight: 400;
    line-height: 1.5rem;
    letter-spacing: 0em;
    text-align: left;
  `,font:d`
    font-family: 'Inter', 'Open Sans', sans-serif;
    font-size: 0.81rem;
    font-weight: 400;
    line-height: 1.06rem;
    letter-spacing: 0em;
    text-align: left;
  `,credit:d`
    font-family: 'Inter', 'Open Sans', sans-serif;
    font-size: 0.75rem;
    font-weight: 400;
    line-height: 1.25rem;
    letter-spacing: 0em;
    text-align: left;
  `,btn:d`
    font-family: 'Inter', 'Open sans', sans-serif;
    font-size: 1.25rem;
    font-style: normal;
    font-weight: 700;
    line-height: 1.25rem;
  `,card:d`
    font-family: 'Inter', 'Open Sans', sans-serif;
    font-size: 1rem;
    font-weight: 700;
    line-height: 1.25rem;
  `},et=new class{constructor(e={},t={},n={}){this.colors=Object.assign(this.colors,e),this.typography=Object.assign(this.typography,t),this.breakpoints=Object.assign(this.breakpoints,n),Object.freeze(this)}mode=`dark`;colors={grayscale:C,modules:Xe.dark};semantic=Ze.dark;spacing=Qe;typography=$e;breakpoints=S;respondTo=Ge},tt=new class{constructor(e={},t={},n={}){this.colors=Object.assign(this.colors,e),this.typography=Object.assign(this.typography,t),this.breakpoints=Object.assign(this.breakpoints,n),Object.freeze(this)}mode=`light`;colors={grayscale:C,modules:Xe.light};semantic=Ze.light;spacing=Qe;typography=$e;breakpoints=S;respondTo=Ge},T=`theme`,E=(0,f.createContext)({}),nt=e=>e===`light`||e===`dark`,rt=()=>{try{let e=window.localStorage.getItem(T);return e===null?null:nt(e)?e:(window.localStorage.removeItem(T),null)}catch{return null}},it=()=>typeof window>`u`?`light`:rt()||(window.matchMedia?.(`(prefers-color-scheme: dark)`)?.matches??!1?`dark`:`light`),at=({children:e})=>{let[t,n]=(0,f.useState)(it);(0,f.useEffect)(()=>{try{window.localStorage.setItem(T,t)}catch{}document.documentElement.dataset.theme=t,document.documentElement.style.colorScheme=t},[t]),(0,f.useEffect)(()=>{We()},[]);let r=(0,f.useCallback)(()=>{n(e=>e===`light`?`dark`:`light`)},[]),i=t===`dark`?et:tt,a=(0,f.useMemo)(()=>({themeMode:t,switchTheme:r,theme:i}),[t,r,i]);return o(E.Provider,{value:a,children:e})},D=()=>(0,f.useContext)(E),O=e=>typeof e==`object`&&!!e&&!Array.isArray(e),k=`portfolio.supabase-auth-session`,ot=()=>({url:`https://vwrnwqiehcyoilyreyvq.supabase.co`,anonKey:`sb_publishable_75HA8Wv_rS4NOkayd-_oAQ_liLHq5lx`}),st=[{match:/invalid login credentials/i,message:`Email or password is incorrect.`},{match:/email not confirmed/i,message:`Confirm your email address before signing in.`},{match:/email logins are disabled/i,message:`Email sign-in is not enabled in Supabase Authentication.`},{match:/user already registered/i,message:`That email address already has an account.`},{match:/over request rate limit|too many/i,message:`Too many attempts. Try again in a few minutes.`},{match:/unauthorized|provider/i,message:`This sign-in method is not enabled in Supabase Authentication.`},{match:/Failed to fetch|NetworkError|network/i,message:`Could not reach Supabase Authentication. Check your connection.`}],A=null,j=()=>{if(!A){let{url:e,anonKey:t}=ot();A=ve(e,t)}return A},ct=e=>{if(!e.email)throw Error(`The signed-in account has no email address.`);return{uid:e.id,email:e.email}},lt=e=>{let t=O(e)&&typeof e.message==`string`?e.message:``,n=st.find(({match:e})=>e.test(t));return n?Error(n.message):e instanceof Error&&t?e:Error(`Supabase Authentication failed.`)},ut=e=>{try{window.sessionStorage.setItem(k,JSON.stringify(e))}catch{}},dt=()=>{try{window.sessionStorage.removeItem(k)}catch{}},ft=async(e,t)=>{try{let{data:n,error:r}=await j().auth.signInWithPassword({email:e.trim(),password:t});if(r)throw r;let i=n.user??n.session?.user;if(!i)throw Error(`Supabase Authentication did not return a user.`);let a=ct(i);return ut(a),a}catch(e){throw lt(e)}},pt=async()=>{let e=j().auth,{data:t}=await e.getSession(),n=t.session;if(!n?.access_token)throw Error(`Sign in before making an admin request.`);if((n.expires_at??0)*1e3-Date.now()<6e4){let{data:t}=await e.refreshSession(),n=t.session?.access_token;if(n)return n}if(!n.access_token.trim())throw Error(`Access token is missing or expired. Sign in again.`);return n.access_token},mt=e=>{try{return e?.user?ct(e.user):null}catch{return null}},ht=e=>{let{data:t}=j().auth.onAuthStateChange((t,n)=>{let r=mt(n);r&&ut(r),e(r??null)});return()=>t.subscription.unsubscribe()},gt=async()=>{dt();try{await j().auth.signOut()}catch{}},_t=[`skills`,`skillsDetails`],vt=e=>_t.includes(e),yt=[`ptBR`,`enUS`],bt=(e,t,n)=>t?.[n]?.trim()||(e?.trim()?e:yt.map(e=>t?.[e]?.trim()).find(e=>!!e)??e),M=e=>{if(!O(e))return;let t={};for(let n of yt)typeof e[n]==`string`&&(t[n]=e[n]);return Object.keys(t).length>0?t:void 0},xt=e=>{if(O(e)&&typeof e.name==`string`)return{name:e.name,...typeof e.level==`number`?{level:e.level}:{},...M(e.translations)?{translations:M(e.translations)}:{}}},St=e=>{if(!O(e)||typeof e.title!=`string`||!Array.isArray(e.skills))return;let t=e.skills.map(xt);if(!t.some(e=>e===void 0))return{title:e.title,skills:t,...M(e.translations)?{translations:M(e.translations)}:{}}},Ct=e=>O(e)&&(e.language===`ptBR`||e.language===`enUS`)&&Array.isArray(e.items),wt=e=>{let t=e.find(e=>e.language===`ptBR`)?.items??[],n=e.find(e=>e.language===`enUS`)?.items??[],r=t.length>0?t:n,i=t.length>0?n:[];return r.map((e,t)=>{let n=i[t]?.title?.trim();return{title:e.title,skills:e.skills.filter(e=>(e.name?.trim()??``)!==``).map(e=>({...e,name:e.name.trim()})),...n&&n!==e.title?{translations:{enUS:n}}:{}}})},Tt=e=>{if(!Array.isArray(e))return;if(e.some(Ct))return wt(e.filter(Ct));let t=e.map(St).filter(e=>e!==void 0);return t.length===e.length?t:void 0},N=(e,t)=>e.map(e=>({...e,title:bt(e.title,e.translations,t),skills:e.skills.map(e=>({...e,name:bt(e.name,e.translations,t)})).filter(e=>e.name.trim()!==``)})),P={ptBR:[`Oi, o script vai aqui! Como ja dito no nosso contato inicial eu sou o Erik, tenho o script da idade vai aqui anos.`,`Desenvolvedor Web Full Stack que mora em Guarulhos, SP. `,`Uma das minhas paixões é o código e outras incluem, treinar na academia, meus gatos e peixes, escutar música, assistir animações e séries, ter ideias e minha familia.`,`Eu procuro sempre estar praticando o que ja sei e sempre aberto a aprender coisas novas.`,`Eu almejo ser o melhor programador possível, para poder transformar a vida de pessoas através da tecnologia.`],enUS:[`Hi, o script vai aqui! I'm Erik, I'm o script da idade vai aqui years old.`,`Full Stack Web Developer living in Guarulhos, SP. `,`One of my passions is coding and others include, training in the gym, my pets and fish, listening to music, watching animations and TV series, having ideas and my family.`,`I seek always to practice what I know and always open to learn new things.`,`I'm looking forward to be the best programmer I can be, to be able to transform people's lives using technology.`]},Et={navigation:[{language:`ptBR`,items:[{name:`Inicio`,link:`/`},{name:`Sobre`,link:`/about`},{name:`Projetos`,link:`/projects`},{name:`Habilidades`,link:`/skills`},{name:`Contato`,link:`/contact`}]},{language:`enUS`,items:[{name:`Home`,link:`/`},{name:`About`,link:`/about`},{name:`Projects`,link:`/projects`},{name:`Skills`,link:`/skills`},{name:`Contact`,link:`/contact`}]}],footer:[{language:`ptBR`,items:[{name:`LinkedIn`,link:`https://www.linkedin.com/in/erikferreiralima/`},{name:`GitHub`,link:`https://github.com/Erik-EFL`}]},{language:`enUS`,items:[{name:`LinkedIn`,link:`https://www.linkedin.com/in/erikferreiralima/`},{name:`GitHub`,link:`https://github.com/Erik-EFL`}]}],footerCopyright:[{language:`ptBR`,items:[{copyright:`© 2022 Todos os direitos reservados a Erik Ferreira Lima`}]},{language:`enUS`,items:[{copyright:`© 2022 All rights reserved by Erik Ferreira Lima`}]}],home:[{language:`ptBR`,items:[{circle:`Sou`,name:`Erik Ferreira Lima`,title:`Desenvolvedor Front-end`,description:[`Apaixonado por tecnologia e programação.`,`Criatividade, empenho e dedicação para entregar o melhor resultado.`,`Quer saber um pouco mais? `],link:`Sobre o desenvolvedor`}]},{language:`enUS`,items:[{circle:`I'm`,name:`Erik Ferreira Lima`,title:`Front-end Developer`,description:[`Passionate about technology and programming.`,`Creativity, patience and dedication to deliver the best result.`,`Want to know more? `],link:`About the developer`}]}],about:[{language:`ptBR`,items:[{description:["Oi 'aqui vai o javascript'! Como ja dito no nosso contato inicial eu sou o Erik, tenho ${calculateAge('1995-04-11')} anos.",`Desenvolvedor Web Full Stack que mora em Guarulhos, SP. `,`Uma das minhas paixões é o código e outras incluem, treinar na academia, meus gatos e peixes, escutar música, assistir animações e séries, ter ideias e minha familia.`,`Eu procuro sempre estar praticando o que ja sei e sempre aberto a aprender coisas novas.`,`Eu almejo ser o melhor programador possível, para poder transformar a vida de pessoas através da tecnologia."`]}]},{language:`enUS`,items:[{description:["Hi 'aqui vai o javascript'! I'm Erik, I'm ${calculateAge('1995-04-11')} years old.",`Full Stack Web Developer living in Guarulhos, SP. `,`One of my passions is coding and others include, training in the gym, my pets and fish, listening to music, watching animations and TV series, having ideas and my family.`,`I seek always to practice what I know and always open to learn new things.`,`I'm looking forward to be the best programmer I can be, to be able to transform people's lives using technology."`]}]}],skills:[{title:`Soft Skills`,skills:[{name:`Boa comunicação`,translations:{enUS:`Good communication`}},{name:`Resolução de problemas`,translations:{enUS:`Problem solving`}},{name:`Gestão de tempo`,translations:{enUS:`Time management`}},{name:`Criatividade`,translations:{enUS:`Creativity`}},{name:`Empatia`,translations:{enUS:`Patience`}},{name:`Resiliencia`,translations:{enUS:`Resiliency`}},{name:`Gestão de conflitos`,translations:{enUS:`Conflict management`}},{name:`Liderança`,translations:{enUS:`Leadership`}}]},{title:`Linguagens`,translations:{enUS:`Languages`},skills:[{name:`Javascript`,level:4},{name:`Typescript`,level:4},{name:`Python`,level:3},{name:`C#`,level:3}]}],skillsDetails:[{title:`Front-end`,skills:[{name:`React`,level:4},{name:`Next.js`,level:4},{name:`HTML`,level:5},{name:`CSS`,level:5},{name:`Sass`,level:4},{name:`Styled Components`,level:4},{name:`Bootstrap`,level:3},{name:`Tailwind`,level:4},{name:`Material UI`,level:4},{name:`Chakra UI`,level:4},{name:`Context API`,level:4},{name:`Redux`,level:4},{name:`React Hooks`,level:4},{name:`Figma`,level:4}]},{title:`Back-end`,skills:[{name:`Node.js`,level:4},{name:`Express`,level:4},{name:`Nest.js`,level:4},{name:`MongoDB`,level:4},{name:`PostgreSQL`,level:3},{name:`MySQL`,level:3},{name:`Prisma`,level:4},{name:`Sequelize`,level:4},{name:`TypeORM`,level:4},{name:`Insomnia`,level:4},{name:`Postman`,level:4}]},{title:`Testes`,translations:{enUS:`Tests`},skills:[{name:`Jest`,level:4},{name:`Cypress`,level:4},{name:`React Testing Library`,level:4}]},{title:`DevOps`,skills:[{name:`Docker`,level:4},{name:`Git`,level:4},{name:`GitHub`,level:4},{name:`Azure`,level:4},{name:`Docker Compose`,level:4},{name:`Heroku`,level:3},{name:`Vercel`,level:3}]},{title:`Ferramentas`,translations:{enUS:`Tools`},skills:[{name:`VS Code`,level:5},{name:`Visual Studio`,level:4},{name:`Jira`,level:3},{name:`Trello`,level:3},{name:`Slack`,level:3}]},{title:`Idiomas`,translations:{enUS:`Spoken languages`},skills:[{name:`Português`,level:5,translations:{enUS:`Portuguese`}},{name:`Inglês`,level:4,translations:{enUS:`English`}}]},{title:`Outras habilidades`,translations:{enUS:`Other skills`},skills:[{name:`Scrum`},{name:`Kanban`},{name:`OOP`},{name:`SOLID`},{name:`Clean Code`}]}]},F=[`navigation`,`footer`,`footerCopyright`,`home`,`about`,`skills`,`skillsDetails`],I=e=>typeof e==`string`,Dt=e=>e===`ptBR`||e===`enUS`,L=e=>O(e)&&I(e.name)&&I(e.link),Ot=e=>O(e)&&I(e.copyright),kt=e=>O(e)&&I(e.circle)&&I(e.name)&&I(e.title)&&Array.isArray(e.description)&&e.description.every(I)&&I(e.link),At=e=>O(e)&&Array.isArray(e.description)&&e.description.every(I),R=(e,t)=>Array.isArray(e)&&e.every(e=>O(e)&&Dt(e.language)&&Array.isArray(e.items)&&e.items.every(t)),z=(e,t,n)=>{let r=I(n)?{_id:n}:{};switch(e){case`navigation`:return R(t,L)?{...r,key:e,value:t}:void 0;case`footer`:return R(t,L)?{...r,key:e,value:t}:void 0;case`footerCopyright`:return R(t,Ot)?{...r,key:e,value:t}:void 0;case`home`:return R(t,kt)?{...r,key:e,value:t}:void 0;case`about`:return R(t,At)?{...r,key:e,value:t}:void 0;case`skills`:case`skillsDetails`:{let n=Tt(t);return n?{...r,key:e,value:n}:void 0}default:return}},jt={...Et,about:[{language:`ptBR`,items:[{description:P.ptBR}]},{language:`enUS`,items:[{description:P.enUS}]}]};if(!(e=>O(e)&&F.every(t=>z(t,e[t])!==void 0))(jt))throw Error(`Static portfolio content does not match the IData schema.`);var Mt=jt,Nt=e=>{let t=Array.isArray(e)?e:O(e)&&Array.isArray(e.data)?e.data:null;if(!t)throw Error(`The rows API response must be an array.`);let n=[];return t.forEach((e,t)=>{if(!O(e))throw Error(`The rows API response contains an invalid row at index ${t}.`);if(!F.some(t=>t===e.key))return;if(e._id!==void 0&&typeof e._id!=`string`)throw Error(`The rows API response contains an invalid row ID at index ${t}.`);let r=z(e.key,e.value,e._id);if(!r)throw Error(`The rows API response contains invalid section data at index ${t}.`);n.push(r)}),n},Pt=e=>{let t={...Mt};return e.forEach(e=>{switch(e.key){case`navigation`:t.navigation=e.value;break;case`footer`:t.footer=e.value;break;case`footerCopyright`:t.footerCopyright=e.value;break;case`home`:t.home=e.value;break;case`about`:t.about=e.value;break;case`skills`:t.skills=e.value;break;case`skillsDetails`:t.skillsDetails=e.value;break;default:return e}}),t},B=(e,t)=>e.find(e=>e.language===t)?.items??[],Ft=(e,t)=>{let n=B(e.home,t)[0]??{circle:``,name:``,title:``,description:[],link:``};return{navigation:B(e.navigation,t),footer:B(e.footer,t),footerCopyright:B(e.footerCopyright,t),home:n,about:B(e.about,t)[0]?.description??P[t],skills:N(e.skills,t),skillsDetails:N(e.skillsDetails,t)}},It=(e,t)=>{if(!O(t))return;let n=Object.keys(t);if(n.length===1&&n[0]===e)return z(e,t[e])},Lt=(e,t)=>JSON.stringify({[e]:t},null,2),Rt=[`home`,`about`,`skills`,`projects`],zt={"/":`home`,"/about":`about`,"/skills":`skills`,"/projects":`projects`},Bt=(e,t=`/`)=>{let n=e,r=t.replace(/\/+$/,``);return r&&(n===r||n.startsWith(`${r}/`))&&(n=n.slice(r.length)),n.startsWith(`/`)||(n=`/${n}`),n=n.replace(/\/+$/,``)||`/`,zt[n]},Vt=`portfolio.visitor`,Ht=/^[A-Za-z0-9-]{8,64}$/,Ut=()=>{try{return window.localStorage}catch{return}},Wt=()=>{try{if(typeof crypto<`u`&&typeof crypto.randomUUID==`function`)return crypto.randomUUID()}catch{}return`v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`},Gt=(e=Ut()??null)=>{if(!e)return``;try{let t=e.getItem(Vt);if(t&&Ht.test(t))return t;let n=Wt();return e.setItem(Vt,n),n}catch{return``}},Kt=e=>!e.apiUrl||e.doNotTrack?!1:e.isProduction||e.isTrackingEnabled,qt=4e3,Jt=async({path:e,language:t})=>{let n=`https://vwrnwqiehcyoilyreyvq.supabase.co/functions/v1/api`.replace(/\/+$/,``);if(!Kt({isProduction:!0,isTrackingEnabled:!1,apiUrl:n,doNotTrack:typeof navigator<`u`&&(navigator.doNotTrack===`1`||navigator.msDoNotTrack===`1`)}))return;let r=Gt();if(r)try{await fetch(`${n}/api/analytics/pageview`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({path:e,language:t,visitorId:r}),keepalive:!0,signal:AbortSignal.timeout(qt)})}catch{}},V=e=>typeof e==`object`&&!!e&&!Array.isArray(e),H=e=>typeof e==`number`&&Number.isFinite(e)&&e>0?Math.trunc(e):0,Yt=e=>{let t=V(e)?e:{};return Rt.reduce((e,n)=>({...e,[n]:H(t[n])}),{})},Xt=e=>{let t=V(e)?e:{};return{ptBR:H(t.ptBR),enUS:H(t.enUS)}},Zt=e=>{if(!V(e)||!Array.isArray(e.days)||!V(e.totals))throw Error(`The analytics API returned an invalid response.`);let t=e.days.map((e,t)=>{if(!V(e)||typeof e.date!=`string`)throw Error(`The analytics API returned an invalid day at index ${t}.`);return{date:e.date,views:H(e.views),visitors:H(e.visitors),paths:Yt(e.paths),languages:Xt(e.languages)}}),n=e.totals;return{generatedAt:typeof e.generatedAt==`string`?e.generatedAt:``,timeZone:typeof e.timeZone==`string`?e.timeZone:``,days:t,totals:{views:H(n.views),visitors:H(n.visitors),paths:Yt(n.paths),languages:Xt(n.languages),days:H(n.days)}}},U=class extends Error{status;constructor(e,t){super(t),this.name=`AdminApiError`,this.status=e}},Qt=[`resume-availability`],W=()=>`https://vwrnwqiehcyoilyreyvq.supabase.co/functions/v1/api`.replace(/\/+$/,``),$t=async e=>{try{let t=await e.json();if(O(t)){if(typeof t.message==`string`)return t.message;if(typeof t.error==`string`)return t.error;if(O(t.error)){let{code:e,message:n}=t.error;if(typeof n==`string`)return typeof e==`string`&&e?`${n} (${e})`:n;if(typeof e==`string`&&e)return e}}}catch{}return`Admin API request failed (${e.status}).`},G=async e=>{let t=new Headers(e),n;try{n=await pt()}catch(e){let t=e instanceof Error?` ${e.message}`:``;throw Error(`Unable to obtain a valid Supabase access token.${t}`)}if(!n.trim())throw Error(`Access token is missing or expired. Sign in again.`);return t.set(`Authorization`,`Bearer ${n}`),t},K=async e=>{if(!e.ok){let t=await $t(e);throw e.status===401||e.status===403?new U(e.status,`Server authorization denied this action: ${t}`):new U(e.status,t)}},en=8e3,q=(e,t={})=>fetch(e,{...t,signal:t.signal??AbortSignal.timeout(en)}),tn=async()=>{let e=await q(`${W()}/api/rows`);return await K(e),Nt(await e.json())},nn=async()=>{let e=await q(`${W()}/api/session`,{headers:await G()});await K(e);let t=await e.json();if(!O(t)||typeof t.email!=`string`||typeof t.role!=`string`)throw Error(`The admin session API returned an invalid response.`);return{email:t.email,role:t.role}},rn=async e=>{let t=await q(`${W()}/api/rows`,{method:`POST`,headers:await G({"Content-Type":`application/json`}),body:JSON.stringify(e)});await K(t);let n=await t.json().catch(()=>null);if(n===null)return[];try{return Nt(n)}catch{return[]}},an=async e=>{await K(await q(`${W()}/api/rows`,{method:`PUT`,headers:await G({"Content-Type":`application/json`}),body:JSON.stringify(e)}))},on=async e=>{await K(await q(`${W()}/api/rows`,{method:`DELETE`,headers:await G({"Content-Type":`application/json`}),body:JSON.stringify(e)}))},sn=async(e,t)=>{await K(await q(`${W()}/api/resumes/${e}`,{method:`POST`,headers:await G({"Content-Type":`application/pdf`}),body:t}))},cn=e=>`${`https://vwrnwqiehcyoilyreyvq.supabase.co/functions/v1/api`.replace(/\/+$/,``)}/api/resumes/${e}`,ln=async()=>{let e=await q(`${W()}/api/resumes`);await K(e);let t=await e.json();if(!O(t)||typeof t.ptBR!=`boolean`||typeof t.enUS!=`boolean`)throw Error(`The resume availability API returned an invalid response.`);return{ptBR:t.ptBR,enUS:t.enUS}},un=async e=>{let t=cn(e);if(!t)throw Error(`Resume downloads are not configured: set PORTFOLIO_ADMIN_API_URL.`);let n=await q(t);await K(n);let r=await n.blob();if(r.type&&r.type!==`application/pdf`)throw Error(`The resume endpoint did not return a PDF.`);let i=URL.createObjectURL(r),a=document.createElement(`a`);a.href=i,a.download=`resume-${e}.pdf`,document.body.append(a),a.click(),a.remove(),window.setTimeout(()=>URL.revokeObjectURL(i),1e3)},dn=[`portfolio-content-rows`],fn=[`analytics-summary`],pn=async e=>{let t=typeof e==`number`?`?days=${e}`:``,n=await q(`${W()}/api/analytics${t}`,{headers:await G()});return await K(n),Zt(await n.json())},J=`language`,mn=`ptBR`,hn=2500,gn=()=>{try{let e=localStorage.getItem(J);if(e===`ptBR`||e===`enUS`)return e}catch(e){console.error(`Error reading ${J}: ${e}`)}return mn},Y=ie()(e=>({language:gn(),changeLanguage:t=>{try{localStorage.setItem(J,t)}catch(e){console.error(`Error setting ${J}: ${e}`)}e({language:t})}})),X=()=>{let e=Y(e=>e.language),t=Y(e=>e.changeLanguage),n=ge({queryKey:dn,queryFn:tn,retry:!1,networkMode:`always`,refetchOnMount:!1,refetchOnWindowFocus:!1,refetchOnReconnect:!1,staleTime:3e5}),[r,i]=(0,f.useState)(!1);return(0,f.useEffect)(()=>{if(!n.isPending){i(!0);return}let e=setTimeout(()=>i(!0),hn);return()=>clearTimeout(e)},[n.isPending]),{language:e,changeLanguage:t,data:(0,f.useMemo)(()=>Ft(Pt(n.data??[]),e),[n.data,e]),isLoading:!r,error:n.error,retry:n.refetch}},_n=[{link:`/`,icon:r,fallback:`Início`},{link:`/about`,icon:ae,fallback:`Sobre`},{link:`/skills`,icon:c,fallback:`Habilidades`},{link:`/projects`,icon:n,fallback:`Projetos`}];function vn(){let{data:e}=X(),{themeMode:t,switchTheme:n}=D(),r=t===`dark`;return a(Ue,{"aria-label":`Navegação principal`,children:[_n.map(({link:t,icon:n,fallback:r})=>{let i=e.navigation.find(e=>e.link===t)?.name;return a(l,{to:t,end:t===`/`,className:({isActive:e})=>e?`mobileLinks active`:`mobileLinks`,children:[o(`span`,{className:`mobileIcon`,"aria-hidden":`true`,children:o(n,{})}),i??r]},t)}),a(`button`,{type:`button`,className:`mobileLinks mobileThemeButton`,onClick:n,"aria-pressed":r,"aria-label":r?`Ativar tema claro`:`Ativar tema escuro`,children:[o(`span`,{className:`mobileIcon`,"aria-hidden":`true`,children:o(r?ne:i,{})}),r?`Claro`:`Escuro`]})]})}var yn=()=>{let{pathname:e}=ue();(0,f.useEffect)(()=>{let t=Bt(e,`/Portifolio/`);if(!t)return;let{language:n}=Y.getState();Jt({path:t,language:n})},[e])},bn=pe`
  :root {
    color-scheme: ${({theme:e})=>e.mode===`dark`?`dark`:`light`};
  }

  html {
    box-sizing: border-box;
    -webkit-text-size-adjust: 100%;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  *,
  *::before,
  *::after {
    box-sizing: inherit;
  }

  body {
    margin: 0;
    font-family: Roboto, Helvetica, Arial, sans-serif;
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: 0.00938em;
    background-color: ${({theme:e})=>e.semantic.surface} !important;
    color: ${({theme:e})=>e.semantic.text} !important;
  }

  body::backdrop {
    background-color: ${({theme:e})=>e.semantic.surface};
  }

  strong,
  b {
    font-weight: 700;
  }
`,xn=u.label`
  /* Layout */
  position: relative;
  display: flex;
  align-content: center;
  justfy-content: center;

  /* Estilo do toggle */
  .check {
    position: relative;
    width: 50px;
    margin-left: 10px;
    margin-right: 20px;

    &:before {
      content: '';
      position: absolute;
      width: 60px;
      height: 25px;
      background: linear-gradient(
        90deg,
        hsla(97, 100%, 40%, 1) 0%,
        hsla(66, 100%, 96%, 1) 100%
      );
      border-radius: 50px;
      transition: transform 0.2s linear;
      box-sizing: border-box;
    }

    &:checked:before {
      background: linear-gradient(
        90deg,
        hsla(98, 100%, 95%, 1) 0%,
        hsla(219, 61%, 75%, 1) 51%,
        hsla(227, 100%, 45%, 1) 100%
      );
      transition: transform 0.2s linear;
    }

    &:after {
      content: '';
      position: absolute;
      width: 25px;
      height: 25px;
      background: #fff;
      border: 2px solid
        linear-gradient(
          90deg,
          hsla(97, 100%, 40%, 1) 0%,
          hsla(66, 100%, 96%, 1) 100%
        );
      border-radius: 25px;
      transition: transform 0.2s linear;
      box-sizing: border-box;
    }

    &:checked:after {
      left: 35px;
      border: 2px solid
        linear-gradient(
          90deg,
          hsla(98, 100%, 95%, 1) 0%,
          hsla(219, 61%, 75%, 1) 51%,
          hsla(227, 100%, 45%, 1) 100%
        );
      transition: transform 0.2s linear;
    }
  }

  /* Estilo do input firefox */
  input[type='checkbox'] {
    -moz-appearance: none;
    -webkit-appearance: none;
    appearance: none;
    outline: none;
    cursor: pointer;
  }

  /* Esconder em telas menores */
  @media (min-width: 320px) and (max-width: 603px) {
    display: none;
  }
`,Sn=t(),Cn=u.input``;function wn({type:e,name:t,id:n,ariaLabel:r,ariaRequired:i,classNew:a,checked:s,onChange:c}){return o(Cn,{className:a,type:e,name:t,id:n,"aria-label":r,"aria-required":i,checked:s,onChange:c})}var Tn=u.img`
  object-fit: contain;
`;function Z({src:e,alt:t,w:n,h:r,loading:i=`lazy`,...a}){return o(Tn,{...a,src:e,alt:t,width:n,height:r,loading:i,decoding:`async`})}function En(){let{language:e,changeLanguage:t}=X(),{countryflags:n}=(0,Sn.useCountryInfo)(),r=e===`enUS`,i=n.find(({name:e})=>e?.common===`Brazil`),s=n.find(({name:e})=>e?.common===`United States`);return a(xn,{className:`toggleTheme`,children:[o(Z,{src:i?.flags?.svg,loading:`lazy`,w:`30`,h:`30`,alt:`imagem de bandeira do brasil`}),o(wn,{type:`checkbox`,classNew:`check`,name:`language`,ariaLabel:`pt-BR / en-US`,checked:r,onChange:()=>{t(r?`ptBR`:`enUS`)}}),o(Z,{src:s?.flags?.svg,loading:`lazy`,w:`30`,h:`30`,alt:`imagem de bandeira dos estados unidos`})]})}var Dn=u.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;

  .check-box-change-Theme-color {
    opacity: 0;
    position: absolute;
  }

  .label {
    width: 50px;
    height: 26px;
    background-color: #111;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 5px;
    border-radius: 50px;
    transform: scale(1.5);
    cursor: pointer;
    position: relative;
  }

  .ball {
    width: 20px;
    height: 20px;
    background-color: white;
    position: absolute;
    top: 3px;
    left: 3px;
    border-radius: 50%;
    transition: transform 0.2s linear;
  }

  /* target the element after the label*/
  .check-box-change-Theme-color:checked + .label .ball {
    transform: translateX(24px);
  }

  .fa-moon {
    color: #f6f4f3;
  }

  .fa-sun {
    color: yellow;
  }
`;function On({number:e,toggleTheme:t}){let{themeMode:n,switchTheme:r}=D(),i=t??r;return a(Dn,{className:`checkTheme`,children:[o(wn,{type:`checkbox`,id:`change-Theme-color-${e}`,classNew:`check-box-change-Theme-color`,name:`check-box-change-Theme-color`,onChange:i,checked:n===`dark`,ariaLabel:`check-box-change-Theme-color`}),a(`label`,{className:`label`,htmlFor:`change-Theme-color-${e}`,children:[o(te,{className:`fa-moon`,icon:re}),o(te,{className:`fa-sun`,icon:s}),o(`div`,{className:`ball`})]})]})}var kn=u.footer`
  position: fixed;
  bottom: 0;
  width: 100%;

  z-index: 12;

  display: flex;
  flex-direction: row;
  justify-content: space-between;

  gap: 1rem;

  padding: 0.8rem;

  background-color: ${({theme:e})=>e.semantic.surfaceElevated};
  color: ${({theme:e})=>e.semantic.text};
  transition: background-color 0.25s linear, color 0.25s linear;

  p {
    letter-spacing: 0.1rem;
  }

  .container-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 0 auto;
    width: 100%;
    max-width: 900px;
  }

  @media (max-width: 640.2px) {
    display: none;
  }

  @media (min-width:  935.1px) {
    .checkTheme {
      display: none;
    }
  }

  @media (min-width: 640.3px) and (max-width: 935px) {
    .checkTheme {
      display: flex;
    }
  }
`;function An({toggleTheme:e}){let{data:t}=X(),n=t.footerCopyright[0]?.copyright;return o(kn,{children:a(`div`,{className:`container-footer`,children:[o(`p`,{children:n}),o(En,{}),o(On,{toggleTheme:e,number:2})]})})}var jn=u.div`
  position: relative;
  width: 100px;
  display: flex;
  margin-right: 56px;
  align-items: center;
  justify-content: center;

  .icon {
    font-size: 25px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    text-decoration: none;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    transition-property: outline-offset, outline-color, background-color;
    transition-duration: 0.25s;
    opacity: 1;
  }

  .icon:hover {
    outline-offset: 4px;
  }

  .icon:hover i {
    animation: shake 0.25s;
  }

  .ri-instagram-line:hover {
    background-image: radial-gradient(
      circle at 30% 107%,
      #fdf497 0%,
      #fdf497 5%,
      #fd5949 45%,
      #d6249f 60%,
      #285aeb 90%
    );
    outline-color: #a02d76;
  }

  .ri-linkedin-fill:hover {
    background-color: #0077b5;
    outline-color: #0077b5;
  }

  .ri-github-line:hover {
    background-color: #000;
    outline-color: #000;
  }

  .icons {
    text-decoration: none;
    color: ${({theme:e})=>e.semantic.text};
  }

  .icon:hover {
    color: #fff;
  }
`;function Mn(){return a(jn,{className:`icon-social-media`,children:[o(`a`,{className:`icons`,href:`https://www.linkedin.com/in/erikferreiralima/`,target:`_blank`,"aria-label":`Linkedin Profile`,rel:`noreferrer`,children:o(`i`,{className:`icon ri-linkedin-fill`})}),o(`a`,{className:`icons`,href:`https://github.com/Erik-EFL`,target:`_blank`,"aria-label":`Github Profile`,rel:`noreferrer`,children:o(`i`,{className:`icon ri-github-line`})}),o(`a`,{className:`icons`,href:`https://www.instagram.com/oi.erik.lima/`,target:`_blank`,"aria-label":`Instagram Profile`,rel:`noreferrer`,children:o(`i`,{className:`icon ri-instagram-line`})})]})}function Nn({className:e,size:t,title:n=`ERIK-FL`}){return a(`svg`,{xmlns:`http://www.w3.org/2000/svg`,viewBox:`0 0 750 300`,className:e,width:t??`100%`,height:t??`100%`,role:`img`,"aria-label":n,children:[o(`title`,{children:n}),a(`g`,{stroke:`#FF8C00`,strokeLinecap:`round`,strokeLinejoin:`round`,children:[a(`g`,{fill:`none`,strokeWidth:`2.5`,children:[o(`path`,{d:`M 60 210 C 30 180, 15 130, 20 90 C 25 45, 60 20, 100 20 C 145 20, 180 50, 180 95 C 180 135, 165 180, 140 210`}),o(`path`,{d:`M 63 207 C 35 175, 20 135, 25 85 C 32 40, 68 15, 102 15 C 148 15, 185 45, 184 90 C 183 130, 168 175, 137 207`}),o(`path`,{d:`M 58 212 C 28 178, 12 125, 18 92 C 23 48, 58 22, 98 22 C 140 22, 176 52, 176 98 C 176 138, 162 182, 142 212`}),o(`path`,{d:`M 70 130 Q 80 140, 90 190 Q 95 210, 100 210 Q 105 210, 110 190 Q 120 140, 130 130 Q 115 145, 100 130 Q 85 145, 70 130 Z`}),o(`path`,{d:`M 72 132 Q 82 142, 92 188 Q 100 208, 108 188 Q 118 142, 128 132 Q 113 147, 100 132 Q 87 147, 72 132`}),o(`path`,{d:`M 100 130 L 100 210`}),o(`path`,{d:`M 60 215 C 75 220, 125 220, 140 215 C 135 228, 65 228, 60 215 Z`}),o(`path`,{d:`M 62 225 C 77 232, 123 232, 138 225 C 133 238, 67 238, 62 225 Z`}),o(`path`,{d:`M 65 235 C 80 242, 120 242, 135 235 C 130 248, 70 248, 65 235 Z`}),o(`path`,{d:`M 70 245 C 83 252, 117 252, 130 245 C 125 258, 75 258, 70 245 Z`}),o(`path`,{d:`M 75 255 C 85 262, 115 262, 125 255 C 120 266, 80 266, 75 255 Z`}),o(`path`,{d:`M 82 265 C 90 270, 110 270, 118 265 C 112 273, 88 273, 82 265 Z`})]}),o(`text`,{x:`220`,y:`200`,fill:`#FF8C00`,stroke:`none`,fontFamily:`'Chalkboard', 'Comic Sans MS', cursive, sans-serif`,fontSize:`95`,fontWeight:`bold`,letterSpacing:`4`,children:`ERIK-EFL`})]})]})}var Pn=u.div`
  height: auto;
  width: 30%;
  display: flex;
  align-items: center;
  justify-content: start;
`;function Fn(){return o(Pn,{className:`logo`,children:o(Nn,{})})}var In=u.nav`
  /* Layout */
  position: relative;
  display: flex;
  align-items: center;

  /* Estilo do botão do menu */
  .menu {
    font-size: 20px;
    font-weight: 700;
    padding: 0;
    border: none;
    background: none;
    cursor: pointer;
  }

  /* Estilo dos contatos */
  .contacts {
    opacity: 0;
    display: none;
    position: absolute;
    margin-top: 100px;
    right: -10px;
    padding: 0;
    transition: all 0.5s ease-in-out;
    flex-direction: column;
    align-items: center;
    align-content: center;
    justify-content: center;
  }

  /* Estilo dos contatos aberto */
  .is-open {
    opacity: 1;
    display: flex;
  }

  /* Estilo do icone social mobile */
  .icon-social-mobile {
    display: none;
  }
`;function Ln({label:e}){let[t,n]=(0,f.useState)(!1);return a(In,{className:`menuContacts`,children:[o(`button`,{className:`${t?`is-open`:`is-closed`} menu`,type:`button`,onClick:()=>n(e=>!e),"aria-expanded":t,children:e}),o(`div`,{className:`${t?`is-open`:`is-closed`} contacts`,children:o(Mn,{})})]})}var Rn=u.nav`
  display: flex;
  flex-direction: row;
  align-items: center;
  align-content: center;
  justify-content: center;
  gap: 10px;
  width: 65vw;

  /* No mobile a navegação é a barra inferior (components/Mobile); o menu do
     header fica sem links e roubava 65vw, empurrando o layout. */
  @media (max-width: 640.2px) {
    display: none;
  }

  @media (min-width: 840px) and (max-width: 1080px) {
    .completeMenu {
      margin-right: 50px;
    }
  }
`,zn=u.div`
  //configuração do menu base
  display: flex;
  flex-direction: row;
  align-items: center;
  align-content: center;
  justify-content: center;
  gap: 20px;
  padding: 0 10px;
  font-size: 18px;
  font-weight: 700;

  .active {
    color: ${({theme:e})=>e.semantic.text};
    text-decoration: none;
    transition: all 0.5s ease-in-out;
    font-size: 20px;
  }

  .inactive {
    color: ${({theme:e})=>e.semantic.textMuted};
    text-decoration: none;
    transition: all 0.5s ease-in-out;
    font-size: 20px;

    &:hover {
      color: #f1a208;
      text-decoration: none;
      transition: all 0.5s ease-in-out;
    }
  }

  // break points
  @media (min-width: 838px) {
    .menuContacts {
      display: none;
    }
  }

  @media (min-width: 640.2px) and (max-width: 840px) {
    .menuContacts {
      display: flex;
    }
  }

  @media (min-width: 320px) and (max-width: 640.2px) {
    .active {
      display: none;
    }
    .inactive {
      display: none;
    }

    .menuContacts {
      display: none;

      .link {
        display: none;
      }
      .menu {
        display: none;
      }
    }
  }
`,Bn=`/contact`;function Vn(){let{data:e}=X(),{navigation:t}=e,n=t.find(({link:e})=>e===Bn),r=t.filter(({link:e})=>e!==Bn);return o(Rn,{className:`navMenu`,children:a(zn,{className:`completeMenu`,children:[r.map(({link:e,name:t})=>o(l,{to:e,className:({isActive:e})=>e?`active`:`inactive`,children:t},e)),o(Ln,{label:n?.name??`Contato`})]})})}var Hn=u.header`
  position: sticky;
  top: 0;
  z-index: 1000;
  display: flex;
  justify-content: space-between;
  align-items: center;
  align-content: center;
  height: 100px;
  width: 100%;
  z-index: 1000;
  background: ${({theme:e})=>e.semantic.surfaceElevated};
  transition: background-color 0.25s linear;
  padding: 0 50px;

  .header-internal {
    display: flex;
    margin: 0 auto;
    max-width: 1200px;
  }

  @media (min-width: 640.3px) and (max-width: 935px) {
    .checkTheme {
      display: none;
    }
  }

  @media (min-width: 640.3px) and (max-width: 840px) {
    .icon-social-media {
      display: none;
    }

    .menuContacts {
      .icon-social-media {
        display: flex;
      }
    }
  }

  @media (min-width: 320px) and (max-width: 640.2px) {
    width: 100%;
    /* 50px de padding em tela de 390px empurrava o header para fora */
    padding: 0 14px;

    .header-internal {
      align-items: center;
      justify-content: space-between;
      width: 100%;
      min-width: 0;
    }

    .icon-social-media {
      display: flex;
    }

    .checkTheme {
      display: none;
    }
  }
`;function Un({toggleTheme:e}){return o(Hn,{children:a(`div`,{className:`header-internal`,children:[o(Fn,{}),o(Vn,{}),o(Mn,{}),o(On,{toggleTheme:e,number:1})]})})}function Q({message:e,statusCode:t}){return a(`div`,{children:[o(`h1`,{children:`Ops! Parece que algo de errado aconteceu:`}),a(`p`,{children:[`Status code: `,t||500]}),a(`p`,{children:[`Erro: `,e||`Erro ao carregar a página`]})]})}var Wn=u.p`
  position: absolute;
  top: 100px;
  left: 0;
  right: 0;
  z-index: 900;
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: 0;
  padding: 8px 16px;
  background: ${({theme:e})=>e.semantic.surfaceElevated};
  color: ${({theme:e})=>e.semantic.text};
  border-bottom: 1px solid ${({theme:e})=>e.semantic.border};
`,Gn=`modulepreload`,Kn=function(e){return`/Portifolio/`+e},qn={},Jn=function(e){return e.pathname.endsWith(`.css`)},Yn=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw e[t]=void 0,n});return e[t]=i,i},$=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=Kn(t,n);let r=s(t),i=Jn(r);return Yn(qn,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}if((i?e.styles:e.all).has(r.href))return;let t=document.createElement(`link`);if(t.rel=i?`stylesheet`:Gn,i||(t.as=`script`),t.crossOrigin=``,t.href=r.href,a&&t.setAttribute(`nonce`,a),document.head.appendChild(t),i)return new Promise((e,n)=>{let i=a=>{t.removeEventListener(`load`,i),t.removeEventListener(`error`,i),a.type===`error`?n(Error(`Unable to preload CSS for ${r}`)):e(a)};t.addEventListener(`load`,i),t.addEventListener(`error`,i)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Xn=(0,f.lazy)(()=>$(()=>import(`./Home-DRKHOUDy.js`),__vite__mapDeps([0,1,2,3,4,5,6,7]))),Zn=(0,f.lazy)(()=>$(()=>import(`./About-d6UJrqOZ.js`),__vite__mapDeps([8,2,9,3,4,1,5]))),Qn=(0,f.lazy)(()=>$(()=>import(`./Projects-Dw2Tl2kY.js`),__vite__mapDeps([10,2,1,3,4,5,9]))),$n=(0,f.lazy)(()=>$(()=>import(`./Skills-CqBR8KqC.js`),__vite__mapDeps([11,2,1,3,4,5]))),er=(0,f.lazy)(()=>$(()=>import(`./Admin-BWEnE2so.js`),__vite__mapDeps([12,2,3,4,1,9,13]))),tr=ce([{element:o(nr,{}),errorElement:o(Q,{}),children:[{path:`/`,element:o(Xn,{})},{path:`/about`,element:o(Zn,{})},{path:`/projects`,element:o(Qn,{})},{path:`/skills`,element:o($n,{})},{path:`/contacts`,element:o(Q,{})}]},{path:`/admin`,element:o(er,{}),errorElement:o(Q,{})}],{basename:`/Portifolio/`.replace(/\/$/,``)||`/`});function nr(){let{switchTheme:e}=D(),{isLoading:t,error:n,retry:r}=X();return yn(),a(ee,{children:[o(Un,{toggleTheme:e}),t&&o(g,{role:`status`,"aria-live":`polite`,children:`Loading portfolio content.`}),n&&a(Wn,{role:`alert`,children:[`Portfolio API unavailable; showing local fallback.`,` `,n instanceof Error?n.message:`Unknown loading error.`,` `,o(`button`,{type:`button`,onClick:()=>void r(),children:`Retry`})]}),o(`main`,{children:o(f.Suspense,{fallback:o(x,{}),children:o(le,{})})}),o(vn,{}),o(An,{toggleTheme:e})]})}function rr(){let{theme:e}=D();return a(fe,{theme:e,children:[o(bn,{}),o(f.Suspense,{fallback:o(x,{}),children:o(de,{router:tr})})]})}var ir=[at],ar=({children:e})=>ir.reduce((e,t)=>o(t,{children:e}),e),or={minHeight:`100vh`,display:`flex`,flexDirection:`column`,alignItems:`center`,justifyContent:`center`,gap:`1rem`,padding:`1.5rem`,textAlign:`center`,background:`#1e1e1f`,color:`#fbfbfb`,fontFamily:`'Segoe UI', system-ui, sans-serif`},sr=class extends f.Component{state={error:null};static getDerivedStateFromError(e){return{error:e}}componentDidCatch(e,t){console.error(`Erro não tratado na renderização:`,e,t.componentStack)}render(){let{error:e}=this.state,{children:t,fallback:n}=this.props;return e?n||a(`main`,{role:`alert`,style:or,children:[o(`h1`,{style:{margin:0,fontSize:`1.5rem`},children:`Algo deu errado`}),o(`p`,{style:{margin:0,maxWidth:`40rem`,color:`#aeaeaf`},children:`A página não pôde ser exibida. Recarregue para tentar de novo.`}),o(`code`,{style:{maxWidth:`40rem`,padding:`0.5rem 0.75rem`,borderRadius:`6px`,background:`#2e2e2f`,color:`#fbfbfb`,fontSize:`0.85rem`,overflowWrap:`anywhere`},children:e.message}),o(`button`,{type:`button`,onClick:()=>window.location.reload(),style:{padding:`0.5rem 1rem`,borderRadius:`8px`,border:`1px solid #4e4e4f`,background:`transparent`,color:`inherit`,cursor:`pointer`},children:`Recarregar`})]}):t}},cr=new _e,lr=document.getElementById(`root`);if(!lr)throw Error(`Elemento #root não encontrado em index.html.`);(0,ye.createRoot)(lr).render(o(he,{client:cr,children:o(f.StrictMode,{children:o(sr,{children:o(ar,{children:o(rr,{})})})})}));export{Ve as A,ft as C,Re as D,Be as E,ze as O,gt as S,O as T,F as _,dn as a,It as b,on as c,pn as d,ln as f,sn as g,an as h,U as i,g as j,He as k,un as l,tn as m,X as n,Qt as o,cn as p,fn as r,rn as s,Z as t,nn as u,Lt as v,ht as w,vt as x,Pt as y};
const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/Home-CkupNbcJ.js","assets/seo-Tv8rPUCb.js","assets/rolldown-runtime-BWaJ3C7D.js","assets/vendor-rKtwcY0N.js","assets/vendor-BT0Vjsp1.css","assets/vendor-styled-D1bfoA-X.js","assets/vendor-router-9Y2BVB7G.js","assets/vendor-react-D_KYBOQq.js","assets/About-3Wdo8Dvh.js","assets/vendor-query-DOCzzDEP.js","assets/Projects-Bs37u2c3.js","assets/Skills-gemu_TUz.js","assets/Contact-Clash5vt.js","assets/Admin-BxO-4wx6.js","assets/Admin-D54U4KVN.css"])))=>i.map(i=>d[i]);
import{a as e}from"./rolldown-runtime-BWaJ3C7D.js";import{_ as t,a as n,b as r,c as i,d as a,f as o,g as s,h as c,i as ee,l as te,m as ne,o as re,p as ie,r as ae,u as oe,v as l}from"./vendor-rKtwcY0N.js";import{t as se}from"./vendor-react-D_KYBOQq.js";import{a as ce,i as le,o as ue,r as u,t as de}from"./vendor-router-9Y2BVB7G.js";import{a as fe,i as d,n as pe,r as f,t as me}from"./vendor-styled-D1bfoA-X.js";import{a as he,i as ge,n as _e,o as ve,r as ye}from"./vendor-query-DOCzzDEP.js";import{t as be}from"./vendor-supabase-C_NyX9DP.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var p=e(r()),xe=se(),Se=me`
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
`,Ce=f`
  background-color: rgba(128, 128, 128, 0.18);
  background-image: linear-gradient(
    90deg,
    rgba(128, 128, 128, 0) 0%,
    rgba(128, 128, 128, 0.3) 50%,
    rgba(128, 128, 128, 0) 100%
  );
  background-size: 200% 100%;
  background-repeat: no-repeat;
  animation: ${Se} 1.5s ease-in-out infinite;
  pointer-events: none;
  user-select: none;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`,we=d.div`
  ${Ce}
  width: ${({$width:e})=>e??`100%`};
  height: ${({$height:e})=>e??`1rem`};
  border-radius: ${({$radius:e})=>e??`8px`};
  display: block;
`,Te=d.div`
  ${Ce}
  width: ${({$size:e})=>e??`48px`};
  height: ${({$size:e})=>e??`48px`};
  border-radius: 50%;
  flex-shrink: 0;
`,m=d.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
`,h=d.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
`,Ee=d.div`
  width: ${({$width:e})=>e??`100%`};
  height: ${({$height:e})=>e??`auto`};
  padding: 20px;
  border-radius: 20px;
  border: 1px solid rgba(160, 160, 160, 0.5);
  background: transparent;
  box-sizing: border-box;
`,De=d.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`,g=d.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`,Oe=d.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  padding: 48px 20px;
  box-sizing: border-box;
`,ke=d.div`
  width: 100%;
  max-width: 620px;
  flex: 1 1 auto;
`,Ae=d.div`
  margin-block: 18px 10px;
`,je=d.div`
  margin-top: 18px;
`,Me=d.div`
  flex-shrink: 0;
  width: 500px;
  max-width: 100%;
`,Ne=d.div`
  width: 100%;
  max-width: 900px;
  margin-inline: auto;
`,Pe=d.div`
  width: 100%;
  max-width: 900px;
  margin-top: 60px;
`,Fe=d.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 30px;
`,Ie=d.main`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1rem;
  padding: 1rem;
  max-width: 1200px;
  margin: 0 auto;
  height: 76vh;
  overflow-y: auto;
`,Le=d.div`
  display: flex;
  flex-direction: column;
  width: 300px;
  height: 300px;
  border-radius: 10px;
  border: 1px solid rgba(160, 160, 160, 0.5);
  overflow: hidden;
`,Re=d.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
`,ze=d.div`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  padding: 0 16px 16px;
`,_=e=>{if(e!==void 0)return typeof e==`number`?`${e}px`:e},v=({width:e,height:n,radius:r})=>t(we,{$width:_(e),$height:_(n),$radius:_(r)}),Be=({size:e})=>t(Te,{$size:_(e)}),y=({lines:e=3,widths:n,lineHeight:r=14,gap:i=10})=>t(m,{style:{gap:_(i)},children:Array.from({length:e},(i,a)=>{let o=n?.[a]??(a===e-1&&e>1?`62%`:`100%`);return t(v,{width:o,height:r},a)})}),b=({label:e=`Carregando conteúdo…`,children:n})=>l(De,{role:`status`,"aria-live":`polite`,"aria-busy":`true`,children:[t(g,{children:e}),n]}),Ve=()=>t(b,{label:`Carregando apresentação…`,children:l(ke,{children:[l(h,{style:{justifyContent:`flex-start`,gap:`10px`},children:[t(Be,{size:16}),t(v,{width:168,height:16})]}),t(Ae,{children:t(v,{width:`78%`,height:38,radius:10})}),t(y,{lines:3,widths:[`100%`,`92%`,`58%`],lineHeight:14}),t(je,{children:t(v,{width:172,height:16})})]})}),He=()=>t(b,{label:`Carregando foto…`,children:t(Me,{children:t(Be,{size:`500px`})})}),Ue=()=>t(b,{label:`Carregando sobre mim…`,children:t(Ne,{children:l(m,{style:{gap:`22px`},children:[t(y,{lines:3,widths:[`100%`,`96%`,`72%`]}),t(y,{lines:2,widths:[`98%`,`64%`]}),t(y,{lines:2,widths:[`94%`,`48%`]})]})})}),We=()=>t(b,{label:`Carregando habilidades…`,children:t(Pe,{children:t(Fe,{children:Array.from({length:3},(e,n)=>l(Ee,{$width:`280px`,children:[l(h,{style:{marginBottom:`16px`},children:[t(v,{width:110,height:18}),t(v,{width:62,height:12})]}),t(m,{style:{gap:`14px`},children:Array.from({length:4},(e,n)=>l(h,{children:[t(v,{width:n%2==0?96:78,height:14}),t(v,{width:72,height:12})]},n))})]},n))})})}),Ge=()=>t(b,{label:`Carregando projetos…`,children:t(Ie,{children:Array.from({length:6},(e,n)=>l(Le,{children:[t(v,{width:`100%`,height:150,radius:`0`}),l(Re,{children:[t(v,{width:`70%`,height:20}),t(y,{lines:2,widths:[`100%`,`80%`],lineHeight:12,gap:8})]}),l(ze,{children:[t(v,{width:74,height:22}),t(v,{width:54,height:22})]})]},n))})}),Ke=()=>t(b,{label:`Carregando página…`,children:l(Oe,{children:[t(v,{width:`38%`,height:32,radius:10}),t(y,{lines:3,widths:[`100%`,`88%`,`64%`],lineHeight:14})]})}),qe=pe`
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
`;function Je(){if(!(`serviceWorker`in navigator))return;let e=()=>{navigator.serviceWorker.register(`/service-worker.js`).then(e=>{console.log(`SW registered: `,e.scope)}).catch(e=>{console.log(`SW registration failed: `,e)})};document.readyState===`complete`?e():window.addEventListener(`load`,e,{once:!0})}var x={mobile:`24.375rem`,tablet:`52.125rem`,laptop:`90rem`};function Ye(e,t){let{mobile:n,tablet:r,laptop:i}=x,a={mobile:`(max-width: ${n})`,tablet:`(min-width: calc(${n} + 1px)) and (max-width: ${r})`,laptop:`(min-width: calc(${r} + 1px)) and (max-width: ${i})`},o=e=>{let n=a[e];return n?f`
          @media ${n} {
            ${t}
          }
        `:f`
          ${t}
        `};return Array.isArray(e)?e.map(o):o(e)}var S={10:`#0C0C0C`,20:`#333`,30:`#3D3D3D`,40:`#555`,50:`#6B6B6B`,60:`#858585`,70:`#9A9A9A`,75:`#A6A6A6`,80:`#B8B8B8`,90:`#D6D6D6`,100:`#F2F2F2`,110:`#FBFBFB`},Xe={color:{dark:{10:`#1e1e1f`,20:`#2e2e2f`,30:`#3e3e3f`,40:`#4e4e4f`,50:`#5e5e5f`,60:`#6e6e6f`,70:`#7e7e7f`,80:`#8e8e8f`,90:`#9e9e9f`,100:`#aeaeaf`,110:`#fbfbfb`},light:{10:`#fbfbfb`,20:`#f2f2f2`,30:`#d6d6d6`,40:`#b8b8b8`,50:`#9a9a9a`,60:`#858585`,70:`#6b6b6b`,80:`#555`,90:`#3d3d3d`,100:`#333`,110:`#0c0c0c`}}},C={color:{dark:{10:`#fffae6`,20:`#ffefb1`,30:`#ffe78c`,40:`#ffdc57`,50:`#ffd536`,60:`#ffcb04`,70:`#e8b904`,80:`#b59003`,90:`#8c7002`,100:`#6b5502`,110:`#4e4e4f`},light:{10:`#4e4e4f`,20:`#6b5502`,30:`#8c7002`,40:`#b59003`,50:`#e8b904`,60:`#ffcb04`,70:`#ffd536`,80:`#ffdc57`,90:`#ffe78c`,100:`#ffefb1`,110:`#fffae6`}}},Ze={color:{dark:{10:`#e6f4ff`,20:`#b3d9ff`,30:`#80bdff`,40:`#4da2ff`,50:`#1a87ff`,60:`#006ed1`,70:`#005bb3`,80:`#004593`,90:`#003073`,100:`#001c54`,110:`#000735`},light:{10:`#000735`,20:`#001c54`,30:`#003073`,40:`#004593`,50:`#005bb3`,60:`#006ed1`,70:`#1a87ff`,80:`#4da2ff`,90:`#80bdff`,100:`#b3d9ff`,110:`#e6f4ff`}}},Qe={color:{dark:{10:`#f7f4f9`,20:`#ebe3ef`,30:`#d8c7df`,40:`#c3a8cc`,50:`#af89ba`,60:`#9b6aa8`,70:`#81558b`,80:`#67426d`,90:`#4d3050`,100:`#331e34`,110:`#19080e`},light:{10:`#19080e`,20:`#331e34`,30:`#4d3050`,40:`#67426d`,50:`#81558b`,60:`#9b6aa8`,70:`#af89ba`,80:`#c3a8cc`,90:`#d8c7df`,100:`#ebe3ef`,110:`#f7f4f9`}}},$e={color:{dark:{10:`#f2f8f4`,20:`#e1efe7`,30:`#c7e1ce`,40:`#aacdb1`,50:`#8cbb94`,60:`#6fa978`,70:`#558a5f`,80:`#3e6c47`,90:`#284e31`,100:`#112f1b`,110:`#001505`},light:{10:`#001505`,20:`#112f1b`,30:`#284e31`,40:`#3e6c47`,50:`#558a5f`,60:`#6fa978`,70:`#8cbb94`,80:`#aacdb1`,90:`#c7e1ce`,100:`#e1efe7`,110:`#f2f8f4`}}},et={dark:{1:{color:{1:Xe.color.dark,2:C.color.dark}},2:{color:{1:Ze.color.dark,2:$e.color.dark,3:Qe.color.dark}}},light:{1:{color:{1:Xe.color.light,2:C.color.light}},2:{color:{1:Ze.color.light,2:$e.color.light,3:Qe.color.light}}}},tt={light:{surface:S[110],surfaceElevated:S[100],border:S[90],text:S[10],textMuted:S[40],accent:C.color.light[30],accentStrong:C.color.light[20],onAccent:S[10],scrollbar:{track:S[100],thumb:S[60],thumbHover:S[40]}},dark:{surface:S[10],surfaceElevated:S[20],border:S[40],text:S[110],textMuted:S[75],accent:C.color.dark[60],accentStrong:C.color.dark[60],onAccent:S[10],scrollbar:{track:S[20],thumb:S[80],thumbHover:S[90]}}},nt={titles:f`
    padding: 0 100px;
  `,articleHeader:f`
    padding: 0 145px;

    @media (max-width: 600px) {
      padding: 20px;
    }
  `,articleBody:f`
    padding: 0 170px;

    @media (max-width: 600px) {
      padding: 0 20px;
    }
  `},rt={h1:f`
    font-family: 'Lexend', 'Open sans', sans-serif;
    font-size: 2.5rem;
    font-style: normal;
    font-weight: 800;
    line-height: 4.375rem;
  `,h2:f`
    font-family: 'Lexend', 'Open sans', sans-serif;
    font-size: 2rem;
    font-style: normal;
    font-weight: 800;
    line-height: 2.5rem;
  `,h3:f`
    font-family: 'Lexend', 'Open sans', sans-serif;
    font-size: 2rem;
    font-style: normal;
    font-weight: 700;
    line-height: 2.5rem;
  `,h4:f`
    font-family: 'Lexend', 'Open sans', sans-serif;
    font-size: 1.25rem;
    font-style: normal;
    font-weight: 700;
    line-height: 1.5625rem;
  `,h5:f`
    font-family: 'Lexend', 'Open sans', sans-serif;
    font-size: 0.875rem;
    font-style: normal;
    font-weight: 700;
    line-height: 1.09rem;
  `,btnEM:f`
    font-family: 'Lexend', 'Open sans', sans-serif;
    font-size: 1.5rem;
    font-style: normal;
    font-weight: 700;
    line-height: 1.25rem;
  `,normal:f`
    font-family: 'Inter', 'Open Sans', sans-serif;
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.5rem;
    letter-spacing: 0em;
    text-align: left;
  `,subtitle:f`
    font-family: 'Inter', 'Open Sans', sans-serif;
    font-size: 0.875rem;
    font-weight: 400;
    line-height: 1.5rem;
    letter-spacing: 0em;
    text-align: left;
  `,font:f`
    font-family: 'Inter', 'Open Sans', sans-serif;
    font-size: 0.81rem;
    font-weight: 400;
    line-height: 1.06rem;
    letter-spacing: 0em;
    text-align: left;
  `,credit:f`
    font-family: 'Inter', 'Open Sans', sans-serif;
    font-size: 0.75rem;
    font-weight: 400;
    line-height: 1.25rem;
    letter-spacing: 0em;
    text-align: left;
  `,btn:f`
    font-family: 'Inter', 'Open sans', sans-serif;
    font-size: 1.25rem;
    font-style: normal;
    font-weight: 700;
    line-height: 1.25rem;
  `,card:f`
    font-family: 'Inter', 'Open Sans', sans-serif;
    font-size: 1rem;
    font-weight: 700;
    line-height: 1.25rem;
  `},it=new class{constructor(e={},t={},n={}){this.colors=Object.assign(this.colors,e),this.typography=Object.assign(this.typography,t),this.breakpoints=Object.assign(this.breakpoints,n),Object.freeze(this)}mode=`dark`;colors={grayscale:S,modules:et.dark};semantic=tt.dark;spacing=nt;typography=rt;breakpoints=x;respondTo=Ye},at=new class{constructor(e={},t={},n={}){this.colors=Object.assign(this.colors,e),this.typography=Object.assign(this.typography,t),this.breakpoints=Object.assign(this.breakpoints,n),Object.freeze(this)}mode=`light`;colors={grayscale:S,modules:et.light};semantic=tt.light;spacing=nt;typography=rt;breakpoints=x;respondTo=Ye},w=`theme`,ot=(0,p.createContext)({}),st=e=>e===`light`||e===`dark`,ct=()=>{try{let e=window.localStorage.getItem(w);return e===null?null:st(e)?e:(window.localStorage.removeItem(w),null)}catch{return null}},lt=()=>typeof window>`u`?`light`:ct()||(window.matchMedia?.(`(prefers-color-scheme: dark)`)?.matches??!1?`dark`:`light`),ut=({children:e})=>{let[n,r]=(0,p.useState)(lt);(0,p.useEffect)(()=>{try{window.localStorage.setItem(w,n)}catch{}document.documentElement.dataset.theme=n,document.documentElement.style.colorScheme=n},[n]),(0,p.useEffect)(()=>{Je()},[]);let i=(0,p.useCallback)(()=>{r(e=>e===`light`?`dark`:`light`)},[]),a=n===`dark`?it:at,o=(0,p.useMemo)(()=>({themeMode:n,switchTheme:i,theme:a}),[n,i,a]);return t(ot.Provider,{value:o,children:e})},T=()=>(0,p.useContext)(ot);function E({message:e,statusCode:n}){return l(`div`,{children:[t(`h1`,{children:`Ops! Parece que algo de errado aconteceu:`}),l(`p`,{children:[`Status code: `,n||500]}),l(`p`,{children:[`Erro: `,e||`Erro ao carregar a página`]})]})}var dt=d.nav`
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
`,D=e=>typeof e==`object`&&!!e&&!Array.isArray(e),ft=`portfolio.supabase-auth-session`,pt=()=>({url:`https://vwrnwqiehcyoilyreyvq.supabase.co`,anonKey:`sb_publishable_75HA8Wv_rS4NOkayd-_oAQ_liLHq5lx`}),mt=[{match:/invalid login credentials/i,message:`Email or password is incorrect.`},{match:/email not confirmed/i,message:`Confirm your email address before signing in.`},{match:/email logins are disabled/i,message:`Email sign-in is not enabled in Supabase Authentication.`},{match:/user already registered/i,message:`That email address already has an account.`},{match:/over request rate limit|too many/i,message:`Too many attempts. Try again in a few minutes.`},{match:/unauthorized|provider/i,message:`This sign-in method is not enabled in Supabase Authentication.`},{match:/Failed to fetch|NetworkError|network/i,message:`Could not reach Supabase Authentication. Check your connection.`}],O=null,k=()=>{if(!O){let{url:e,anonKey:t}=pt();O=be(e,t)}return O},ht=e=>{if(!e.email)throw Error(`The signed-in account has no email address.`);return{uid:e.id,email:e.email}},gt=e=>{let t=D(e)&&typeof e.message==`string`?e.message:``,n=mt.find(({match:e})=>e.test(t));return n?Error(n.message):e instanceof Error&&t?e:Error(`Supabase Authentication failed.`)},_t=e=>{try{window.sessionStorage.setItem(ft,JSON.stringify(e))}catch{}},vt=()=>{try{window.sessionStorage.removeItem(ft)}catch{}},yt=async(e,t)=>{try{let{data:n,error:r}=await k().auth.signInWithPassword({email:e.trim(),password:t});if(r)throw r;let i=n.user??n.session?.user;if(!i)throw Error(`Supabase Authentication did not return a user.`);let a=ht(i);return _t(a),a}catch(e){throw gt(e)}},bt=async()=>{let e=k().auth,{data:t}=await e.getSession(),n=t.session;if(!n?.access_token)throw Error(`Sign in before making an admin request.`);if((n.expires_at??0)*1e3-Date.now()<6e4){let{data:t}=await e.refreshSession(),n=t.session?.access_token;if(n)return n}if(!n.access_token.trim())throw Error(`Access token is missing or expired. Sign in again.`);return n.access_token},xt=e=>{try{return e?.user?ht(e.user):null}catch{return null}},St=e=>{let{data:t}=k().auth.onAuthStateChange((t,n)=>{let r=xt(n);r&&_t(r),e(r??null)});return()=>t.subscription.unsubscribe()},Ct=async()=>{vt();try{await k().auth.signOut()}catch{}},wt=[`skills`,`skillsDetails`],Tt=e=>wt.includes(e),Et=[`ptBR`,`enUS`],Dt=(e,t,n)=>t?.[n]?.trim()||(e?.trim()?e:Et.map(e=>t?.[e]?.trim()).find(e=>!!e)??e),A=e=>{if(!D(e))return;let t={};for(let n of Et)typeof e[n]==`string`&&(t[n]=e[n]);return Object.keys(t).length>0?t:void 0},Ot=e=>{if(D(e)&&typeof e.name==`string`)return{name:e.name,...typeof e.level==`number`?{level:e.level}:{},...A(e.translations)?{translations:A(e.translations)}:{}}},kt=e=>{if(!D(e)||typeof e.title!=`string`||!Array.isArray(e.skills))return;let t=e.skills.map(Ot);if(!t.some(e=>e===void 0))return{title:e.title,skills:t,...A(e.translations)?{translations:A(e.translations)}:{}}},At=e=>D(e)&&(e.language===`ptBR`||e.language===`enUS`)&&Array.isArray(e.items),jt=e=>{let t=e.find(e=>e.language===`ptBR`)?.items??[],n=e.find(e=>e.language===`enUS`)?.items??[],r=t.length>0?t:n,i=t.length>0?n:[];return r.map((e,t)=>{let n=i[t]?.title?.trim();return{title:e.title,skills:e.skills.filter(e=>(e.name?.trim()??``)!==``).map(e=>({...e,name:e.name.trim()})),...n&&n!==e.title?{translations:{enUS:n}}:{}}})},Mt=e=>{if(!Array.isArray(e))return;if(e.some(At))return jt(e.filter(At));let t=e.map(kt).filter(e=>e!==void 0);return t.length===e.length?t:void 0},Nt=(e,t)=>e.map(e=>({...e,title:Dt(e.title,e.translations,t),skills:e.skills.map(e=>({...e,name:Dt(e.name,e.translations,t)})).filter(e=>e.name.trim()!==``)})),j={ptBR:[`Oi, o script vai aqui! Como ja dito no nosso contato inicial eu sou o Erik, tenho o script da idade vai aqui anos.`,`Desenvolvedor Web Full Stack que mora em Guarulhos, SP. `,`Uma das minhas paixões é o código e outras incluem, treinar na academia, meus gatos e peixes, escutar música, assistir animações e séries, ter ideias e minha familia.`,`Eu procuro sempre estar praticando o que ja sei e sempre aberto a aprender coisas novas.`,`Eu almejo ser o melhor programador possível, para poder transformar a vida de pessoas através da tecnologia.`],enUS:[`Hi, o script vai aqui! I'm Erik, I'm o script da idade vai aqui years old.`,`Full Stack Web Developer living in Guarulhos, SP. `,`One of my passions is coding and others include, training in the gym, my pets and fish, listening to music, watching animations and TV series, having ideas and my family.`,`I seek always to practice what I know and always open to learn new things.`,`I'm looking forward to be the best programmer I can be, to be able to transform people's lives using technology.`]},Pt={navigation:[{language:`ptBR`,items:[{name:`Inicio`,link:`/`},{name:`Sobre`,link:`/about`},{name:`Projetos`,link:`/projects`},{name:`Habilidades`,link:`/skills`},{name:`Contato`,link:`/contact`}]},{language:`enUS`,items:[{name:`Home`,link:`/`},{name:`About`,link:`/about`},{name:`Projects`,link:`/projects`},{name:`Skills`,link:`/skills`},{name:`Contact`,link:`/contact`}]}],footer:[{language:`ptBR`,items:[{name:`LinkedIn`,link:`https://www.linkedin.com/in/erikferreiralima/`},{name:`GitHub`,link:`https://github.com/Erik-EFL`}]},{language:`enUS`,items:[{name:`LinkedIn`,link:`https://www.linkedin.com/in/erikferreiralima/`},{name:`GitHub`,link:`https://github.com/Erik-EFL`}]}],footerCopyright:[{language:`ptBR`,items:[{copyright:`© 2022 Todos os direitos reservados a Erik Ferreira Lima`}]},{language:`enUS`,items:[{copyright:`© 2022 All rights reserved by Erik Ferreira Lima`}]}],home:[{language:`ptBR`,items:[{circle:`Sou`,name:`Erik Ferreira Lima`,title:`Desenvolvedor Front-end`,description:[`Apaixonado por tecnologia e programação.`,`Criatividade, empenho e dedicação para entregar o melhor resultado.`,`Quer saber um pouco mais? `],link:`Sobre o desenvolvedor`}]},{language:`enUS`,items:[{circle:`I'm`,name:`Erik Ferreira Lima`,title:`Front-end Developer`,description:[`Passionate about technology and programming.`,`Creativity, patience and dedication to deliver the best result.`,`Want to know more? `],link:`About the developer`}]}],about:[{language:`ptBR`,items:[{description:["Oi 'aqui vai o javascript'! Como ja dito no nosso contato inicial eu sou o Erik, tenho ${calculateAge('1995-04-11')} anos.",`Desenvolvedor Web Full Stack que mora em Guarulhos, SP. `,`Uma das minhas paixões é o código e outras incluem, treinar na academia, meus gatos e peixes, escutar música, assistir animações e séries, ter ideias e minha familia.`,`Eu procuro sempre estar praticando o que ja sei e sempre aberto a aprender coisas novas.`,`Eu almejo ser o melhor programador possível, para poder transformar a vida de pessoas através da tecnologia."`]}]},{language:`enUS`,items:[{description:["Hi 'aqui vai o javascript'! I'm Erik, I'm ${calculateAge('1995-04-11')} years old.",`Full Stack Web Developer living in Guarulhos, SP. `,`One of my passions is coding and others include, training in the gym, my pets and fish, listening to music, watching animations and TV series, having ideas and my family.`,`I seek always to practice what I know and always open to learn new things.`,`I'm looking forward to be the best programmer I can be, to be able to transform people's lives using technology."`]}]}],skills:[{title:`Soft Skills`,skills:[{name:`Boa comunicação`,translations:{enUS:`Good communication`}},{name:`Resolução de problemas`,translations:{enUS:`Problem solving`}},{name:`Gestão de tempo`,translations:{enUS:`Time management`}},{name:`Criatividade`,translations:{enUS:`Creativity`}},{name:`Empatia`,translations:{enUS:`Patience`}},{name:`Resiliencia`,translations:{enUS:`Resiliency`}},{name:`Gestão de conflitos`,translations:{enUS:`Conflict management`}},{name:`Liderança`,translations:{enUS:`Leadership`}}]},{title:`Linguagens`,translations:{enUS:`Languages`},skills:[{name:`Javascript`,level:4},{name:`Typescript`,level:4},{name:`Python`,level:3},{name:`C#`,level:3}]}],skillsDetails:[{title:`Front-end`,skills:[{name:`React`,level:4},{name:`Next.js`,level:4},{name:`HTML`,level:5},{name:`CSS`,level:5},{name:`Sass`,level:4},{name:`Styled Components`,level:4},{name:`Bootstrap`,level:3},{name:`Tailwind`,level:4},{name:`Material UI`,level:4},{name:`Chakra UI`,level:4},{name:`Context API`,level:4},{name:`Redux`,level:4},{name:`React Hooks`,level:4},{name:`Figma`,level:4}]},{title:`Back-end`,skills:[{name:`Node.js`,level:4},{name:`Express`,level:4},{name:`Nest.js`,level:4},{name:`MongoDB`,level:4},{name:`PostgreSQL`,level:3},{name:`MySQL`,level:3},{name:`Prisma`,level:4},{name:`Sequelize`,level:4},{name:`TypeORM`,level:4},{name:`Insomnia`,level:4},{name:`Postman`,level:4}]},{title:`Testes`,translations:{enUS:`Tests`},skills:[{name:`Jest`,level:4},{name:`Cypress`,level:4},{name:`React Testing Library`,level:4}]},{title:`DevOps`,skills:[{name:`Docker`,level:4},{name:`Git`,level:4},{name:`GitHub`,level:4},{name:`Azure`,level:4},{name:`Docker Compose`,level:4},{name:`Heroku`,level:3},{name:`Vercel`,level:3}]},{title:`Ferramentas`,translations:{enUS:`Tools`},skills:[{name:`VS Code`,level:5},{name:`Visual Studio`,level:4},{name:`Jira`,level:3},{name:`Trello`,level:3},{name:`Slack`,level:3}]},{title:`Idiomas`,translations:{enUS:`Spoken languages`},skills:[{name:`Português`,level:5,translations:{enUS:`Portuguese`}},{name:`Inglês`,level:4,translations:{enUS:`English`}}]},{title:`Outras habilidades`,translations:{enUS:`Other skills`},skills:[{name:`Scrum`},{name:`Kanban`},{name:`OOP`},{name:`SOLID`},{name:`Clean Code`}]}]},M=[`navigation`,`footer`,`footerCopyright`,`home`,`about`,`skills`,`skillsDetails`],N=e=>typeof e==`string`,Ft=e=>e===`ptBR`||e===`enUS`,It=e=>D(e)&&N(e.name)&&N(e.link),Lt=e=>D(e)&&N(e.copyright),Rt=e=>D(e)&&N(e.circle)&&N(e.name)&&N(e.title)&&Array.isArray(e.description)&&e.description.every(N)&&N(e.link),zt=e=>D(e)&&Array.isArray(e.description)&&e.description.every(N),P=(e,t)=>Array.isArray(e)&&e.every(e=>D(e)&&Ft(e.language)&&Array.isArray(e.items)&&e.items.every(t)),F=(e,t,n)=>{let r=N(n)?{_id:n}:{};switch(e){case`navigation`:return P(t,It)?{...r,key:e,value:t}:void 0;case`footer`:return P(t,It)?{...r,key:e,value:t}:void 0;case`footerCopyright`:return P(t,Lt)?{...r,key:e,value:t}:void 0;case`home`:return P(t,Rt)?{...r,key:e,value:t}:void 0;case`about`:return P(t,zt)?{...r,key:e,value:t}:void 0;case`skills`:case`skillsDetails`:{let n=Mt(t);return n?{...r,key:e,value:n}:void 0}default:return}},Bt={...Pt,about:[{language:`ptBR`,items:[{description:j.ptBR}]},{language:`enUS`,items:[{description:j.enUS}]}]};if(!(e=>D(e)&&M.every(t=>F(t,e[t])!==void 0))(Bt))throw Error(`Static portfolio content does not match the IData schema.`);var Vt=Bt,Ht=e=>{let t=Array.isArray(e)?e:D(e)&&Array.isArray(e.data)?e.data:null;if(!t)throw Error(`The rows API response must be an array.`);let n=[];return t.forEach((e,t)=>{if(!D(e))throw Error(`The rows API response contains an invalid row at index ${t}.`);if(!M.some(t=>t===e.key))return;if(e._id!==void 0&&typeof e._id!=`string`)throw Error(`The rows API response contains an invalid row ID at index ${t}.`);let r=F(e.key,e.value,e._id);if(!r)throw Error(`The rows API response contains invalid section data at index ${t}.`);n.push(r)}),n},Ut=e=>{let t={...Vt};return e.forEach(e=>{switch(e.key){case`navigation`:t.navigation=e.value;break;case`footer`:t.footer=e.value;break;case`footerCopyright`:t.footerCopyright=e.value;break;case`home`:t.home=e.value;break;case`about`:t.about=e.value;break;case`skills`:t.skills=e.value;break;case`skillsDetails`:t.skillsDetails=e.value;break;default:return e}}),t},I=(e,t)=>e.find(e=>e.language===t)?.items??[],Wt=(e,t)=>{let n=I(e.home,t)[0]??{circle:``,name:``,title:``,description:[],link:``};return{navigation:I(e.navigation,t),footer:I(e.footer,t),footerCopyright:I(e.footerCopyright,t),home:n,about:I(e.about,t)[0]?.description??j[t],skills:Nt(e.skills,t),skillsDetails:Nt(e.skillsDetails,t)}},Gt=(e,t)=>{if(!D(t))return;let n=Object.keys(t);if(n.length===1&&n[0]===e)return F(e,t[e])},Kt=(e,t)=>JSON.stringify({[e]:t},null,2),qt=[`home`,`about`,`skills`,`projects`,`contact`],Jt={"/":`home`,"/about":`about`,"/skills":`skills`,"/projects":`projects`,"/contact":`contact`,"/contacts":`contact`},Yt=(e,t=`/`)=>{let n=e,r=t.replace(/\/+$/,``);return r&&(n===r||n.startsWith(`${r}/`))&&(n=n.slice(r.length)),n.startsWith(`/`)||(n=`/${n}`),n=n.replace(/\/+$/,``)||`/`,Jt[n]},Xt=`portfolio.visitor`,Zt=/^[A-Za-z0-9-]{8,64}$/,Qt=()=>{try{return window.localStorage}catch{return}},$t=()=>{try{if(typeof crypto<`u`&&typeof crypto.randomUUID==`function`)return crypto.randomUUID()}catch{}return`v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`},en=(e=Qt()??null)=>{if(!e)return``;try{let t=e.getItem(Xt);if(t&&Zt.test(t))return t;let n=$t();return e.setItem(Xt,n),n}catch{return``}},tn=e=>!e.apiUrl||e.doNotTrack?!1:e.isProduction||e.isTrackingEnabled,nn=4e3,rn=async({path:e,language:t})=>{let n=`https://vwrnwqiehcyoilyreyvq.supabase.co/functions/v1/api`.replace(/\/+$/,``);if(!tn({isProduction:!0,isTrackingEnabled:!1,apiUrl:n,doNotTrack:typeof navigator<`u`&&(navigator.doNotTrack===`1`||navigator.msDoNotTrack===`1`)}))return;let r=en();if(r)try{await fetch(`${n}/api/analytics/pageview`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({path:e,language:t,visitorId:r}),keepalive:!0,signal:AbortSignal.timeout(nn)})}catch{}},L=e=>typeof e==`object`&&!!e&&!Array.isArray(e),R=e=>typeof e==`number`&&Number.isFinite(e)&&e>0?Math.trunc(e):0,an=e=>{let t=L(e)?e:{};return qt.reduce((e,n)=>({...e,[n]:R(t[n])}),{})},on=e=>{let t=L(e)?e:{};return{ptBR:R(t.ptBR),enUS:R(t.enUS)}},sn=e=>{if(!L(e)||!Array.isArray(e.days)||!L(e.totals))throw Error(`The analytics API returned an invalid response.`);let t=e.days.map((e,t)=>{if(!L(e)||typeof e.date!=`string`)throw Error(`The analytics API returned an invalid day at index ${t}.`);return{date:e.date,views:R(e.views),visitors:R(e.visitors),paths:an(e.paths),languages:on(e.languages)}}),n=e.totals;return{generatedAt:typeof e.generatedAt==`string`?e.generatedAt:``,timeZone:typeof e.timeZone==`string`?e.timeZone:``,days:t,totals:{views:R(n.views),visitors:R(n.visitors),paths:an(n.paths),languages:on(n.languages),days:R(n.days)}}},z=class extends Error{status;constructor(e,t){super(t),this.name=`AdminApiError`,this.status=e}},cn=[`resume-availability`],B=()=>`https://vwrnwqiehcyoilyreyvq.supabase.co/functions/v1/api`.replace(/\/+$/,``),ln=async e=>{try{let t=await e.json();if(D(t)){if(typeof t.message==`string`)return t.message;if(typeof t.error==`string`)return t.error;if(D(t.error)){let{code:e,message:n}=t.error;if(typeof n==`string`)return typeof e==`string`&&e?`${n} (${e})`:n;if(typeof e==`string`&&e)return e}}}catch{}return`Admin API request failed (${e.status}).`},V=async e=>{let t=new Headers(e),n;try{n=await bt()}catch(e){let t=e instanceof Error?` ${e.message}`:``;throw Error(`Unable to obtain a valid Supabase access token.${t}`)}if(!n.trim())throw Error(`Access token is missing or expired. Sign in again.`);return t.set(`Authorization`,`Bearer ${n}`),t},H=async e=>{if(!e.ok){let t=await ln(e);throw e.status===401||e.status===403?new z(e.status,`Server authorization denied this action: ${t}`):new z(e.status,t)}},un=8e3,U=(e,t={})=>fetch(e,{...t,signal:t.signal??AbortSignal.timeout(un)}),dn=async()=>{let e=await U(`${B()}/api/rows`);return await H(e),Ht(await e.json())},fn=async()=>{let e=await U(`${B()}/api/session`,{headers:await V()});await H(e);let t=await e.json();if(!D(t)||typeof t.email!=`string`||typeof t.role!=`string`)throw Error(`The admin session API returned an invalid response.`);return{email:t.email,role:t.role}},pn=async e=>{let t=await U(`${B()}/api/rows`,{method:`POST`,headers:await V({"Content-Type":`application/json`}),body:JSON.stringify(e)});await H(t);let n=await t.json().catch(()=>null);if(n===null)return[];try{return Ht(n)}catch{return[]}},mn=async e=>{await H(await U(`${B()}/api/rows`,{method:`PUT`,headers:await V({"Content-Type":`application/json`}),body:JSON.stringify(e)}))},hn=async e=>{await H(await U(`${B()}/api/rows`,{method:`DELETE`,headers:await V({"Content-Type":`application/json`}),body:JSON.stringify(e)}))},gn=async(e,t)=>{await H(await U(`${B()}/api/resumes/${e}`,{method:`POST`,headers:await V({"Content-Type":`application/pdf`}),body:t}))},_n=e=>`${`https://vwrnwqiehcyoilyreyvq.supabase.co/functions/v1/api`.replace(/\/+$/,``)}/api/resumes/${e}`,vn=async()=>{let e=await U(`${B()}/api/resumes`);await H(e);let t=await e.json();if(!D(t)||typeof t.ptBR!=`boolean`||typeof t.enUS!=`boolean`)throw Error(`The resume availability API returned an invalid response.`);return{ptBR:t.ptBR,enUS:t.enUS}},yn=async e=>{let t=_n(e);if(!t)throw Error(`Resume downloads are not configured: set PORTFOLIO_ADMIN_API_URL.`);let n=await U(t);await H(n);let r=await n.blob();if(r.type&&r.type!==`application/pdf`)throw Error(`The resume endpoint did not return a PDF.`);let i=URL.createObjectURL(r),a=document.createElement(`a`);a.href=i,a.download=`resume-${e}.pdf`,document.body.append(a),a.click(),a.remove(),window.setTimeout(()=>URL.revokeObjectURL(i),1e3)},bn=[`portfolio-content-rows`],xn=[`analytics-summary`],Sn=async e=>{let t=typeof e==`number`?`?days=${e}`:``,n=await U(`${B()}/api/analytics${t}`,{headers:await V()});return await H(n),sn(await n.json())},W=`language`,Cn=`ptBR`,wn=2500,Tn=()=>{try{let e=localStorage.getItem(W);if(e===`ptBR`||e===`enUS`)return e}catch(e){console.error(`Error reading ${W}: ${e}`)}return Cn},G=i()(e=>({language:Tn(),changeLanguage:t=>{try{localStorage.setItem(W,t)}catch(e){console.error(`Error setting ${W}: ${e}`)}e({language:t})}})),K=()=>{let e=G(e=>e.language),t=G(e=>e.changeLanguage),n=_e({queryKey:bn,queryFn:dn,retry:!1,networkMode:`always`,refetchOnMount:!1,refetchOnWindowFocus:!1,refetchOnReconnect:!1,staleTime:3e5}),[r,i]=(0,p.useState)(!1);return(0,p.useEffect)(()=>{if(!n.isPending){i(!0);return}let e=setTimeout(()=>i(!0),wn);return()=>clearTimeout(e)},[n.isPending]),{language:e,changeLanguage:t,data:(0,p.useMemo)(()=>Wt(Ut(n.data??[]),e),[n.data,e]),isLoading:!r,error:n.error,retry:n.refetch}},En=[{link:`/`,icon:ie,fallback:`Início`},{link:`/about`,icon:a,fallback:`Sobre`},{link:`/skills`,icon:oe,fallback:`Habilidades`},{link:`/projects`,icon:te,fallback:`Projetos`},{link:`/contact`,icon:o,fallback:`Contato`}];function Dn(){let{data:e}=K(),{themeMode:n,switchTheme:r}=T(),i=n===`dark`;return l(dt,{"aria-label":`Navegação principal`,children:[En.map(({link:n,icon:r,fallback:i})=>{let a=e.navigation.find(e=>e.link===n)?.name;return l(u,{to:n,end:n===`/`,className:({isActive:e})=>e?`mobileLinks active`:`mobileLinks`,children:[t(`span`,{className:`mobileIcon`,"aria-hidden":`true`,children:t(r,{})}),a??i]},n)}),l(`button`,{type:`button`,className:`mobileLinks mobileThemeButton`,onClick:r,"aria-pressed":i,"aria-label":i?`Ativar tema claro`:`Ativar tema escuro`,children:[t(`span`,{className:`mobileIcon`,"aria-hidden":`true`,children:t(i?c:ne,{})}),i?`Claro`:`Escuro`]})]})}var On=()=>{let{pathname:e}=ue();(0,p.useEffect)(()=>{let t=Yt(e,`/Portifolio/`);if(!t)return;let{language:n}=G.getState();rn({path:t,language:n})},[e])},kn=d.label`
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
`,An=re(),jn=d.input``;function Mn({type:e,name:n,id:r,ariaLabel:i,ariaRequired:a,classNew:o,checked:s,onChange:c}){return t(jn,{className:o,type:e,name:n,id:r,"aria-label":i,"aria-required":a,checked:s,onChange:c})}var Nn=d.img`
  object-fit: contain;
`;function q({src:e,alt:n,w:r,h:i,loading:a=`lazy`,...o}){return t(Nn,{...o,src:e,alt:n,width:r,height:i,loading:a,decoding:`async`})}function Pn(){let{language:e,changeLanguage:n}=K(),{countryflags:r}=(0,An.useCountryInfo)(),i=e===`enUS`,a=r.find(({name:e})=>e?.common===`Brazil`),o=r.find(({name:e})=>e?.common===`United States`);return l(kn,{className:`toggleTheme`,children:[t(q,{src:a?.flags?.svg,loading:`lazy`,w:`30`,h:`30`,alt:`imagem de bandeira do brasil`}),t(Mn,{type:`checkbox`,classNew:`check`,name:`language`,ariaLabel:`pt-BR / en-US`,checked:i,onChange:()=>{n(i?`ptBR`:`enUS`)}}),t(q,{src:o?.flags?.svg,loading:`lazy`,w:`30`,h:`30`,alt:`imagem de bandeira dos estados unidos`})]})}var Fn=d.div`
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
`;function In({number:e,toggleTheme:r}){let{themeMode:i,switchTheme:a}=T(),o=r??a;return l(Fn,{className:`checkTheme`,children:[t(Mn,{type:`checkbox`,id:`change-Theme-color-${e}`,classNew:`check-box-change-Theme-color`,name:`check-box-change-Theme-color`,onChange:o,checked:i===`dark`,ariaLabel:`check-box-change-Theme-color`}),l(`label`,{className:`label`,htmlFor:`change-Theme-color-${e}`,children:[t(ae,{className:`fa-moon`,icon:ee}),t(ae,{className:`fa-sun`,icon:n}),t(`div`,{className:`ball`})]})]})}var Ln=d.footer`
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
`;function Rn({toggleTheme:e}){let{data:n}=K(),r=n.footerCopyright[0]?.copyright;return t(Ln,{children:l(`div`,{className:`container-footer`,children:[t(`p`,{children:r}),t(Pn,{}),t(In,{toggleTheme:e,number:2})]})})}var zn=d.div`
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
`;function J(){return l(zn,{className:`icon-social-media`,children:[t(`a`,{className:`icons`,href:`https://www.linkedin.com/in/erikferreiralima/`,target:`_blank`,"aria-label":`Linkedin Profile`,rel:`noreferrer`,children:t(`i`,{className:`icon ri-linkedin-fill`})}),t(`a`,{className:`icons`,href:`https://github.com/Erik-EFL`,target:`_blank`,"aria-label":`Github Profile`,rel:`noreferrer`,children:t(`i`,{className:`icon ri-github-line`})}),t(`a`,{className:`icons`,href:`https://www.instagram.com/oi.erik.lima/`,target:`_blank`,"aria-label":`Instagram Profile`,rel:`noreferrer`,children:t(`i`,{className:`icon ri-instagram-line`})})]})}function Bn({className:e,size:n,title:r=`ERIK-FL`}){return l(`svg`,{xmlns:`http://www.w3.org/2000/svg`,viewBox:`0 0 750 300`,className:e,width:n??`100%`,height:n??`100%`,role:`img`,"aria-label":r,children:[t(`title`,{children:r}),l(`g`,{stroke:`#FF8C00`,strokeLinecap:`round`,strokeLinejoin:`round`,children:[l(`g`,{fill:`none`,strokeWidth:`2.5`,children:[t(`path`,{d:`M 60 210 C 30 180, 15 130, 20 90 C 25 45, 60 20, 100 20 C 145 20, 180 50, 180 95 C 180 135, 165 180, 140 210`}),t(`path`,{d:`M 63 207 C 35 175, 20 135, 25 85 C 32 40, 68 15, 102 15 C 148 15, 185 45, 184 90 C 183 130, 168 175, 137 207`}),t(`path`,{d:`M 58 212 C 28 178, 12 125, 18 92 C 23 48, 58 22, 98 22 C 140 22, 176 52, 176 98 C 176 138, 162 182, 142 212`}),t(`path`,{d:`M 70 130 Q 80 140, 90 190 Q 95 210, 100 210 Q 105 210, 110 190 Q 120 140, 130 130 Q 115 145, 100 130 Q 85 145, 70 130 Z`}),t(`path`,{d:`M 72 132 Q 82 142, 92 188 Q 100 208, 108 188 Q 118 142, 128 132 Q 113 147, 100 132 Q 87 147, 72 132`}),t(`path`,{d:`M 100 130 L 100 210`}),t(`path`,{d:`M 60 215 C 75 220, 125 220, 140 215 C 135 228, 65 228, 60 215 Z`}),t(`path`,{d:`M 62 225 C 77 232, 123 232, 138 225 C 133 238, 67 238, 62 225 Z`}),t(`path`,{d:`M 65 235 C 80 242, 120 242, 135 235 C 130 248, 70 248, 65 235 Z`}),t(`path`,{d:`M 70 245 C 83 252, 117 252, 130 245 C 125 258, 75 258, 70 245 Z`}),t(`path`,{d:`M 75 255 C 85 262, 115 262, 125 255 C 120 266, 80 266, 75 255 Z`}),t(`path`,{d:`M 82 265 C 90 270, 110 270, 118 265 C 112 273, 88 273, 82 265 Z`})]}),t(`text`,{x:`220`,y:`200`,fill:`#FF8C00`,stroke:`none`,fontFamily:`'Chalkboard', 'Comic Sans MS', cursive, sans-serif`,fontSize:`95`,fontWeight:`bold`,letterSpacing:`4`,children:`ERIK-EFL`})]})]})}var Vn=d.div`
  height: auto;
  width: 30%;
  display: flex;
  align-items: center;
  justify-content: start;
`;function Hn(){return t(Vn,{className:`logo`,children:t(Bn,{})})}var Un=d.nav`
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
`;function Wn({label:e}){let[n,r]=(0,p.useState)(!1);return l(Un,{className:`menuContacts`,children:[t(`button`,{className:`${n?`is-open`:`is-closed`} menu`,type:`button`,onClick:()=>r(e=>!e),"aria-expanded":n,children:e}),t(`div`,{className:`${n?`is-open`:`is-closed`} contacts`,children:t(J,{})})]})}var Gn=d.nav`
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
`,Kn=d.div`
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
`,qn=`/contact`;function Jn(){let{data:e}=K(),{navigation:n}=e,r=n.find(({link:e})=>e===qn),i=n.filter(({link:e})=>e!==qn);return t(Gn,{className:`navMenu`,children:l(Kn,{className:`completeMenu`,children:[i.map(({link:e,name:n})=>t(u,{to:e,className:({isActive:e})=>e?`active`:`inactive`,children:n},e)),t(Wn,{label:r?.name??`Contato`})]})})}var Yn=d.header`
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
`;function Xn({toggleTheme:e}){return t(Yn,{children:l(`div`,{className:`header-internal`,children:[t(Hn,{}),t(Jn,{}),t(J,{}),t(In,{toggleTheme:e,number:1})]})})}var Zn=d.p`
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
`;function Qn(){let{switchTheme:e}=T(),{isLoading:n,error:r,retry:i}=K();return On(),l(s,{children:[t(Xn,{toggleTheme:e}),n&&t(g,{role:`status`,"aria-live":`polite`,children:`Loading portfolio content.`}),r&&l(Zn,{role:`alert`,children:[`Portfolio API unavailable; showing local fallback.`,` `,r instanceof Error?r.message:`Unknown loading error.`,` `,t(`button`,{type:`button`,onClick:()=>void i(),children:`Retry`})]}),t(`main`,{children:t(p.Suspense,{fallback:t(Ke,{}),children:t(le,{})})}),t(Dn,{}),t(Rn,{toggleTheme:e})]})}var $n=`modulepreload`,er=function(e){return`/Portifolio/`+e},tr={},nr=function(e){return e.pathname.endsWith(`.css`)},rr=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw e[t]=void 0,n});return e[t]=i,i},Y=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=er(t,n);let r=s(t),i=nr(r);return rr(tr,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}if((i?e.styles:e.all).has(r.href))return;let t=document.createElement(`link`);if(t.rel=i?`stylesheet`:$n,i||(t.as=`script`),t.crossOrigin=``,t.href=r.href,a&&t.setAttribute(`nonce`,a),document.head.appendChild(t),i)return new Promise((e,n)=>{let i=a=>{t.removeEventListener(`load`,i),t.removeEventListener(`error`,i),a.type===`error`?n(Error(`Unable to preload CSS for ${r}`)):e(a)};t.addEventListener(`load`,i),t.addEventListener(`error`,i)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},ir=(0,p.lazy)(()=>Y(()=>import(`./Home-CkupNbcJ.js`),__vite__mapDeps([0,1,2,3,4,5,6,7]))),ar=(0,p.lazy)(()=>Y(()=>import(`./About-3Wdo8Dvh.js`),__vite__mapDeps([8,2,1,3,4,9,5]))),or=(0,p.lazy)(()=>Y(()=>import(`./Projects-Bs37u2c3.js`),__vite__mapDeps([10,2,1,3,4,5,9]))),sr=(0,p.lazy)(()=>Y(()=>import(`./Skills-gemu_TUz.js`),__vite__mapDeps([11,2,1,3,4,5]))),cr=(0,p.lazy)(()=>Y(()=>import(`./Contact-Clash5vt.js`),__vite__mapDeps([12,1,2,3,4,5]))),lr=(0,p.lazy)(()=>Y(()=>import(`./Admin-BxO-4wx6.js`),__vite__mapDeps([13,2,3,4,1,9,14]))),ur=ce([{element:t(Qn,{}),errorElement:t(E,{}),children:[{path:`/`,element:t(ir,{})},{path:`/about`,element:t(ar,{})},{path:`/projects`,element:t(or,{})},{path:`/skills`,element:t(sr,{})},{path:`/contact`,element:t(cr,{})},{path:`/contacts`,element:t(cr,{})},{path:`*`,element:t(E,{statusCode:404,message:`Página não encontrada`})}]},{path:`/admin`,element:t(lr,{}),errorElement:t(E,{})}],{basename:`/Portifolio/`.replace(/\/+$/,``)||`/`});function dr(){let{theme:e}=T();return l(fe,{theme:e,children:[t(qe,{}),t(p.Suspense,{fallback:t(Ke,{}),children:t(de,{router:ur})})]})}var fr=[ut],pr=({children:e})=>fr.reduce((e,n)=>t(n,{children:e}),e),mr=()=>typeof navigator<`u`&&(navigator.doNotTrack===`1`||navigator.msDoNotTrack===`1`),hr=()=>({isProduction:!0,isTrackingEnabled:!1,apiUrl:`https://vwrnwqiehcyoilyreyvq.supabase.co/functions/v1/api`.replace(/\/+$/,``),doNotTrack:mr()}),gr=e=>tn(e),_r=4e3,vr=async(e,t)=>{let n=hr();if(!gr(n))return!1;try{return(await fetch(`${n.apiUrl}/api${e}`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(t),keepalive:!0,signal:AbortSignal.timeout(_r)})).ok}catch{return!1}},yr=3e5,br=20,xr=e=>e.sentCount<br&&(e.lastAt===void 0||e.now-e.lastAt>=yr),X=`front`,Sr=0,Cr=!1,wr=new Map,Tr=e=>e instanceof Error?{name:e.name||`Error`,message:e.message||String(e),stack:e.stack}:typeof e==`string`&&e.trim()?{name:`Error`,message:e.slice(0,2e3)}:{name:`UnknownError`,message:(typeof e==`object`&&e&&`message`in e&&typeof e.message==`string`?e.message:String(e??`Unknown error`)).slice(0,2e3)||`Unknown error`},Er=(e,t)=>`${X}|${e}|${t.slice(0,160)}`,Z=(e,t)=>{try{let n=Tr(e),r=Er(n.name,n.message),i=Date.now();if(!xr({sentCount:Sr,lastAt:wr.get(r),now:i}))return;Sr+=1,wr.set(r,i),vr(`/errors`,{source:X,name:n.name,message:n.message,stack:n.stack,path:t?.path,extra:t?.extra})}catch{}},Q=(e,t=`/Portifolio/`)=>{let n=t.replace(/\/+$/,``),r=n&&(e===n||e.startsWith(`${n}/`))?e.slice(n.length):e;return(r.startsWith(`/`)?r:`/${r}`).slice(0,210)},Dr,Or,kr=(e=`front`)=>{X=e,Cr||typeof window>`u`||(Cr=!0,Dr=e=>{e.error&&Z(e.error,{path:Q(window.location.pathname)})},Or=e=>{Z(e.reason??`Unhandled rejection`,{path:Q(window.location.pathname)})},window.addEventListener(`error`,Dr),window.addEventListener(`unhandledrejection`,Or))},$=e=>{let t=en();t&&vr(`/vitals`,{source:Ar,metric:e.name,value:e.value,rating:e.rating,path:typeof window<`u`?Q(window.location.pathname):void 0,visitorId:t})},Ar=`front`,jr=e=>e().then(e=>(e.onLCP($),e.onCLS($),e.onINP($),e.onFCP($),e.onTTFB($),!0)).catch(()=>!1),Mr=(e=`front`,t=()=>Y(()=>import(`./vendor-rKtwcY0N.js`).then(e=>e.n),__vite__mapDeps([3,2,4])))=>(Ar=e,jr(t)),Nr={minHeight:`100vh`,display:`flex`,flexDirection:`column`,alignItems:`center`,justifyContent:`center`,gap:`1rem`,padding:`1.5rem`,textAlign:`center`,background:`#1e1e1f`,color:`#fbfbfb`,fontFamily:`'Segoe UI', system-ui, sans-serif`},Pr=class extends p.Component{state={error:null};static getDerivedStateFromError(e){return{error:e}}componentDidCatch(e,t){console.error(`Erro não tratado na renderização:`,e,t.componentStack),Z(e,{path:typeof window<`u`?Q(window.location.pathname):void 0,extra:{componentStack:t.componentStack??void 0}})}render(){let{error:e}=this.state,{children:n,fallback:r}=this.props;return e?r||l(`main`,{role:`alert`,style:Nr,children:[t(`h1`,{style:{margin:0,fontSize:`1.5rem`},children:`Algo deu errado`}),t(`p`,{style:{margin:0,maxWidth:`40rem`,color:`#aeaeaf`},children:`A página não pôde ser exibida. Recarregue para tentar de novo.`}),t(`code`,{style:{maxWidth:`40rem`,padding:`0.5rem 0.75rem`,borderRadius:`6px`,background:`#2e2e2f`,color:`#fbfbfb`,fontSize:`0.85rem`,overflowWrap:`anywhere`},children:e.message}),t(`button`,{type:`button`,onClick:()=>window.location.reload(),style:{padding:`0.5rem 1rem`,borderRadius:`8px`,border:`1px solid #4e4e4f`,background:`transparent`,color:`inherit`,cursor:`pointer`},children:`Recarregar`})]}):n}},Fr=Q(window.location.pathname,`/Portifolio/`)===`/admin`?`admin`:`front`;kr(Fr),Mr(Fr);var Ir=e=>t=>{Z(t,{path:Q(window.location.pathname),extra:{kind:e}})},Lr=new ye({mutationCache:new he({onError:Ir(`mutation`)}),queryCache:new ge({onError:Ir(`query`)})}),Rr=document.getElementById(`root`);if(!Rr)throw Error(`Elemento #root não encontrado em index.html.`);(0,xe.createRoot)(Rr).render(t(ve,{client:Lr,children:t(p.StrictMode,{children:t(Pr,{children:t(pr,{children:t(dr,{})})})})}));export{Ge as A,Ct as C,Ue as D,D as E,g as M,Ve as O,Tt as S,St as T,gn as _,z as a,Ut as b,pn as c,fn as d,Sn as f,mn as g,dn as h,xn as i,We as j,He as k,hn as l,_n as m,q as n,bn as o,vn as p,K as r,cn as s,J as t,yn as u,M as v,yt as w,Gt as x,Kt as y};
import{a as e}from"./rolldown-runtime-BWaJ3C7D.js";import{D as t,m as n,p as r,r as i,s as a,u as o}from"./index-DW9_xQLe.js";import{t as s}from"./seo-Tv8rPUCb.js";import{n as c}from"./vendor-query-DOCzzDEP.js";import{_ as l,b as u,v as d}from"./vendor-rKtwcY0N.js";import{i as f}from"./vendor-styled-D1bfoA-X.js";var p=e(u()),m=f.div`
  display: flex;
  /* flex-direction: column; */
  align-items: center;
  gap: 1rem;
  height: 90dvh;
`,h=f.main`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin: auto;
  padding-bottom: 7rem;
`,g=f.h1`
  color: ${({theme:e})=>e.semantic.text};
  font-size: xx-large;
  text-align: center;
`,_=f.div`
  width: 100%;
  max-width: 900px;
  margin-inline: auto;
`,v=f.nav`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1rem;
  margin-block: 1.5rem;
`,y=f.button`
  padding: 0.5rem 1rem;
  border-radius: 8px;
  border: 1px solid ${({theme:e})=>e.semantic.border};
  background: transparent;
  color: ${({theme:e})=>e.semantic.accentStrong};
  font: inherit;
  font-weight: 700;
  cursor: pointer;

  &:hover:not(:disabled) {
    background-color: ${({theme:e})=>`${e.semantic.accent}1f`};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid ${({theme:e})=>e.semantic.accent};
    outline-offset: 2px;
  }
`,b=f.p`
  margin: 0;
  text-align: center;
`,x=`1995-04-11`,S={ptBR:{morning:`bom dia`,afternoon:`boa tarde`,night:`boa noite`,lateNight:`boa madrugada`},enUS:{morning:`good morning`,afternoon:`good afternoon`,night:`good evening`,lateNight:`good night`}},C=(e=new Date)=>{let t=e.getHours();return t>=6&&t<12?`morning`:t>=12&&t<18?`afternoon`:t>=18?`night`:`lateNight`},w=(e,t=new Date)=>(S[e]??S.ptBR)[C(t)],T=(e=x,t=new Date)=>{let n=/^(\d{4})-(\d{2})-(\d{2})$/.exec(e);if(!n)throw Error(`Invalid birth date "${e}": expected the YYYY-MM-DD format.`);let r=Number(n[1]),i=Number(n[2])-1,a=Number(n[3]),o=new Date(r,i,a);if(Number.isNaN(o.getTime()))throw Error(`Invalid birth date "${e}".`);if(o.getTime()>t.getTime())throw Error(`Birth date "${e}" is in the future.`);let s=t.getFullYear()-o.getFullYear(),c=t.getMonth()-o.getMonth();return(c<0||c===0&&t.getDate()<o.getDate())&&--s,s},E=[{pattern:`o script da idade vai aqui`,kind:`age`},{pattern:`o script da saudacao vai aqui`,kind:`greeting`},{pattern:`"aqui vai o javascript"`,kind:`generic`},{pattern:`“aqui vai o javascript”`,kind:`generic`},{pattern:`'aqui vai o javascript'`,kind:`generic`},{pattern:`{{idade}}`,kind:`age`},{pattern:`{{age}}`,kind:`age`},{pattern:`{{saudacao}}`,kind:`greeting`},{pattern:`{{greeting}}`,kind:`greeting`},{pattern:`o script vai aqui`,kind:`generic`},{pattern:`aqui vai o javascript`,kind:`generic`}],D=/[.!?…]/,O=e=>e.charAt(0).toUpperCase()+e.slice(1),k=(e,t)=>{for(let n=t-1;n>=0;--n)if(!/\s/.test(e[n]))return D.test(e[n]);return!0},A=/[\u0300-\u036f]/g,j=e=>{let t=``,n=[];for(let r=0;r<e.length;r+=1){let i=e[r].normalize(`NFD`).replace(A,``).toLowerCase();for(let e of i)t+=e,n.push(r)}return{normalized:t,positions:n}},M=(e,t)=>{let{normalized:n,positions:r}=j(e),i=[],a=0;for(;a<n.length;){let e=E.find(({pattern:e})=>n.startsWith(e,a));if(!e){a+=1;continue}let o=a+e.pattern.length,s=e.kind===`generic`?t():e.kind;s!==`literal`&&i.push({start:r[a],end:r[o-1]+1,kind:s}),a=o}return i},N=(e,t,n)=>{let r=``,i=0;for(let a of t){let t=n[a.kind],o=a.kind===`greeting`&&k(e,a.start)?O(t):t;r+=e.slice(i,a.start)+o,i=a.end}return r+e.slice(i)},P=(e,{language:t,birthDate:n=x,now:r=new Date})=>{let i={greeting:w(t,r),age:String(T(n,r))},a=0,o=()=>{let e=a;return a+=1,e===0?`greeting`:e===1?`age`:`literal`};return e.map(e=>N(e,M(e,o),i))},F=f.article`
  width: 100%;
  padding: 0 20px;
  font-size: 1rem;
  line-height: 1.2;
  text-align: left;
  text-justify: distribute-all-lines;
`,I=6e4,L=()=>{let{data:e,language:t}=i(),{about:n}=e,[r,a]=(0,p.useState)(()=>new Date);(0,p.useEffect)(()=>{let e=setInterval(()=>a(new Date),I);return()=>clearInterval(e)},[]);let o=(0,p.useMemo)(()=>P(n,{language:t,now:r}),[n,t,r]);return l(F,{className:`textAbout`,role:`region`,"aria-label":`Texto sobre mim`,children:o.map((e,t)=>l(`p`,{children:e},t))})},R={ptBR:{title:`Sobre mim | Erik Ferreira Lima`,description:`Quem é Erik Ferreira Lima: trajetória como desenvolvedor full stack JavaScript, formação e currículo para download.`},enUS:{title:`About me | Erik Ferreira Lima`,description:`Who Erik Ferreira Lima is: background as a full stack JavaScript developer, education and resume download.`}},z={ptBR:`Quem sou eu`,enUS:`Who am I`},B={ptBR:{label_1:`Baixar curriculo em Português`,label_2:`Baixar curriculo em Inglês`},enUS:{label_1:`Download Portuguese resume`,label_2:`Download English resume`}},V=e=>e===`ptBR`?B.ptBR:B.enUS,H=()=>{let{language:e,isLoading:u}=i();s(R,`/about`);let f=n(`ptBR`),x=n(`enUS`),S=c({queryKey:a,queryFn:r,retry:1}),C=S.data,[w,T]=(0,p.useState)(null),[E,D]=(0,p.useState)(``),O=async e=>{T(e),D(``);try{await o(e)}catch(e){D(e instanceof Error?e.message:`Resume download failed.`)}finally{T(null)}};return l(m,{children:d(h,{children:[l(g,{children:z[e]}),u?l(t,{}):l(_,{children:l(L,{})}),d(v,{"aria-label":e===`ptBR`?`Currículos para download`:`Resume downloads`,children:[C?.ptBR&&l(y,{type:`button`,onClick:()=>void O(`ptBR`),disabled:!f||w!==null,"aria-busy":w===`ptBR`,children:w===`ptBR`?`Downloading…`:V(e).label_1}),C?.enUS&&l(y,{type:`button`,onClick:()=>void O(`enUS`),disabled:!x||w!==null,"aria-busy":w===`enUS`,children:w===`enUS`?`Downloading…`:V(e).label_2})]}),S.isFetching&&l(b,{role:`status`,"aria-live":`polite`,children:e===`ptBR`?`Verificando currículos disponíveis…`:`Checking available resumes…`}),S.error&&d(b,{role:`alert`,children:[e===`ptBR`?`Não foi possível verificar os currículos disponíveis.`:`Could not check resume availability.`,` `,S.error instanceof Error?S.error.message:`Unknown request error.`,l(y,{type:`button`,onClick:()=>void S.refetch(),children:e===`ptBR`?`Tentar novamente`:`Retry`})]}),C&&!C.ptBR&&l(b,{role:`status`,children:e===`ptBR`?`Currículo em português indisponível.`:`Portuguese resume unavailable.`}),C&&!C.enUS&&l(b,{role:`status`,children:e===`ptBR`?`Currículo em inglês indisponível.`:`English resume unavailable.`}),E&&l(b,{role:`alert`,children:E}),!f&&!S.error&&l(b,{role:`status`,children:e===`ptBR`?`Downloads de currículo indisponíveis: configure PORTFOLIO_ADMIN_API_URL.`:`Resume downloads unavailable: configure PORTFOLIO_ADMIN_API_URL.`})]})})};export{H as default};
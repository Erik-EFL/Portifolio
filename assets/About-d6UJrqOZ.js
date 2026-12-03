import{a as e}from"./rolldown-runtime-BWaJ3C7D.js";import{E as t,f as n,l as r,n as i,o as a,p as o}from"./index-C-Z3VzPr.js";import{n as s}from"./vendor-query-CQiKVmA9.js";import{g as c,h as l,m as u,v as d}from"./vendor-f-S_iqeh.js";import{t as f}from"./seo-B6AmKXFq.js";import{i as p}from"./vendor-styled-hHsDlxmx.js";var m=e(d()),h=`1995-04-11`,g={ptBR:{morning:`bom dia`,afternoon:`boa tarde`,night:`boa noite`,lateNight:`boa madrugada`},enUS:{morning:`good morning`,afternoon:`good afternoon`,night:`good evening`,lateNight:`good night`}},_=(e=new Date)=>{let t=e.getHours();return t>=6&&t<12?`morning`:t>=12&&t<18?`afternoon`:t>=18?`night`:`lateNight`},v=(e,t=new Date)=>(g[e]??g.ptBR)[_(t)],y=(e=h,t=new Date)=>{let n=/^(\d{4})-(\d{2})-(\d{2})$/.exec(e);if(!n)throw Error(`Invalid birth date "${e}": expected the YYYY-MM-DD format.`);let r=Number(n[1]),i=Number(n[2])-1,a=Number(n[3]),o=new Date(r,i,a);if(Number.isNaN(o.getTime()))throw Error(`Invalid birth date "${e}".`);if(o.getTime()>t.getTime())throw Error(`Birth date "${e}" is in the future.`);let s=t.getFullYear()-o.getFullYear(),c=t.getMonth()-o.getMonth();return(c<0||c===0&&t.getDate()<o.getDate())&&--s,s},b=[{pattern:`o script da idade vai aqui`,kind:`age`},{pattern:`o script da saudacao vai aqui`,kind:`greeting`},{pattern:`"aqui vai o javascript"`,kind:`generic`},{pattern:`“aqui vai o javascript”`,kind:`generic`},{pattern:`'aqui vai o javascript'`,kind:`generic`},{pattern:`{{idade}}`,kind:`age`},{pattern:`{{age}}`,kind:`age`},{pattern:`{{saudacao}}`,kind:`greeting`},{pattern:`{{greeting}}`,kind:`greeting`},{pattern:`o script vai aqui`,kind:`generic`},{pattern:`aqui vai o javascript`,kind:`generic`}],x=/[.!?…]/,S=e=>e.charAt(0).toUpperCase()+e.slice(1),C=(e,t)=>{for(let n=t-1;n>=0;--n)if(!/\s/.test(e[n]))return x.test(e[n]);return!0},w=/[\u0300-\u036f]/g,T=e=>{let t=``,n=[];for(let r=0;r<e.length;r+=1){let i=e[r].normalize(`NFD`).replace(w,``).toLowerCase();for(let e of i)t+=e,n.push(r)}return{normalized:t,positions:n}},E=(e,t)=>{let{normalized:n,positions:r}=T(e),i=[],a=0;for(;a<n.length;){let e=b.find(({pattern:e})=>n.startsWith(e,a));if(!e){a+=1;continue}let o=a+e.pattern.length,s=e.kind===`generic`?t():e.kind;s!==`literal`&&i.push({start:r[a],end:r[o-1]+1,kind:s}),a=o}return i},D=(e,t,n)=>{let r=``,i=0;for(let a of t){let t=n[a.kind],o=a.kind===`greeting`&&C(e,a.start)?S(t):t;r+=e.slice(i,a.start)+o,i=a.end}return r+e.slice(i)},O=(e,{language:t,birthDate:n=h,now:r=new Date})=>{let i={greeting:v(t,r),age:String(y(n,r))},a=0,o=()=>{let e=a;return a+=1,e===0?`greeting`:e===1?`age`:`literal`};return e.map(e=>D(e,E(e,o),i))},k=p.article`
  width: 100%;
  padding: 0 20px;
  font-size: 1rem;
  line-height: 1.2;
  text-align: left;
  text-justify: distribute-all-lines;
`,A=6e4,j=()=>{let{data:e,language:t}=i(),{about:n}=e,[r,a]=(0,m.useState)(()=>new Date);(0,m.useEffect)(()=>{let e=setInterval(()=>a(new Date),A);return()=>clearInterval(e)},[]);let o=(0,m.useMemo)(()=>O(n,{language:t,now:r}),[n,t,r]);return l(k,{className:`textAbout`,role:`region`,"aria-label":`Texto sobre mim`,children:o.map((e,t)=>l(`p`,{children:e},t))})},M=p.main`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin: auto;
  padding-bottom: 7rem;
`,N=p.h1`
  margin: 0;
  font: inherit;
  text-align: center;
`,P=p.div`
  width: 100%;
  max-width: 900px;
  margin-inline: auto;
`,F=p.nav`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1rem;
  margin-block: 1.5rem;
`,I=p.button`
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
`,L=p.p`
  margin: 0;
  text-align: center;
`,R={ptBR:{title:`Sobre mim | Erik Ferreira Lima`,description:`Quem é Erik Ferreira Lima: trajetória como desenvolvedor full stack JavaScript, formação e currículo para download.`},enUS:{title:`About me | Erik Ferreira Lima`,description:`Who Erik Ferreira Lima is: background as a full stack JavaScript developer, education and resume download.`}},z={ptBR:`Quem sou eu`,enUS:`Who am I`},B={ptBR:{label_1:`Baixar curriculo em Português`,label_2:`Baixar curriculo em Inglês`},enUS:{label_1:`Download Portuguese resume`,label_2:`Download English resume`}},V=e=>e===`ptBR`?B.ptBR:B.enUS,H=()=>{let{language:e,data:d,isLoading:p}=i();console.log(d),f(R,`/about`);let h=o(`ptBR`),g=o(`enUS`),_=s({queryKey:a,queryFn:n,retry:1}),v=_.data,[y,b]=(0,m.useState)(null),[x,S]=(0,m.useState)(``),C=async e=>{b(e),S(``);try{await r(e)}catch(e){S(e instanceof Error?e.message:`Resume download failed.`)}finally{b(null)}};return c(u,{children:[l(N,{children:z[e]}),c(M,{children:[p?l(t,{}):l(P,{children:l(j,{})}),c(F,{"aria-label":e===`ptBR`?`Currículos para download`:`Resume downloads`,children:[v?.ptBR&&l(I,{type:`button`,onClick:()=>void C(`ptBR`),disabled:!h||y!==null,"aria-busy":y===`ptBR`,children:y===`ptBR`?`Downloading…`:V(e).label_1}),v?.enUS&&l(I,{type:`button`,onClick:()=>void C(`enUS`),disabled:!g||y!==null,"aria-busy":y===`enUS`,children:y===`enUS`?`Downloading…`:V(e).label_2})]}),_.isFetching&&l(L,{role:`status`,"aria-live":`polite`,children:e===`ptBR`?`Verificando currículos disponíveis…`:`Checking available resumes…`}),_.error&&c(L,{role:`alert`,children:[e===`ptBR`?`Não foi possível verificar os currículos disponíveis.`:`Could not check resume availability.`,` `,_.error instanceof Error?_.error.message:`Unknown request error.`,l(I,{type:`button`,onClick:()=>void _.refetch(),children:e===`ptBR`?`Tentar novamente`:`Retry`})]}),v&&!v.ptBR&&l(L,{role:`status`,children:e===`ptBR`?`Currículo em português indisponível.`:`Portuguese resume unavailable.`}),v&&!v.enUS&&l(L,{role:`status`,children:e===`ptBR`?`Currículo em inglês indisponível.`:`English resume unavailable.`}),x&&l(L,{role:`alert`,children:x}),!h&&!_.error&&l(L,{role:`status`,children:e===`ptBR`?`Downloads de currículo indisponíveis: configure PORTFOLIO_ADMIN_API_URL.`:`Resume downloads unavailable: configure PORTFOLIO_ADMIN_API_URL.`})]})]})};export{H as default};
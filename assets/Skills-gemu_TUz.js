import{a as e}from"./rolldown-runtime-BWaJ3C7D.js";import{M as t,j as n,r}from"./index-DW9_xQLe.js";import{t as i}from"./seo-Tv8rPUCb.js";import{_ as a,b as o,v as s}from"./vendor-rKtwcY0N.js";import{i as c,r as l}from"./vendor-styled-D1bfoA-X.js";var u=e(o()),d={sm:{breakpoint:`37.5rem`,max:`600px`},md:{breakpoint:`56.25rem`,max:`900px`},lg:{breakpoint:`75rem`,max:`1200px`}},f=c.main`
  display: block;
  width: 100%;
  margin-left: auto;
  margin-right: auto;
  box-sizing: border-box;
  padding-left: 1rem;
  padding-right: 1rem;

  @media (min-width: 37.5rem) {
    padding-left: 1.5rem;
    padding-right: 1.5rem;
  }

  ${({$maxWidth:e=`lg`})=>{let{breakpoint:t,max:n}=d[e];return l`
      @media (min-width: ${t}) {
        max-width: ${n};
      }
    `}}
`,p=`#ffd001bd`,m=e=>e.mode===`dark`?{film:`linear-gradient(140deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.06) 48%, rgba(255, 255, 255, 0.02) 100%)`,border:`rgba(255, 255, 255, 0.22)`,specular:`rgba(255, 255, 255, 0.45)`,glow:`rgba(255, 255, 255, 0.12)`,shadow:`0 18px 50px rgba(0, 0, 0, 0.45)`}:{film:`linear-gradient(140deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.6) 48%, rgba(255, 255, 255, 0.42) 100%)`,border:`rgba(255, 255, 255, 0.9)`,specular:`rgba(255, 255, 255, 0.95)`,glow:`rgba(255, 255, 255, 0.55)`,shadow:`0 18px 50px rgba(16, 16, 18, 0.18)`},h=c.div`
  position: relative;
  z-index: 10;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  width: 100%;
`,g=c.section`
  position: relative;
  z-index: 1;
  width: 100%;
  padding: 1.5rem 1.75rem;
  border-radius: 28px;
  overflow: hidden;
  background: ${({theme:e})=>m(e).film};
  border: 1px solid ${({theme:e})=>m(e).border};
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  box-shadow: ${({theme:e})=>m(e).shadow},
    inset 0 1px 0 ${({theme:e})=>m(e).specular},
    inset 0 -1px 0 rgba(255, 255, 255, 0.06);

  /* brilho especular na aresta superior */
  &::before {
    content: '';
    position: absolute;
    inset: 0 14% auto;
    height: 1px;
    background: linear-gradient(
      90deg,
      transparent,
      ${({theme:e})=>m(e).specular},
      transparent
    );
    pointer-events: none;
  }

  /* realce suave no canto superior esquerdo */
  &::after {
    content: '';
    position: absolute;
    inset: -40% auto auto -10%;
    width: 60%;
    height: 90%;
    background: radial-gradient(
      closest-side,
      ${({theme:e})=>m(e).glow},
      transparent
    );
    pointer-events: none;
  }

  > * {
    position: relative;
    z-index: 1;
  }

  h3 {
    margin: 0;
    padding: 0;
    font-weight: 600;
  }

  p {
    margin: 0;
    padding: 0;
  }
`,_=c.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 0.75rem;
  margin-bottom: 0.75rem;
  border-bottom: 1px solid ${({theme:e})=>m(e).border};

  /* o título da categoria é um h2 no markup; 1.5rem mantém o tamanho que os
     estilos padrão do navegador já pintavam (24px) */
  h2 {
    margin: 0;
    font-size: 1.5rem;
  }

  p {
    color: ${({theme:e})=>e.semantic.textMuted};
    font-size: 0.8rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
`,v=c.div`
  display: grid;
  grid-auto-flow: column;
  grid-template-rows: repeat(5, auto);
  grid-auto-columns: minmax(0, 1fr);
  column-gap: 2rem;
  row-gap: 0.45rem;

  @media (max-width: 640.2px) {
    /* no mobile colunas de 5 não cabem: vira lista única */
    grid-auto-flow: row;
    grid-template-rows: none;
    grid-template-columns: 1fr;
  }
`,y=c.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  min-width: 0;

  h3 {
    /* nome pode ser longo ("Styled Components") e a coluna fica estreita:
       quebrar em duas linhas em vez de vazar por cima da coluna vizinha */
    min-width: 0;
    font-size: 1rem;
    line-height: 1.2;
    overflow-wrap: anywhere;
  }
`,b=c.div`
  position: absolute;
  inset: -28px 0;
  z-index: 0;
  /* corta o que passa nas laterais (sem criar scroll horizontal) e deixa as
     bolinhas de topo/base aparecerem porque a camada é mais alta que a lista */
  overflow: hidden;
  pointer-events: none;
`,x=c.span`
  position: absolute;
  top: ${({$top:e})=>e};
  left: ${({$left:e})=>e};
  width: ${({$size:e})=>e}px;
  height: ${({$size:e})=>e}px;
  border-radius: 100%;
  background-color: ${p};
`,S=c.span`
  /* largura única para todas: o min-width cobre a etiqueta mais larga
     (INTERMEDIÁRIO) na fonte mais larga do stack (Inter ≈ 9,28em de texto +
     letter-spacing 0,06em por caractere) e as curtas centrarão; inline-block
     porque min-width não vale para inline */
  display: inline-block;
  min-width: 9.3em;
  text-align: center;
  box-sizing: content-box;
  padding: 0.22rem 0.7rem;
  border-radius: 999px;
  /* borda tema-ciente: a do vidro é branca translúcida — funciona no escuro,
     mas sobre o card branco do claro o chip fica sem contorno; reusa o próprio
     tom do texto (accentStrong #6b5502 com alpha) para delimitar com a mesma
     família de cor */
  border: 1px solid
    ${({theme:e})=>e.mode===`dark`?m(e).border:`rgba(107, 85, 2, 0.35)`};
  color: ${({theme:e})=>e.mode===`dark`?p:e.semantic.accentStrong};
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  line-height: 1.2;
`,C=c(f)`
  max-width: 900px;
  margin-top: -30px;
  padding-bottom: 6rem;
`,w=e=>typeof e.level==`number`,T=3,E={ptBR:[`Básico`,`Intermediário`,`Avançado`],enUS:[`Basic`,`Intermediate`,`Advanced`]},D=(e,t)=>{let n=e<=2?0:e<=3?1:2;return E[t][n]},O={ptBR:`Nível`,enUS:`Level`},k=(e,t)=>Math.round(e+Math.random()*(t-e)),A=()=>(0,u.useMemo)(()=>{let e=[];for(let t=0;t<T;t+=1){let n=4+t*30;e.push({id:e.length,top:`${k(n,n+24)}%`,left:`${k(0,6)}%`,size:k(34,78)}),e.push({id:e.length,top:`${k(n,n+24)}%`,left:`${k(94,99)}%`,size:k(34,78)})}return e.push({id:e.length,top:`2px`,left:`${k(10,40)}%`,size:k(40,70)}),e.push({id:e.length,top:`calc(100% - 76px)`,left:`${k(55,88)}%`,size:k(40,70)}),e},[]),j=()=>{let{data:e,isLoading:t,language:i}=r(),o=A(),{skillsDetails:c}=e;return t?a(n,{}):a(C,{as:`div`,children:s(h,{children:[a(b,{"aria-hidden":`true`,"data-testid":`skills-decorations`,children:o.map(e=>a(x,{$top:e.top,$left:e.left,$size:e.size},e.id))}),c?.map((e,t)=>s(g,{"aria-label":e.title,children:[s(_,{children:[a(`h2`,{children:e.title}),a(`p`,{children:e.skills.some(w)?O[i]:``})]}),a(v,{children:e.skills.map((e,t)=>s(y,{children:[a(`h3`,{children:e.name}),w(e)?a(S,{children:D(Number(e.level),i)}):null]},`${e.name}-${t}`))})]},`${e.title}-${t}`))]})})},M=c(f)`
  margin-top: 90px;
  margin-bottom: 120px;
`,N={ptBR:{title:`Habilidades | Erik Ferreira Lima`,description:`Habilidades de Erik Ferreira Lima: front-end com React e React Native, back-end com Node.js, bancos de dados, ferramentas e idiomas.`},enUS:{title:`Skills | Erik Ferreira Lima`,description:`Erik Ferreira Lima skills: front-end with React and React Native, back-end with Node.js, databases, tooling and languages.`}},P={ptBR:`Habilidades`,enUS:`Skills`},F=()=>{let{language:e}=r();return i(N,`/skills`),s(M,{children:[a(t,{as:`h1`,children:P[e]??P.ptBR}),a(j,{})]})};export{F as default};
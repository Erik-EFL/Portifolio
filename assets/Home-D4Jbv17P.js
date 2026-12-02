import{D as e,O as t,n,t as r}from"./index-Dt6tR78Z.js";import{t as i}from"./seo-CjZRndwT.js";import{g as a,h as o,m as s,t as c}from"./vendor-f-S_iqeh.js";import{i as l}from"./vendor-styled-hHsDlxmx.js";import{n as u}from"./vendor-router-BQ9RHRiO.js";var d=l.div`
  width: 100%;
  margin: auto;

  @media (min-width: 37.5rem) {
    flex: 0 1 50%;
    max-width: 50%;
  }
`,f=l.div`
  position: relative;
  margin-top: -20px;

  @media (min-width: 56.25rem) {
    max-width: 91.6667%;
  }
`,p=l.p`
  margin: 0;
`,m=`#F1A208`,h=l.div`
  /* inline-block ancora a bolinha no texto: como bloco de largura total ela
     escapava para a esquerda quando o hero passou a ser centralizado */
  position: relative;
  display: inline-block;
  margin-bottom: -10px;
`,g=l.h1`
  display: inline;
  margin: 0;
  font: inherit;
  color: inherit;
`,_=l.h2`
  font-size: 2em;
  margin: 0.67em 0;
`,v=l.span`
  position: relative;
  z-index: 10;
  font-family: Montserrat, sans-serif;
  color: ${({theme:e})=>e.semantic.onAccent};
  background-color: transparent;
  font-weight: 800;
  font-size: 1.2rem;
  line-height: 1.2rem;
  margin-right: 5px;
`,y=l.span`
  position: absolute;
  top: -10px;
  left: -27px;
  width: 45px;
  height: 42px;
  border-radius: 100%;
  background-color: ${m};
  margin-left: 20px;
  z-index: -1;
`,b=l(u)`
  /* #F1A208 sobre o fundo claro dá contraste 2:1 (ilegível); o token accent é
     o mesmo ouro na versão acessível de cada tema. */
  color: ${({theme:e})=>e.semantic.accent};
  margin-left: 5px;
  font-weight: bold;
  cursor: pointer;
`,x=()=>{let{data:e,language:t,isLoading:r}=n(),{home:i}=e;return a(d,{children:[a(h,{children:[a(g,{children:[o(v,{children:i.circle}),` `,i.name]}),o(y,{})]}),r?null:o(_,{children:o(c,{cursor:!0,sequence:[`${i.title}`,1e6],wrapper:`span`},`${t}-${i.title}`)}),o(f,{children:a(p,{children:[i.description.map((e,t)=>a(`span`,{children:[o(`br`,{}),e]},`${t}-${e}`)),o(b,{to:`/about`,children:i.link})]})})]})},S=`/Portifolio/assets/perfil-CfeG43Qz.webp`,C=l(r)`
  width: 500px;
  height: 500px;
  max-width: 100%;
  border-radius: 50%;
  box-shadow: 2px 2px 50px 0 rgba(0, 0, 0, 0.5);
  object-fit: cover;

  /* 500px não cabe no hero empilhado do mobile */
  @media (max-width: 900px) {
    width: 240px;
    height: 240px;
  }
`;function w(){return o(C,{src:S,alt:`imagem de Erik lima`,loading:`eager`,fetchpriority:`high`})}var T=l.section`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: calc(100vh - 150px);
  max-width: 1300px;
  flex: 1;

  margin: auto;

  & section {
    display: flex;
    justify-content: space-between;
    gap: 20px;
    width: 100%;
  }

  @media (min-width: 399.3px) and (max-width: 768px) {
    margin-top: 20px;
  }

  @media (min-width: 768.1px) and (max-width: 1024px) {
    margin-top: 20px;
  }

  @media (min-width: 1024.1px) {
    margin-top: 30px;
  }

  /* No mobile o hero não cabia lado a lado: a foto de 500px era empurrada para
     fora da tela (x=251, right=644 em viewport de 393), o que esticava o
     documento e quebrava até o position:fixed da barra inferior. */
  @media (max-width: 900px) {
    height: auto;
    min-height: calc(100vh - 150px);
    padding: 24px 16px 120px;

    & section {
      flex-direction: column-reverse;
      align-items: center;
      justify-content: center;
      gap: 28px;
      text-align: center;
    }
  }
`,E={ptBR:{title:`Erik Ferreira Lima | Desenvolvedor Full Stack JavaScript`,description:`Portfólio de Erik Ferreira Lima, desenvolvedor full stack JavaScript: React, React Native, Node.js e TypeScript, projetos e contato.`},enUS:{title:`Erik Ferreira Lima | Full Stack JavaScript Developer`,description:`Erik Ferreira Lima's portfolio, full stack JavaScript developer: React, React Native, Node.js and TypeScript, projects and contact.`}},D=()=>{let{isLoading:r}=n();return i(E,`/`),o(T,{children:o(`section`,{children:r?a(s,{children:[o(e,{}),o(t,{})]}):a(s,{children:[o(x,{}),o(w,{})]})})})};export{D as default};
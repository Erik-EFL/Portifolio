import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// Endereço público do site quando PORTFOLIO_SITE_URL não está definido.
const DEFAULT_SITE_URL = 'https://erik-efl.github.io/Portifolio'

// Substitui %SITE_URL% no index.html: canonical, og:url e og:image têm que ser
// absolutos, e o domínio pode mudar sem tocar em meta tag nenhuma.
const siteUrlPlugin = siteUrl => ({
  name: 'site-url',
  transformIndexHtml: html => html.replaceAll('%SITE_URL%', siteUrl)
})

// Rotas públicas (o /admin fica de fora de propósito: é noindex).
const SITEMAP_ROUTES = ['/', '/about', '/skills', '/projects', '/contact']

// robots.txt também sai do build: o Sitemap citado tem que ser o mesmo
// endereço público que o sitemap usa (PORTFOLIO_SITE_URL), então não pode viver
// em public/ com endereço fixo.
const robotsPlugin = siteUrl => ({
  name: 'robots',
  apply: 'build',
  generateBundle() {
    this.emitFile({
      type: 'asset',
      fileName: 'robots.txt',
      source: `User-agent: *
Allow: /
Sitemap: ${siteUrl}/sitemap.xml
`
    })
  }
})

// Sitemap gerado no build: em public/ ele não poderia usar PORTFOLIO_SITE_URL e
// sairia com URL errada ao trocar de domínio.
const sitemapPlugin = siteUrl => ({
  name: 'sitemap',
  apply: 'build',
  generateBundle() {
    const lastmod = new Date().toISOString().slice(0, 10)
    const urls = SITEMAP_ROUTES.map(
      route => `  <url>
    <loc>${siteUrl}${route}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>`
    ).join('\n')

    this.emitFile({
      type: 'asset',
      fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
    })
  }
})

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // As envs do CLIENTE usam o prefixo `PORTFOLIO_` (envPrefix abaixo). O fallback
  // VITE_* é legado: mantém deploys configurados antes da renomeação
  // funcionando até serem atualizados.
  const siteUrl = (
    env.PORTFOLIO_SITE_URL ||
    env.VITE_SITE_URL ||
    DEFAULT_SITE_URL
  ).replace(/\/+$/, '')
  // Projeto no GitHub Pages mora em subpasta (/Portifolio/); domínio próprio
  // mora na raiz. Quem decide é o ambiente de deploy, não o código.
  const base = env.VITE_BASE_PATH || '/'

  return {
    base,
    // Prefixo das envs expostas ao cliente via import.meta.env: PORTFOLIO_*.
    // Sem prefixo compatível a variável existe no processo mas NUNCA chega ao
    // bundle — mudar o nome aqui e não no painel de envs da plataforma quebra
    // tudo em silêncio (banner "not configured").
    envPrefix: 'PORTFOLIO_',
    // Em teste o plugin de react-refresh injeta $RefreshSig$ e quebra o import
    // dos módulos; o esbuild já transforma o JSX pelo tsconfig.
    plugins:
      mode === 'test'
        ? []
        : [
            react(),
            siteUrlPlugin(siteUrl),
            sitemapPlugin(siteUrl),
            robotsPlugin(siteUrl)
          ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },
    build: {
      rollupOptions: {
        output: {
          // Vendor em chunks próprios: sem isso trocar uma linha de componente
          // invalidava o cache de ~700 kB de biblioteca. (rolldown só aceita
          // manualChunks como função.)
          manualChunks: id => {
            if (!id.includes('node_modules')) return undefined
            if (id.includes('styled-components')) return 'vendor-styled'
            if (id.includes('@tanstack')) return 'vendor-query'
            if (id.includes('@supabase')) return 'vendor-supabase'
            if (id.includes('react-router')) return 'vendor-router'
            if (id.includes('/react-dom/') || id.includes('/react/')) {
              return 'vendor-react'
            }

            return 'vendor'
          }
        }
      }
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
      restoreMocks: true,
      css: false,
      coverage: {
        provider: 'v8',
        reporter: ['text', 'lcov'],
        include: ['src/**/*.{ts,tsx}'],
        exclude: [
          'src/**/*.test.{ts,tsx}',
          'src/**/*.d.ts',
          'src/@types/**',
          'src/main.tsx',
          'src/test/**',
          // Módulos só de visual: sem ramificação para testar e cobertos pelos
          // e2e/screenshots. Incluí-los só diluía o número.
          'src/**/*.style.ts',
          'src/**/*.styled.ts',
          'src/Styles/**'
        ],
        // Piso = cobertura real medida menos ~2 pontos: (02/12) 44% iniciais,
        // (09/12, caracterização) 92,87/85,65/91,89/93,78 e, após telemetria
        // (09/12): 94,11/85,66/92,05/94,11. O objetivo é travar regressão, não
        // fingir qualidade. Suba o piso junto com os testes.
        thresholds: {
          statements: 92,
          branches: 83,
          functions: 90,
          lines: 92
        }
      }
    }
  }
})

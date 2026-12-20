import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

// Public, indexable pages. Everything else sits behind login and is disallowed in robots.txt.
const publicPaths = ['/', '/login', '/signup', '/privacy', '/terms']
const privatePaths = ['/saved', '/compare', '/alerts', '/legal-docs', '/area-safety', '/tours', '/offers', '/escrow', '/co-ownership', '/package', '/growth', '/legal-advice', '/browse', '/apply', '/tenant', '/landlord', '/seller', '/agent', '/kyc']

// Fills __SITE_URL__ in index.html and emits robots.txt + sitemap.xml from one setting.
// Set VITE_SITE_URL (a Docker build arg) to the real production origin.
const seo = (siteUrl) => ({
  name: 'residebase-seo',
  transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl),
  generateBundle() {
    const lastmod = new Date().toISOString().slice(0, 10)
    this.emitFile({
      type: 'asset', fileName: 'robots.txt',
      source: `User-agent: *\nAllow: /\n${privatePaths.map((p) => `Disallow: ${p}`).join('\n')}\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
    })
    this.emitFile({
      type: 'asset', fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${publicPaths
        .map((p) => `  <url><loc>${siteUrl}${p === '/' ? '/' : p}</loc><lastmod>${lastmod}</lastmod><priority>${p === '/' ? '1.0' : '0.5'}</priority></url>`)
        .join('\n')}\n</urlset>\n`,
    })
  },
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const siteUrl = (env.VITE_SITE_URL || 'https://residebase.com').replace(/\/$/, '')
  return {
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
      seo(siteUrl),
    ],
  }
})

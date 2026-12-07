// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';
import starlightVersions from 'starlight-versions';
import cspHashes from './integrations/csp-hashes.mjs';

export default defineConfig({
  site: 'https://docs.rualens.app',
  build: {
    format: 'directory',
    // Stylesheets stay in files, so the CSP needs no hashes for inline styles.
    inlineStylesheets: 'never',
  },
  integrations: [
    starlight({
      // Fails the build on a broken internal link or anchor.
      // Links to http://localhost:8080 in the guides are meant for the reader's own machine.
      plugins: [
        // The current pages document the latest release; each archived minor release is served under
        // its own path. Adding a version here archives the current pages at the next build.
        starlightVersions({
          current: { label: 'v0.7' },
          versions: [{ slug: '0.6', label: 'v0.6' }],
        }),
        starlightLinksValidator({ errorOnLocalLinks: false }),
      ],
      title: 'RuaLens Docs',
      description: 'Documentation of RuaLens, the open-source, self-hosted DMARC report analyzer.',
      logo: {
        // The header is dark in both themes, like the website's.
        src: './src/assets/rualens-horizontal-dark.svg',
        alt: 'RuaLens',
        replacesTitle: true,
      },
      favicon: '/favicon.svg',
      head: [
        { tag: 'link', attrs: { rel: 'icon', href: '/favicon.ico', sizes: '32x32' } },
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
        { tag: 'meta', attrs: { name: 'theme-color', content: '#081613' } },
      ],
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/rualens/rualens' }],
      editLink: {
        baseUrl: 'https://github.com/rualens/docs/edit/main/',
      },
      customCss: [
        '@fontsource-variable/geist',
        '@fontsource-variable/geist-mono',
        '@fontsource-variable/outfit',
        './src/styles/theme.css',
      ],
      components: {
        SocialIcons: './src/components/SocialIcons.astro',
        Footer: './src/components/Footer.astro',
      },
      sidebar: [
        { label: 'Getting started', items: [{ autogenerate: { directory: 'getting-started' } }] },
        { label: 'Installation', items: [{ autogenerate: { directory: 'install' } }] },
        { label: 'Upgrade and backup', items: [{ autogenerate: { directory: 'upgrade' } }] },
        { label: 'Configuration', items: [{ autogenerate: { directory: 'configuration' } }] },
        { label: 'User guide', items: [{ autogenerate: { directory: 'guide' } }] },
        { label: 'API', items: [{ autogenerate: { directory: 'api' } }] },
      ],
    }),
    cspHashes(),
  ],
});

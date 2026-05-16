// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
  site: 'https://greeny-front-wiki.vercel.app',
  integrations: [
    starlight({
      title: 'Greeny Front Wiki',
      description: '단계적으로 쌓아가는 프론트엔드 지식 정원',
      defaultLocale: 'ko',
      locales: {
        ko: { label: '한국어', lang: 'ko' },
      },
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/yminjuu/greeny-front-wiki',
        },
      ],
      lastUpdated: true,
      pagination: true,
      sidebar: [
        {
          label: 'React Native',
          items: [{ autogenerate: { directory: 'react-native' } }],
        },
      ],
    }),
  ],
});

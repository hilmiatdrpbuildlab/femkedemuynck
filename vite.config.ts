import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Separate build config: see wrangler.build.jsonc (keeps worker/index.js from being overwritten).
			adapter: adapter({ config: 'wrangler.build.jsonc' }),
			alias: { $lib: 'src/lib' },
			// Security headers: SvelteKit adds nonces/hashes for its own scripts.
			csp: {
				mode: 'auto',
				directives: {
					'default-src': ['self'],
					'script-src': ['self'],
					'style-src': ['self', 'unsafe-inline'],
					// All images and videos (including the portfolio under creator/) load from Neon object storage.
					'img-src': ['self', 'data:', 'blob:', 'https://*.aws.neon.tech'],
					'media-src': ['self', 'blob:', 'https://*.aws.neon.tech'],
					'font-src': ['self', 'data:'],
					// Browsers upload straight to Neon object storage with presigned URLs.
					'connect-src': ['self', 'https://*.aws.neon.tech'],
					'frame-src': ['self'],
					'frame-ancestors': ['self'],
					'form-action': ['self'],
					'base-uri': ['self'],
					'object-src': ['none']
				}
			}
		})
	],
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});

import { previewContext } from '$lib/server/content';
import type { PageServerLoad } from './$types';

// Admin/editor only (guarded in hooks). Blocks arrive from the editor via postMessage.
export const load: PageServerLoad = async () => ({ ctx: await previewContext() });

// One video lightbox per page: blocks call play(), VideoLightbox (in BlockRenderer) shows it.
export interface LightboxItem {
	title: string;
	videoUrl: string;
	poster?: string;
	views?: string;
	link?: string;
	linkLabel?: string;
}

export const lightbox = $state<{ item: LightboxItem | null }>({ item: null });

export function play(item: LightboxItem) {
	lightbox.item = item;
}

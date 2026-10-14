// Live data that data-driven blocks (curriculum, offer, cards) read at render time.
// Built on the server, passed to the renderer, identical for the public page and the CMS preview.

export interface PlanOption {
	id: string;
	instalments: number;
	label: string;
	amount: string;
	total: string;
}

export interface CurriculumModule {
	position: number;
	title: string;
	summary: string;
	lessons: Array<{ title: string; minutes: number; isPreview: boolean }>;
}

export interface CardItem {
	eyebrow: string;
	title: string;
	body: string;
	href: string;
	imageUrl?: string | null;
}

export interface MediaRef {
	url: string;
	alt: string;
	width: number | null;
	height: number | null;
}

export interface BlockContext {
	plans: PlanOption[];
	curriculum: CurriculumModule[];
	lessonCount: number;
	letters: CardItem[];
	guides: CardItem[];
	media: Record<string, MediaRef>;
	preview?: boolean;
}

export const emptyContext: BlockContext = { plans: [], curriculum: [], lessonCount: 0, letters: [], guides: [], media: {} };

/**
 * One block registry, two renderers: the public route and the CMS PreviewPane both
 * render through this map, so the preview is always the real thing.
 */
import type { Component } from 'svelte';
import type { BlockProps } from '$lib/components/public/blocks/types';
import HeroBlock from '$lib/components/public/blocks/HeroBlock.svelte';
import SectionHeaderBlock from '$lib/components/public/blocks/SectionHeaderBlock.svelte';
import ProseBlock from '$lib/components/public/blocks/ProseBlock.svelte';
import QuoteBlock from '$lib/components/public/blocks/QuoteBlock.svelte';
import ChaptersBlock from '$lib/components/public/blocks/ChaptersBlock.svelte';
import CalloutBlock from '$lib/components/public/blocks/CalloutBlock.svelte';
import CtaBlock from '$lib/components/public/blocks/CtaBlock.svelte';
import DividerBlock from '$lib/components/public/blocks/DividerBlock.svelte';
import ImageBlock from '$lib/components/public/blocks/ImageBlock.svelte';
import SignatureBlock from '$lib/components/public/blocks/SignatureBlock.svelte';
import NewsletterBlock from '$lib/components/public/blocks/NewsletterBlock.svelte';
import CardsBlock from '$lib/components/public/blocks/CardsBlock.svelte';
import CourseHeroBlock from '$lib/components/public/blocks/CourseHeroBlock.svelte';
import FitListBlock from '$lib/components/public/blocks/FitListBlock.svelte';
import SystemStepsBlock from '$lib/components/public/blocks/SystemStepsBlock.svelte';
import CurriculumBlock from '$lib/components/public/blocks/CurriculumBlock.svelte';
import OfferBlock from '$lib/components/public/blocks/OfferBlock.svelte';
import TestimonialsBlock from '$lib/components/public/blocks/TestimonialsBlock.svelte';
import AuthorNoteBlock from '$lib/components/public/blocks/AuthorNoteBlock.svelte';
import BrandStripBlock from '$lib/components/public/blocks/BrandStripBlock.svelte';
import FaqBlock from '$lib/components/public/blocks/FaqBlock.svelte';
import ArchHeroBlock from '$lib/components/public/blocks/ArchHeroBlock.svelte';
import LogoMarqueeBlock from '$lib/components/public/blocks/LogoMarqueeBlock.svelte';
import FeatureCardsBlock from '$lib/components/public/blocks/FeatureCardsBlock.svelte';
import VideoShowcaseBlock from '$lib/components/public/blocks/VideoShowcaseBlock.svelte';
import VideoLibraryBlock from '$lib/components/public/blocks/VideoLibraryBlock.svelte';
import HookTestBlock from '$lib/components/public/blocks/HookTestBlock.svelte';
import PolaroidGalleryBlock from '$lib/components/public/blocks/PolaroidGalleryBlock.svelte';
import BrandWallBlock from '$lib/components/public/blocks/BrandWallBlock.svelte';
import ServicesBlock from '$lib/components/public/blocks/ServicesBlock.svelte';
import ProcessStepsBlock from '$lib/components/public/blocks/ProcessStepsBlock.svelte';
import ReviewCardsBlock from '$lib/components/public/blocks/ReviewCardsBlock.svelte';
import AboutPolaroidsBlock from '$lib/components/public/blocks/AboutPolaroidsBlock.svelte';
import AudienceArchBlock from '$lib/components/public/blocks/AudienceArchBlock.svelte';
import PlatformStatsBlock from '$lib/components/public/blocks/PlatformStatsBlock.svelte';
import PillarsBlock from '$lib/components/public/blocks/PillarsBlock.svelte';
import FeedGridBlock from '$lib/components/public/blocks/FeedGridBlock.svelte';
import ContactCtaBlock from '$lib/components/public/blocks/ContactCtaBlock.svelte';

export const blockComponents: Record<string, Component<BlockProps>> = {
	hero: HeroBlock,
	'section-header': SectionHeaderBlock,
	prose: ProseBlock,
	quote: QuoteBlock,
	chapters: ChaptersBlock,
	callout: CalloutBlock,
	cta: CtaBlock,
	divider: DividerBlock,
	image: ImageBlock,
	signature: SignatureBlock,
	newsletter: NewsletterBlock,
	cards: CardsBlock,
	'course-hero': CourseHeroBlock,
	'fit-list': FitListBlock,
	'system-steps': SystemStepsBlock,
	curriculum: CurriculumBlock,
	offer: OfferBlock,
	testimonials: TestimonialsBlock,
	'author-note': AuthorNoteBlock,
	'brand-strip': BrandStripBlock,
	faq: FaqBlock,
	'arch-hero': ArchHeroBlock,
	'logo-marquee': LogoMarqueeBlock,
	'feature-cards': FeatureCardsBlock,
	'video-showcase': VideoShowcaseBlock,
	'video-library': VideoLibraryBlock,
	'hook-test': HookTestBlock,
	'polaroid-gallery': PolaroidGalleryBlock,
	'brand-wall': BrandWallBlock,
	services: ServicesBlock,
	'process-steps': ProcessStepsBlock,
	'review-cards': ReviewCardsBlock,
	'about-polaroids': AboutPolaroidsBlock,
	'audience-arch': AudienceArchBlock,
	'platform-stats': PlatformStatsBlock,
	pillars: PillarsBlock,
	'feed-grid': FeedGridBlock,
	'contact-cta': ContactCtaBlock
};

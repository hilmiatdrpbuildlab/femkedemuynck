// Toasts: bottom-left, Ivoire. Info disappears after a while; errors stay until dismissed.
export interface ToastItem {
	id: number;
	message: string;
	tone: 'info' | 'error';
}

let nextId = 1;
export const toasts = $state<{ items: ToastItem[] }>({ items: [] });

export function toast(message: string, tone: 'info' | 'error' = 'info') {
	const id = nextId++;
	toasts.items.push({ id, message, tone });
	if (tone === 'info') setTimeout(() => dismiss(id), 5000);
}

export function dismiss(id: number) {
	toasts.items = toasts.items.filter((t) => t.id !== id);
}

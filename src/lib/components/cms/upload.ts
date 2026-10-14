/**
 * Browser-side upload: register → PUT the bytes (presigned, straight to Neon object storage)
 * → confirm. The same three steps work with the Postgres fallback.
 */
export interface UploadedMedia {
	id: string;
	filename: string;
	url: string | null;
	bucket: 'public' | 'private';
}

async function imageSize(file: File): Promise<{ width?: number; height?: number }> {
	if (!file.type.startsWith('image/')) return {};
	const url = URL.createObjectURL(file);
	try {
		const img = new Image();
		img.src = url;
		await img.decode();
		return { width: img.naturalWidth, height: img.naturalHeight };
	} catch {
		return {};
	} finally {
		URL.revokeObjectURL(url);
	}
}

async function failure(res: Response): Promise<never> {
	const text = await res.text();
	let message = text;
	try {
		message = (JSON.parse(text) as { message?: string }).message ?? text;
	} catch {
		/* plain text */
	}
	throw new Error(message || `Upload mislukt (${res.status}).`);
}

export async function uploadFile(file: File, opts: { bucket: 'public' | 'private'; alt?: string }): Promise<UploadedMedia> {
	const size = await imageSize(file);
	const start = await fetch('/api/uploads', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ filename: file.name, mime: file.type, size: file.size, bucket: opts.bucket, alt: opts.alt ?? '', ...size })
	});
	if (!start.ok) await failure(start);
	const { id, url } = (await start.json()) as { id: string; url: string; direct: boolean };

	const put = await fetch(url, { method: 'PUT', body: file, headers: { 'content-type': file.type } });
	if (!put.ok) await failure(put);

	const done = await fetch(`/api/uploads/${id}/complete`, { method: 'POST' });
	if (!done.ok) await failure(done);
	return (await done.json()) as UploadedMedia;
}

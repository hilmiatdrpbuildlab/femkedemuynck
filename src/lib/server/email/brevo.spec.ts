import { describe, expect, it } from 'vitest';
import { BREVO_SEND_URL, BrevoError, parseAddressList, sendBrevoEmail } from './brevo';

describe('sendBrevoEmail', () => {
	it('posts the message with the api-key header and returns the messageId', async () => {
		const calls: { url: string; init: RequestInit }[] = [];
		const fetchFn = (async (url: string, init: RequestInit) => {
			calls.push({ url, init });
			return new Response(JSON.stringify({ messageId: '<m1@brevo>' }), { status: 201 });
		}) as unknown as typeof fetch;
		const id = await sendBrevoEmail(
			'key-1',
			{
				from: { email: 'a@x.be', name: 'A' },
				to: [{ email: 'b@y.be' }],
				cc: [],
				subject: 'S',
				html: '<p>H</p>'
			},
			fetchFn
		);
		expect(id).toBe('<m1@brevo>');
		expect(calls[0].url).toBe(BREVO_SEND_URL);
		expect((calls[0].init.headers as Record<string, string>)['api-key']).toBe('key-1');
		expect(JSON.parse(calls[0].init.body as string)).toEqual({
			sender: { email: 'a@x.be', name: 'A' },
			to: [{ email: 'b@y.be' }],
			subject: 'S',
			htmlContent: '<p>H</p>'
		});
	});

	it('throws BrevoError on a non-2xx answer', async () => {
		const fetchFn = (async () =>
			new Response('{"code":"unauthorized"}', { status: 401 })) as unknown as typeof fetch;
		await expect(
			sendBrevoEmail(
				'k',
				{ from: { email: 'a@x.be' }, to: [{ email: 'b@y.be' }], subject: 'S', html: '' },
				fetchFn
			)
		).rejects.toBeInstanceOf(BrevoError);
	});

	it('parses address lists', () => {
		expect(parseAddressList('a@x.be, b@y.be;nope')).toEqual([
			{ email: 'a@x.be' },
			{ email: 'b@y.be' }
		]);
		expect(parseAddressList(undefined)).toEqual([]);
	});
});

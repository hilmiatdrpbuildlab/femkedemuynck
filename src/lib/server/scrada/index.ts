/**
 * Scrada bridge: paid Academy sales → Scrada POS receipts ("Scrada receipts").
 * Framework-free on purpose (no `$app` / `$lib` imports), so it can run in this app or in a
 * small standalone Worker next to HeyClients. See README.md in this folder.
 */
export * from './types';
export * from './sale';
export * from './codes';
export * from './time';
export * from './client';
export * from './mapper';
export * from './sync';

// Types for party-transport.js (shared by the app and the game).
export const PARTY_MAX: number;
export const PARTY_CODE_LETTERS: string;
export function partyCode(random?: () => number): string;
export function normalizePartyCode(text: unknown): string | null;
export function partyMembers(list: unknown[]): { id: string; name: string; host: boolean; joinedAt: number }[];
export type PartyChannel = { track(meta: object): void; send(kind: string, data: unknown): void; close(): void };
export type PartyOpener = (
  name: string,
  handlers: { members(list: unknown[]): void; message(from: string, kind: string, data: unknown): void }
) => PartyChannel;
export function createPartyHub(
  openChannel: PartyOpener,
  emit: (msg: Record<string, unknown>) => void
): { handle(msg: unknown): void; readonly active: boolean; close(reason?: string): void };
export function broadcastChannelOpener(BC?: typeof BroadcastChannel): PartyOpener;
export function supabaseChannelOpener(client: unknown): PartyOpener;

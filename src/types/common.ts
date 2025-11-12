import { ZRosterObject, ZRosterTuples } from "../schemas/tfl";

/**
 * A 32-byte identifier as hex (0x + 64 lowercase hex chars).
 * @remarks
 * Use {@link isHex32} or the Zod schema to validate user input before casting.
 * @example
 * const id: Hex32 = "0x" + "ab".repeat(32) as Hex32;
 */
export type Hex32 = string & { readonly __hex32: unique symbol };

/** A staker’s stake expressed in zatoshis. */
export type TFLStakerZats = { id: Hex32; stakeZats: bigint };

/** A staker’s stake expressed in ZEC as an exact decimal string. */
export type TFLStakerZec = { id: Hex32; stakeZec: string };

const normalizeHex32 = (h: string): Hex32 => {
	const s = h.startsWith("0x") || h.startsWith("0X") ? h.slice(2) : h;
	return `0x${s.toLowerCase()}` as Hex32;
};

const ZEC_DECIMALS = 8n;
export const toZecString = (zats: bigint): string => {
	const sign = zats < 0n ? "-" : "";
	const abs = zats < 0n ? -zats : zats;
	const whole = abs / 10n ** ZEC_DECIMALS;
	const frac = abs % 10n ** ZEC_DECIMALS;
	const fracStr = frac
		.toString()
		.padStart(Number(ZEC_DECIMALS), "0")
		.replace(/0+$/, ""); // TODO: Trimming should be unnecessary
	return fracStr.length ? `${sign}${whole}.${fracStr}` : `${sign}${whole}`;
};

type ParsedRoster = Array<{ id: Hex32; stakeZats: bigint }>;
export function parseRoster(input: unknown): ParsedRoster {
	// Try array of tuples
	const t = ZRosterTuples.safeParse(input);
	if (t.success) {
		return t.data.map(([id, stake]) => ({
			id: normalizeHex32(id),
			stakeZats: stake,
		}));
	}
	// Try object map
	const m = ZRosterObject.safeParse(input);
	if (m.success) {
		return Object.entries(m.data).map(([id, stake]) => ({
			id: normalizeHex32(id),
			stakeZats: stake,
		}));
	}

	// Throw a Zod error
	ZRosterTuples.parse(input);
	return []; // TODO: Unreachable
}

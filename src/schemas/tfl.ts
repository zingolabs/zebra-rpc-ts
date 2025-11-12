import { z } from "zod";
import { parseRoster } from "../types/common";

const ZHex32Raw = z.string().refine(
	(s) => {
		// TODO: consider removing this trim
		const t = s.trim();
		const noPrefix = t.startsWith("0x") || t.startsWith("0X") ? t.slice(2) : t;
		return /^[0-9a-fA-F]{64}$/.test(noPrefix);
	},
	{ message: "expected 32-byte hex" },
);

/**
 * Accepts stake as number | bigint | decimal string, normalizes to bigint.
 * TS type is `bigint | number | string`.
 */
export const ZU64Like = z
	.union([
		z.bigint(),
		z
			.number()
			.int()
			.nonnegative(), // Note: only safe up to 2^53-1
		z
			.string()
			.regex(/^\d+$/)
			.transform((s) => BigInt(s)),
	])
	.transform((v) =>
		typeof v === "bigint" ? v : typeof v === "number" ? BigInt(v) : v,
	);

// Roster may be array of tuples OR object map
export const ZRosterTuples = z.array(z.tuple([ZHex32Raw, ZU64Like]));
export const ZRosterObject = z.record(ZHex32Raw, ZU64Like);

export const ZRoster = z.any().transform(parseRoster);

import { beforeAll, describe, expect, it } from "vitest";
import { ZebraClient } from "../../src";
import { basic_auth } from "../helpers/auth";

const ZURL = process.env.ZEBRA_URL ?? "http://127.0.0.1:8232";
const ZUSER = process.env.ZEBRA_USER ?? "";
const ZPASS = process.env.ZEBRA_PASS ?? "";

let client: ZebraClient;

beforeAll(() => {
	const headers: Record<string, string> = {};
	if (ZUSER || ZPASS) headers.Authorization = basic_auth(ZUSER, ZPASS);
	client = new ZebraClient(ZURL, { headers, timeoutMs: 10_000 });
});

describe("ZebraClient (integration) - getTflRosterZec", () => {
	it("returns an array of { id, stakeZec } or null", async () => {
		const roster = await client.getTflRosterZec();

		// If null, TFL service is not available
		if (roster === null) {
			throw new Error(
				"getTflRosterZec returned null unexpectedly. Is TFL activated?",
			);
		}

		expect(Array.isArray(roster)).toBe(true);

		if (roster.length > 0) {
			const { id, stakeZec } = roster[0];
			expect(typeof id).toBe("string");
			expect(/^0x[0-9a-f]{64}$/.test(id)).toBe(true);

			// `stakeZec` is a precise decimal string
			expect(typeof stakeZec).toBe("string");
			// Accept strings like "0", "123", "0.00000001", "12.34", etc. No sign expected here.
			expect(/^\d+(\.\d+)?$/.test(stakeZec)).toBe(true);
		}
	});
});

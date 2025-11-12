// tests/zroster.tuples.unit.test.ts
import { describe, expect, it } from "vitest";
import { ZRoster } from "../../src/schemas/tfl";

describe("ZRoster (tuples form)", () => {
	it("parses array of [hex32, u64-like] and normalizes hex", () => {
		// Order is: string, number, bigint
		const input = [
			[
				"aabbccddeeff00112233445566778899AABBCCDDEEFF00112233445566778899",
				"100000000",
			],
			[
				"0XFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF",
				42,
			],
			[
				"0x0123456789abcdef0123456789ABCDEF0123456789abcdef0123456789ABCDEF",
				0n,
			],
		] as const;

		const out = ZRoster.parse(input);

		// 3 entries
		expect(out).toHaveLength(3);

		expect(out[0]?.id).toBe(
			"0xaabbccddeeff00112233445566778899aabbccddeeff00112233445566778899",
		);

		// Bigint conversion
		expect(typeof out[0]?.stakeZats).toBe("bigint");
		expect(out[1]?.stakeZats).toBe(42n);
		expect(out[2]?.stakeZats).toBe(0n);

		out.forEach(({ id }) => {
			expect(/^0x[0-9a-f]{64}$/.test(id)).toBe(true);
		});
	});

	it("throws on invalid hex shape", () => {
		const bad = [["0x1234", "10"]];
		expect(() => ZRoster.parse(bad)).toThrowError(/32-byte hex/i);
	});

	it("throws on invalid stake", () => {
		// Decimal not allowed, should be bigint
		const bad = [[`0x${"11".repeat(32)}`, "12.34"]];
		expect(() => ZRoster.parse(bad)).toThrowError();
	});
});

import { describe, expect, it } from "vitest";
import { ZRoster } from "../../src/schemas/tfl";

describe("ZHex32Raw robustness (via ZRoster)", () => {
	it("accepts uppercase 0X prefix", () => {
		const id = `0X${"F".repeat(64)}`;
		const out = ZRoster.parse([[id, "1"]]);
		expect(out[0]?.id).toBe(`0x${"f".repeat(64)}`); // normalized
		expect(out[0]?.stakeZats).toBe(1n);
	});

	it("accepts no prefix", () => {
		const id = "A".repeat(64);
		const out = ZRoster.parse([[id, "2"]]);
		expect(out[0]?.id).toBe(`0x${"a".repeat(64)}`);
		expect(out[0]?.stakeZats).toBe(2n);
	});

	it("rejects non-hex or wrong length", () => {
		expect(() => ZRoster.parse([["0x1234", "1"]])).toThrow(/32-byte hex/i);
		expect(() => ZRoster.parse([["Z".repeat(64), "1"]])).toThrow();
	});
});

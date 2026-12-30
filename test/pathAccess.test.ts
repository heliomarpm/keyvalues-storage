import { describe, expect, it } from "vitest";

import { getByPath, hasByPath, setByPath, unsetByPath } from "../src/core/utils";

describe("pathAccess", () => {
	describe("getByPath", () => {
		it("reads nested properties using dot notation, arrays, and bracket indices", () => {
			const data = {
				color: {
					name: "cerulean",
					code: {
						rgb: [0, 179, 230],
						hex: "#003BE6",
					},
				},
				"with.dot": {
					inner: 42,
				},
			};

			expect(getByPath(data, "color.name")).toBe("cerulean");
			expect(getByPath(data, ["color", "code", "hex"])).toBe("#003BE6");
			expect(getByPath(data, "color.code.rgb[1]")).toBe(179);
			expect(getByPath(data, "['with.dot'].inner")).toBe(42);
			expect(getByPath(data, '["with.dot"].inner')).toBe(42);
			expect(getByPath(data, "color.missing")).toBeUndefined();
			expect(getByPath(data, "")).toBeUndefined();
			expect(getByPath(data, [])).toBeUndefined();
		});

		it("blocks prototype keys and inherited properties", () => {
			const data = { safe: 1 };
			expect(getByPath(data, "__proto__")).toBeUndefined();
			expect(getByPath(data, "constructor")).toBeUndefined();
			expect(getByPath(data, "prototype")).toBeUndefined();
			expect(getByPath(data, "toString")).toBeUndefined();
		});
	});

	describe("hasByPath", () => {
		it("checks own nested keys accurately", () => {
			const data = { a: { b: null, list: [10, 20] } };
			expect(hasByPath(data, "a.b")).toBe(true);
			expect(hasByPath(data, "a.list[1]")).toBe(true);
			expect(hasByPath(data, "a.list[2]")).toBe(false);
			expect(hasByPath(data, ["a", "c"])).toBe(false);
			expect(hasByPath(data, "")).toBe(false);
			expect(hasByPath(data, "toString")).toBe(false);
			expect(hasByPath(data, "__proto__")).toBe(false);
		});
	});

	describe("setByPath", () => {
		it("creates intermediate objects and arrays when needed", () => {
			const obj: Record<string, unknown> = {};
			setByPath(obj, "a.b.c", 123);
			setByPath(obj, "items[0].name", "first");
			setByPath(obj, ["color", "hue"], "bluish");
			setByPath(obj, "", "ignored");

			expect(obj).toEqual({
				a: { b: { c: 123 } },
				items: [{ name: "first" }],
				color: { hue: "bluish" },
			});
		});

		it("overwrites primitive intermediate values with object or array", () => {
			const obj: Record<string, unknown> = { settings: "pt-BR" };
			setByPath(obj, "settings.theme", "dark");
			expect(obj).toEqual({ settings: { theme: "dark" } });
		});

		it("throws on forbidden prototype pollution segments", () => {
			const obj: Record<string, unknown> = {};
			expect(() => setByPath(obj, "__proto__.polluted", true)).toThrow('Invalid key path segment: "__proto__" is forbidden');
			expect(() => setByPath(obj, "constructor.prototype.polluted", true)).toThrow('Invalid key path segment: "constructor" is forbidden');
			expect(() => setByPath(obj, ["a", "prototype", "x"], true)).toThrow('Invalid key path segment: "prototype" is forbidden');
			expect(({} as Record<string, unknown>).polluted).toBeUndefined();
		});
	});

	describe("unsetByPath", () => {
		it("deletes nested object properties and array elements", () => {
			const obj = {
				color: { name: "cerulean", rgb: [0, 179, 230] },
			};

			expect(unsetByPath(obj, "color.name")).toBe(true);
			expect(obj.color).not.toHaveProperty("name");

			expect(unsetByPath(obj, "color.rgb[1]")).toBe(true);
			expect(1 in obj.color.rgb).toBe(false);

			expect(unsetByPath(obj, "color.missing")).toBe(false);
			expect(unsetByPath(obj, "missing.deep")).toBe(false);
			expect(unsetByPath(obj, "")).toBe(false);
			expect(unsetByPath(obj, "__proto__.polluted")).toBe(false);
		});
	});
});

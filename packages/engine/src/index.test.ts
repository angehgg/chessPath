import { describe, expect, it } from "vitest";
import { hello } from "./index";

describe("hello", () => {
  it("saluda por el nombre", () => {
    expect(hello("chessPath")).toBe("Hola, chessPath");
  });
});

import { msg, part, plural, select } from "@undrstrytools/shared/en";
import { describe, expect, it } from "@effect/vitest";

import { m } from "./messages.ts";

describe("Nitro English messages", () => {
  it("renders plain strings, variables, plurals, and selects in English by default", () => {
    expect(m(msg("Cancel"))).toBe("Cancel");
    expect(m(msg`Stop ${{ position: 2 }}`)).toBe("Stop 2");
    expect(
      m(
        msg`${plural({ count: 1 }, { one: part`${{ count: 1 }} item`, other: part`${{ count: 1 }} items` })}`,
      ),
    ).toBe("1 item");
    expect(
      m(
        msg`${plural({ count: 3 }, { one: part`${{ count: 3 }} item`, other: part`${{ count: 3 }} items` })}`,
      ),
    ).toBe("3 items");
    expect(
      m(
        msg`Open ${select({ term: "mr" as "mr" | "cr" | "pr" }, { mr: "merge request", cr: "change request", other: "pull request" })}`,
      ),
    ).toBe("Open merge request");
  });
});

import assert from "node:assert/strict";
import test from "node:test";
import { wrapIndex } from "./studio";

test("passage index wraps at both ends", () => {
  assert.equal(wrapIndex(0, 4, -1), 3);
  assert.equal(wrapIndex(3, 4, 1), 0);
  assert.equal(wrapIndex(1, 4, 1), 2);
});

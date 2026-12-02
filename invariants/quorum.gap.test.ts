import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { openSession, submitReport, votesStillNeeded } from "./quorum.ts";

const entropy = "ab".repeat(32);

describe("votesStillNeeded", () => {
  it("starts at the threshold and hits zero when quorum forms", () => {
    let session = openSession({
      id: 1,
      oracleIds: ["a", "b", "c"],
      threshold: 2,
      deadlineTs: 100,
    });
    assert.equal(votesStillNeeded(session), 2);
    const first = submitReport(session, { oracleId: "a", entropy, reportedTs: 10 });
    assert.equal(first.ok, true);
    if (!first.ok || !first.session) return;
    session = first.session;
    assert.equal(votesStillNeeded(session), 1);
    assert.equal(session.phase, "open");
    const second = submitReport(session, { oracleId: "b", entropy, reportedTs: 11 });
    assert.equal(second.ok, true);
    if (!second.ok || !second.session) return;
    assert.equal(second.session.phase, "quorum");
    assert.equal(votesStillNeeded(second.session), 0);
  });
});

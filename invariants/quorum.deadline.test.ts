import assert from "node:assert/strict";
import test from "node:test";
import { closeDeadline, isSuspended, openSession, submitReport } from "./quorum.ts";

const T0 = 1_000_000;
const ENTROPY = "ab".repeat(32);

test("a report at the deadline counts, and one second later does not", () => {
  const session = openSession({
    id: 1,
    oracleIds: ["ora_a", "ora_b"],
    threshold: 2,
    deadlineTs: T0 + 60,
  });
  assert.equal(closeDeadline(session, T0 + 59).ok, false);
  const onTime = submitReport(session, {
    oracleId: "ora_a",
    entropy: ENTROPY,
    reportedTs: T0 + 60,
  });
  assert.equal(onTime.ok, true);
  if (!onTime.ok) return;
  assert.equal(onTime.session.reports.size, 1);
  const late = submitReport(session, {
    oracleId: "ora_a",
    entropy: ENTROPY,
    reportedTs: T0 + 61,
  });
  assert.equal(late.ok, false);
  if (!late.ok) assert.equal(late.reason, "late");
});

test("four strikes do not suspend, and the fifth does", () => {
  let session = openSession({
    id: 2,
    oracleIds: ["ora_a", "ora_b"],
    threshold: 2,
    deadlineTs: T0,
  });
  for (let i = 0; i < 4; i++) {
    const closed = closeDeadline(session, T0 + i);
    assert.equal(closed.ok, true);
    if (!closed.ok) return;
    session = { ...closed.session, phase: "open", reports: new Map() };
  }
  assert.equal(session.oracles.get("ora_a")?.strikes, 4);
  assert.equal(isSuspended(session, "ora_a"), false);
  const fifth = closeDeadline(session, T0 + 4);
  assert.equal(fifth.ok, true);
  if (!fifth.ok) return;
  assert.equal(fifth.session.oracles.get("ora_a")?.strikes, 5);
  assert.equal(isSuspended(fifth.session, "ora_a"), true);
});

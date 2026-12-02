export function isSuspended(session: Session, oracleId: string): boolean {
  return session.oracles.get(oracleId)?.suspended === true;
}

/** Reports still required to reach threshold. Zero once quorum has formed. */
export function votesStillNeeded(session: Session): number {
  const gap = session.config.threshold - session.reports.size;
  return gap > 0 ? gap : 0;
}

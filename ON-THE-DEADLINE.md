# A report on the deadline still counts. Four strikes do not suspend.

The late check is `reportedTs > deadline`. The close check is `nowTs < deadline`. The deadline second itself is still on time for a report, and it is also late enough to close.

| Second | Report | Close |
| --- | --- | --- |
| `59` after the open | — | too early |
| `60`, the deadline | counts | allowed |
| `61` | late, one strike, not stored | — |

Suspension starts at `5` strikes. After `4` silent closes the oracle has `4` strikes and is still allowed to report. The fifth close suspends it.

This file does not call an oracle.

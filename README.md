# Output Gate Tracer

Find which signal keeps a tiny data handoff waiting and see why a signal must return low before the next stage can finish.

[Website](https://sreenivas-sadhu-prabhakara.github.io/rfc-0012-output-gate-tracer/) · [Source](https://github.com/Sreenivas-Sadhu-Prabhakara/rfc-0012-output-gate-tracer) · [RFC 12](https://www.rfc-editor.org/rfc/rfc12.txt) · [Status](https://www.rfc-editor.org/info/rfc12) · [Errata](https://www.rfc-editor.org/errata_search.php?rfc=12)

## Use

Inspect a sequence of strobe/readiness samples, step through the three output gates, and export a worksheet showing waits and a single completed bit handoff.

Audience: Students, educators and developers learning handshake sequencing.

In the example, the repeated 0 1 row keeps the model waiting for RFNBIT to become 0. Remove the last row and observe the incomplete handoff. Add 0 0 to finish it. Why would adding another 0 1 never help?

## Run locally

Serve this directory with `python3 -m http.server 8000`, then open http://localhost:8000. There is no build step and no runtime dependency. Run `node --test` (Node 22 or later).

Assets use relative paths. Once loaded, all interactions and worksheet downloads work in the open tab offline. Offline reload is not guaranteed. Inputs remain in memory and are never sent or persistently saved. No analytics, external fonts or tracking.

## Evidence and limitations

RFC 12 HOST TO IMP MESSAGE text page 4: STROBE DATA WORD wait, load register, RFNBIT=1 wait, asserted host-bit signal, RFNBIT=0 wait; page 5 connector A clears host-bit signal.

Original bounded trace of three waits and one bit handoff. Each row evaluates one active gate; rows are logical observations, not clock cycles. Signals in other gates are ignored. The model stops after connector A clears the signal, not at end of message. The remaining diagram has an unconnected B label in the cached text and unspecified external assignments. It cannot establish physical timing, timeout rules, full word transmission or LSTWD behavior. HOST BET is displayed as HOST BIT, matching page 5.

Official status: UNKNOWN, Legacy stream. UNKNOWN is not the HISTORIC status. This is a historical teaching tool, not a current Internet standard. Official metadata lists no successor or update. The cached text does not include BBN Report 1822 Appendix B logic definitions.

Live official errata searches on 20 December 2026 returned no matching records; this does not establish absence of errors.

## Publication

Prepared for the deterministic daily runner. The runner tests, creates the public repository, pushes files, enables branch-based GitHub Pages and verifies the live URL. This build does not publish. `ci/test.yml` is an inactive optional Actions template; activating it under `.github/workflows/` requires suitable upload permission.

See [PROMOTION.md](PROMOTION.md) for sharing copy and a teaching exercise. Independent project, not affiliated with the IETF or RFC Editor. Project code is MIT licensed. Referenced RFCs retain their notices.

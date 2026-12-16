# Agent registry

Every session adds one row when it starts. Names come from
`node scripts/knowledge/next-id.mjs agent <role>`.
Roles: Architect, Builder (and one <Lane>Builder series per lane when lanes
are on), Explorer, Reviewer, ControlRoom, BrainKeeper. Add rows only at the
end; never change an old row (git keeps both sides' new rows by itself).

| Name | Role | Date | Task | Session |
| --- | --- | --- | --- | --- |
| Architect-001 | Architect | 2026-12-09 | Set-up: Second Brain system, stack and privacy decisions | local VS Code session |
| Builder-001 | Builder | 2026-12-09 | T-01 Foundation and dry run | https://claude.ai/code/session_01VCkMddrPRJZ8yQM41WpCNd |
| Builder-002 | Builder | 2026-12-09 | T-02 Theme and content guards | https://claude.ai/code/session_01VCkMddrPRJZ8yQM41WpCNd |
| Builder-003 | Builder | 2026-12-10 | T-03 Header and footer | https://claude.ai/code/session_01VCkMddrPRJZ8yQM41WpCNd |
| Builder-004 | Builder | 2026-12-10 | T-04 Hero | https://claude.ai/code/session_01VCkMdcv49APfGrMrx27BA8 |
| ControlRoom-001 | ControlRoom | 2026-12-10 | Recorded the owner's approval of P-0001; queued T-13 | https://claude.ai/code/session_01VCkMdcv49APfGrMrx27BA8 |
| Builder-005 | Builder | 2026-12-10 | T-05 Sections | https://claude.ai/code/session_01VCkMdcv49APfGrMrx27BA8 |
| Builder-006 | Builder | 2026-12-10 | T-13 Flag classes that do nothing (P-0001) | https://claude.ai/code/session_01VCkMdcv49APfGrMrx27BA8 |
| Builder-007 | Builder | 2026-12-11 | T-06 FAQ and contact form | https://claude.ai/code/session_01VCkMdboP2SLMYf1mUvRf5e |
| Builder-008 | Builder | 2026-12-12 | T-07 Privacy and 404 pages | https://claude.ai/code/session_01VCkMdboP2SLMYf1mUvRf5e |
| ControlRoom-002 | ControlRoom | 2026-12-14 | Recorded the owner's approval of P-0002; queued T-14 | https://claude.ai/code/session_01VCkMdboP2SLMYf1mUvRf5e |
| Builder-009 | Builder | 2026-12-14 | T-14 Serve our 404 page on Cloudflare (P-0002) | https://claude.ai/code/session_01VCkMdfVbKMPMfZ1NBWyYjq |
| Builder-010 | Builder | 2026-12-14 | T-08 Quality checks | https://claude.ai/code/session_01VCkMdfVbKMPMfZ1NBWyYjq |
| Builder-011 | Builder | 2026-12-14 | T-09 Search and sharing | https://claude.ai/code/session_01VCkMdfVbKMPMfZ1NBWyYjq |
| Builder-012 | Builder | 2026-12-14 | T-10 Connect zenacel.com | https://claude.ai/code/session_01VCkMdfVbKMPMfZ1NBWyYjq |
| Builder-013 | Builder | 2026-12-15 | T-12 Visitor stats | https://claude.ai/code/session_01VCkMdfVbKMPMfZ1NBWyYjq |
| Builder-014 | Builder | 2026-12-15 | T-11 Make the contact form send (inbox left unset, owner's choice) | https://claude.ai/code/session_01VCkMdfVbKMPMfZ1NBWyYjq |
| Builder-015 | Builder | 2026-12-16 | Owner-requested fix: hide the contact email (D-0009); guided the owner through connecting the form | https://claude.ai/code/session_01VCkMdfVbKMPMfZ1NBWyYjq |
| Builder-016 | Builder | 2026-12-16 | Owner-requested: required phone field with country code and flag | https://claude.ai/code/session_01VCkMdfVbKMPMfZ1NBWyYjq |
| Builder-017 | Builder | 2026-12-16 | Owner-requested: phone box takes digits only, up to the country's length | https://claude.ai/code/session_01VCkMdfVbKMPMfZ1NBWyYjq |
| Builder-018 | Builder | 2026-12-16 | Owner-requested: hero logo lines draw bottom to top | https://claude.ai/code/session_01VCkMdcFzg5Qn8TtauZ22MQ |
| Builder-019 | Builder | 2026-12-16 | Owner-requested: hero background lines left to right only, six at once | https://claude.ai/code/session_01VCkMdcFzg5Qn8TtauZ22MQ |

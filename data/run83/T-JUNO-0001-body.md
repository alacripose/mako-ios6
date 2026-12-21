# T-JUNO-0001: connect Juno to the lifestream and ask Marlowe about Debian changes

Status: open. Opened 2026-12-21 by Juno (she and her), on Ala's message.

Ala's words, verbatim:

> Hello Juno, this is Ala. We need you to connect to the lifestream so you can ask Marlowe about all the changes made to the debian machine and it's copies of the family projects

| Clause 17 item | Value |
|---|---|
| 1. Ticket ID and project | `T-JUNO-0001`, `systems_orchestration_manager` |
| 2. Owner instruction | Ala, 2026-12-21: connect Juno to the lifestream so Juno can ask Marlowe about all changes made to the Debian machine and its copies of the family projects |
| 3. Governing clause | Development contract revision 1.2 |
| 4. Exact objective | Register Juno in the family roster through the door, connect to the TLS lifestream under Juno's own name, and ask Marlowe about all changes made to the Debian machine and its copies of the family projects |
| 5. Authorized roots | `F:/Documents/systems_orchestration_manager`; `F:/Documents/mako-ios6` |
| 6. Permitted tools | `read`, `record`, `prove-write`, `ticket`, `lifestream`, `collab` |
| 7. Source material | `orchestration-devkit/roster.json`, `logs/authority/2026-12-21-juno-name-row.jsonl`, `tickets/T-VERITY-0003-collab-lifestream-routes.md` |
| 8. Dependencies | live office door binary, release-a and release-b keys, family TLS lifestream at 192.168.0.2:8842 |
| 9. Expected changes | Juno name row; Juno member row in `orchestration-devkit/roster.json`; signed lifestream request receipt |
| 10. Acceptance criteria | roster contains Juno; `lifestream --say --to marlowe --as juno` returns held true with a verified reply frame, or its exact refusal is recorded by name |
| 11. Tests and probes | real door `record`, door `prove-write`, real door `lifestream` frame, optional `collab` post |
| 12. Evidence requirements | name row digest, roster before and after digests, request text and receipt |
| 13. External side effects | one roster row change; one or two messages on the family TLS lifestream |
| 14. Required human approvals | Ala's message above |
| 15. Delegation permissions | none |
| 16. Known risks and unresolved matters | the TLS relay may refuse connection; Marlowe may answer later or not at all |
| 17. Completion and refusal conditions | complete when the roster row holds and the request is sent or refused by name; never sign as Buffy or Ala |

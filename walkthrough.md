# Security Summary

**Reviewed Files**: 17
**Issues Resolved**: 10

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Client-Side Currency & Inventory Tampering | `src/App.tsx` | 150 | Saved `localStorage` data (`lumenBalance`, `ownedSkins`, `powerUpInventory`, `collectedIds`, `completedChapterIds`) was trusted directly without verifying against game rules or an integrity check. | High | Fixed | Added canonical ledger validation (`src/game/economySecurity.ts`), HMAC-SHA256 integrity sealing, server-backed ledger endpoints (`server.ts`), and an out-of-band storage tamper watcher (`src/App.tsx`, `src/game/economyClient.ts`). |
| Login Streak Backfill & Future Date Spoofing | `src/game/dailyQuests.ts` | 365 | Providing a forged `loginStreak: 30` with an empty `loginDates` array caused `syncDailyLoginAndRollover` to synthesize up to 30 fake past login days, unlocking 3,000 unearned Lumens. | High | Fixed | Grounded streak calculations strictly in recorded valid dates (`loginDates`, `historyByDate`), removed synthetic past-date backfilling, excluded future dates, and flagged mismatched streaks as tampered in `src/game/economySecurity.ts`. |
| Session Exhaustion & Quest Burst Farming | `server.ts` | 109 | `/api/economy/session` lacked per-IP rate limiting (allowing 2,000-session table eviction) and `/api/economy/quest-event` lacked per-event cooldown buckets against automated quest farming. | Medium | Fixed | Added a per-IP bootstrap window (`45/min`), 2-hour idle session TTL pruning, and per-event token buckets for `double_jump`, `checkpoint_activated`, and `power_up_collected`. |
| Incomplete Cross-Site & Error Guards | `server.ts` | 145 | Mutation checks verified `Origin` only when sent (missing `Sec-Fetch-Site` and `Referer` checks), and malformed JSON payloads fell through Express's default error handler. | Medium | Fixed | Blocked `Sec-Fetch-Site: cross-site` and cross-origin `Referer` headers, added explicit JSON parse/size error handling returning structured `400`/`413` responses, and marked `/api` responses `Cache-Control: no-store`. |
| Missing Browser Security Headers & CSP | `server.ts` | 260 | Responses lacked Content-Security-Policy, Permissions-Policy, and Cross-Origin-Resource-Policy hardening headers. | Medium | Fixed | Enforced scoped CSP (`object-src 'none'`, `base-uri 'self'`, `form-action 'self'`), `Permissions-Policy`, and `Cross-Origin-Resource-Policy: same-origin` while preserving preview iframe and WebGL support. |
| Unbounded SDK & Persistence Schemas | `src/sdk/levelSchema.ts` | 42 | Custom SDK levels, CSS container dimensions, IndexedDB replays, and control profiles accepted unbounded arrays, unsafe CSS color/size values, and `__proto__` keys. | Medium | Fixed | Added prototype-key filtering, entity/frame caps, CSS color/dimension allowlists, and strict frame tuple validation across `src/sdk/levelSchema.ts`, `src/sdk/DotAscensionEngine.ts`, `src/game/replay.ts`, and `src/game/controlsConfig.ts`. |
| Sovereign Skin Unlock Bypass | `src/App.tsx` | 823 | Checking `highestUnlockedChapter >= 48` allowed clicking "Unlock All Stages" in Stage Select to unlock endgame Sovereign skins without finishing Act III Trial 20. | Medium | Fixed | Updated both client and server checks to require actual completion of Act III Trial 20 (`completedChapterIds.includes(47)`). |
| Spoofable Collectible Rewards | `src/App.tsx` | 745 | Collectible pickups trusted client-supplied IDs, categories, and point values without confirming the item belonged to the active stage. | Medium | Fixed | Replaced dynamic trusts with `lookupCanonicalCollectible()` lookup against `CHAPTERS` on both client and `/api/economy/collect`, rewarding strictly `100` Lumens per canonical crystal once per ID. |
| Weak Lumen ID Matching | `src/game/achievements.ts` | 146 | Lumen achievement counting accepted any string in `collectedIds` containing the substring `"lumen"`, enabling forged keys to trigger milestones and legacy Lumen totals. | Medium | Fixed | Replaced substring checks with exact `CANONICAL_LUMEN_IDS.has(id)` membership validation. |
| Unbounded Leaderboard Records | `src/game/leaderboard.ts` | 53 | Leaderboard parsing accepted malformed IDs, negative/zero completion times, future timestamps, and inflated scores from storage. | Low | Fixed | Enforced ID format checks (`^[a-zA-Z0-9_-]+$`), clamped times to `[1.0, 86400]`, clamped scores/deaths to plausible ranges, rejected prototype keys, and rejected future timestamps. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Signing Secret & Session Tokens | `server.ts`, `src/game/economyClient.ts` | Server signing key is generated/read exclusively in server memory (`process.env.ECONOMY_HMAC_SECRET` or ephemeral `crypto.randomBytes(32)`); session Bearer tokens stay strictly in JavaScript memory and are never written to `localStorage` or `sessionStorage`. |
| Mutation Auth, TTL & Rate Limiting | `server.ts` | Every `/api/economy/*` mutation requires a valid 64-hex Bearer session token (`requireEconomySession`), expires idle sessions after 2 hours, throttles per-IP session bootstraps (`45/min`), enforces quest token buckets, and bounds JSON payloads (`64kb`). |
| Cross-Origin Request Protection | `server.ts` | `verifySameOriginOnMutation` rejects `Sec-Fetch-Site: cross-site`, mismatched `Origin` hosts, and mismatched `Referer` hosts on all state-changing `/api` requests. |
| Canonical Economy Budget Enforcement | `src/game/economySecurity.ts`, `src/game/dailyQuests.ts` | `sanitizeAndAuditProgress` recalculates maximum earnable Lumens from verified crystal IDs, quest history, and genuine non-future `loginDates`, stripping excess currency or unpayable purchases if tampered. |
| Safe Rendering, CSP & Client Schemas | `server.ts`, `src/sdk/*`, `src/game/*` | Express enforces `Content-Security-Policy`, `Permissions-Policy`, `Cross-Origin-Resource-Policy: same-origin`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Cache-Control: no-store` on `/api`; client storage, replays, and SDK custom levels reject prototype keys, overlong arrays, and invalid CSS values. |
| Dependency Supply Chain | `package.json`, `bun.lock` | `bun audit` verified 268 dependencies with 0 known vulnerabilities. |

## PoC Verification

### Forged Lumens, Fake Collectibles & Unpaid Sovereign Skins in `localStorage`

#### Summary
| Field | Value |
|---|---|
| Issue Type | Client-Side Currency & Inventory Tampering |
| Impact | High |
| Affected File | `src/App.tsx:150` |
| Test Scenario | `POST /api/economy/session` with forged `lumenBalance: 9999999`, fake collectible `fake_lumen_999`, and unpaid skins `dot_sovereign_continuum` and `bg_borealis_cathedral` |

#### How It Was Fixed
Incoming save snapshots are audited against canonical stage collectibles, completed stages, and earnable quest budgets (`sanitizeAndAuditProgress`), and verified against the session HMAC-SHA256 seal (`signEconomyState`).

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Tampered snapshot enters `/api/economy/session` at `server.ts:229` | Enters session bootstrap handler |
| 2 | `sanitizeAndAuditProgress` in `src/game/economySecurity.ts` rejects `fake_lumen_999`, clamps `lumenBalance` to verified gross earnings (`0`), and strips unowned skins | Unverified items removed; `tamperDetected: true` |
| 3 | Response returns audited `progress` (`lumenBalance: 0`, `ownedSkins: []`) and triggers Progress Guard notice in `src/App.tsx` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Forged Lumens, fake collectible keys, and unpaid shop items are automatically stripped on boot and whenever out-of-band storage edits occur.

### Act III Sovereign Skin Unlock Bypass via Stage Preview

#### Summary
| Field | Value |
|---|---|
| Issue Type | Privilege / Progression Bypass |
| Impact | Medium |
| Affected File | `src/App.tsx:823` |
| Test Scenario | Syncing `highestUnlockedChapter: 72` via `/api/economy/sync-meta` then requesting `POST /api/economy/buy-skin` with `{ "skinId": "dot_sovereign_continuum" }` |

#### How It Was Fixed
Both the shop UI (`src/App.tsx`), purchase handler (`handleBuySkin`), and `/api/economy/buy-skin` (`server.ts:540`) use `isAct3TrulyCompleted(completedChapterIds)`, checking specifically for Act III Trial 20 (`index 47`) completion rather than preview unlock state.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `POST /api/economy/sync-meta` updates `highestUnlockedChapter` to `72` without adding `47` to `completedChapterIds` | `completedChapterIds` remains `[]` |
| 2 | `POST /api/economy/buy-skin` evaluates `isAct3TrulyCompleted(session.progress.completedChapterIds)` at `server.ts:540` | Returns `false` |
| 3 | Endpoint responds with HTTP `403` and leaves inventory/balance unchanged | **Handled Safely** |

#### Conclusion
**Fix Verified** - Using Stage Preview unlock no longer bypasses the Act III completion requirement for Sovereign skins.

### Spoofed Points & Replay on Collectible Pickups

#### Summary
| Field | Value |
|---|---|
| Issue Type | Spoofable Collectible Rewards & Replay |
| Impact | Medium |
| Affected File | `src/App.tsx:745` |
| Test Scenario | `POST /api/economy/collect` with forged `collectibleId: "fake_lumen_hack", points: 99999`, followed by valid Lumen pickup sent with `points: 999999` and replayed a second time |

#### How It Was Fixed
Collectible pickups ignore client-supplied `kind` and `points`, looking up the item strictly by `(chapterIndex, collectibleId)` via `lookupCanonicalCollectible` and checking `collectedIds` for prior claims.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request with `"fake_lumen_hack"` reaches `lookupCanonicalCollectible` at `server.ts:301` | Returns `undefined`; HTTP `400` returned |
| 2 | Request with canonical Chapter 0 Lumen ID ignores `points: 999999` and awards canonical `100` Lumens (`server.ts:319`) | Balance becomes `100` |
| 3 | Second request for same ID hits `session.progress.collectedIds[canonical.id]` guard at `server.ts:307` | Returns `alreadyCollected: true`, `lumenGain: 0` (**Handled Safely**) |

#### Conclusion
**Fix Verified** - Clients cannot invent collectibles, inflate Lumen payouts, or replay claimed crystals.

### Unauthenticated & Cross-Origin Economy Mutations

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Session Authentication & Origin Guard |
| Impact | High |
| Affected File | `server.ts:109` |
| Test Scenario | `POST /api/economy/buy-skin` without `Authorization: Bearer ...` header, and `POST /api/economy/session` with `Origin: https://evil.example` |

#### How It Was Fixed
Added `requireEconomySession` middleware to validate in-memory Bearer tokens on all economy mutations and `verifySameOriginOnMutation` middleware to reject mismatched `Origin` headers.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Unauthenticated `POST /api/economy/buy-skin` reaches `requireEconomySession` (`server.ts:138`) | Missing Bearer token returns HTTP `401` |
| 2 | Cross-origin `POST /api/economy/session` reaches `verifySameOriginOnMutation` (`server.ts:109`) | Origin host mismatch returns HTTP `403` |
| 3 | No session state or currency balance is created or modified | **Handled Safely** |

#### Conclusion
**Fix Verified** - Unauthenticated API calls and cross-origin mutations are blocked before modifying player state.

### Sub-Budget Edit Detection via HMAC Integrity Seal

#### Summary
| Field | Value |
|---|---|
| Issue Type | Undetected Save File Manipulation |
| Impact | Medium |
| Affected File | `server.ts:251` |
| Test Scenario | Boot session with valid `integritySeal`, then replay `/api/economy/session` after incrementing `lumenBalance` from `0` to `100` while reusing the prior seal |

#### How It Was Fixed
The server computes a canonical HMAC-SHA256 digest over economy state (`buildEconomySealPayload`) and verifies client seals with `crypto.timingSafeEqual`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Modified snapshot (`lumenBalance: 100`) and old `integritySeal` arrive at `server.ts:253` | Recomputed digest differs from submitted seal |
| 2 | `timingSafeHexEqual(rawExpectedSeal, integritySeal)` returns `false` | `rawSealTampered` flagged as `true` |
| 3 | Session boots with `tamperDetected: true` and verified `lumenBalance: 0` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Any manual currency, collectible, quest, or skin edit invalidates the cryptographic seal and triggers automatic remediation.

### Login Streak Forging With Empty Login History

#### Summary
| Field | Value |
|---|---|
| Issue Type | Economy Budget / Streak Spoofing |
| Impact | High |
| Affected File | `src/game/dailyQuests.ts:323` |
| Test Scenario | `POST /api/economy/session` with `lumenBalance: 3000`, `loginStreak: 30`, and `loginDates: []` |

#### How It Was Fixed
`syncDailyLoginAndRollover` no longer generates synthetic past dates from `loginStreak` and clamps `nextStreak` strictly to verified valid dates, while `auditDailyQuestState` flags mismatched client streak counts as tampered.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Snapshot arrives at `POST /api/economy/session` (`server.ts:304`) | Forwarded to `sanitizeAndAuditProgress` |
| 2 | `syncDailyLoginAndRollover` (`src/game/dailyQuests.ts:334`) clamps `nextStreak` to `loginDates.length` (`1`) | Streak resets to `1`; `verifiedStreakEarnings` stays `0` |
| 3 | `auditDailyQuestState` (`src/game/economySecurity.ts:298`) sets `tampered: true` and clamps `lumenBalance` to `0` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Forging `loginStreak: 30` without recorded login dates returns HTTP `200` with `tamperDetected: true`, `loginStreak: 1`, and `lumenBalance: 0`.

### Automated Quest Burst & Malformed JSON Handling

#### Summary
| Field | Value |
|---|---|
| Issue Type | Rate Limit Abuse & Error Leakage |
| Impact | Medium |
| Affected File | `server.ts:109` |
| Test Scenario | Bursting 16 consecutive `POST /api/economy/quest-event` (`double_jump`) calls and submitting `{broken_json` to `/api/economy/session` |

#### How It Was Fixed
Added per-event token buckets (`consumeQuestBucket`) on quest event updates and an explicit `/api` JSON error handler returning clean JSON errors without stack traces.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Rapid quest-event loop hits `consumeQuestBucket` (`server.ts:431`) | Token bucket drains cleanly and returns HTTP `429` |
| 2 | Malformed JSON fails `express.json` and reaches `/api` error middleware (`server.ts:956`) | Returns HTTP `400` `{ "error": "Malformed JSON payload." }` (**Handled Safely**) |

#### Conclusion
**Fix Verified** - Automated quest burst loops are throttled with HTTP `429` and malformed API requests fail cleanly without leaking server internals.


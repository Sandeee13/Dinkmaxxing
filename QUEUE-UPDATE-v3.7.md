# Dinkmaxxing Queue v3.7 — Live WebSocket synchronization

Complete cumulative package: queue v3.7 + Arcade v6.2. Merge into the existing repository; redeploy both Render services between sessions. No new service or environment variables are required. Preserve any custom backend configuration.

## Changes
- Dedicated `/queue-live` WebSocket on the existing Arcade backend; `/play` remains separate.
- The server broadcasts a role-specific snapshot on subscription and after every committed command, including preliminary winner selections, undo and lineup promotion. No full snapshots are sent during idle periods. A small heartbeat is sent every 15 seconds.
- Host mutations continue to use the authenticated HTTP command endpoint with revision checks and idempotent request IDs. The WebSocket is read-only; host credentials are transmitted in the encrypted subscription message, never in spectator URLs.
- Automatic reconnect with bounded exponential backoff; HTTP reads approximately every five seconds while WebSocket is unavailable. A healthy stream does not poll. Reconnection receives a full current snapshot rather than replaying stale events.
- Compact status dot and label. Last known queue remains visible offline, including the last confirmed green selection. Host controls are disabled until the server is reachable. A best-effort sessionStorage cache retains the snapshot on refresh in the same tab. No host secret is stored in this snapshot.
- Existing matching, partner diversity, look-ahead planning, locked next-up lineups, unlimited undo and QR sharing remain intact.

## Validation
Local real WebSocket integration: three subscribers received selection push (7 ms in one local test, not a production latency estimate), room isolation, stale/duplicate requests, unauthorized writes, rejoin snapshot, exact locked promotion, undo, forbidden origin, unknown session, and no idle snapshots. Existing shared API and selection tests passed, as did Arcade four-player and mixed-player network integration. Mobile-sized Chromium harness bridged HTTP and WebSocket transport to a real local Node server because direct browser navigation was blocked; verified live highlight, no routine HTTP polling, offline display, host write blocking, reconnect catch-up, undo and HTTP fallback recovery. Tests used the environment's bundled `ws` implementation via a test-only shim; production dependency remains ws 8.18.3. Browser-native WebSocket behavior on iPhone, live Render and physical phone-to-phone latency are not tested.

## Limitations
Existing server storage policy is unchanged. Render restarts can still erase live sessions without a configured persistent `QUEUE_DATA_DIR`. Free-tier cold starts may delay initial connection; real latency depends on network and server load. HTTP fallback is slower than push. Offline snapshots are read-only and can be out of date.

# Roblox Team Hub

## Current State
- Chat uses `localMessages` from localStorage seeded with fake bot messages from `sampleData.ts`
- MemberList shows hardcoded `SAMPLE_MEMBERS` fake bot users alongside the real user
- ChatView combines local (fake) messages with backend messages, causing duplicate/bot content
- ToolsHub buttons use `<a href>` wrapping `<Button>` -- functionally works but can be improved
- Backend chat (`sendMessage`, `getChannelMessages`) is wired up and polling every 3 seconds
- App.tsx initializes `localMessages` from localStorage with `getWelcomeMessages()` fallback

## Requested Changes (Diff)

### Add
- Clean empty-state for channels with no real messages
- Chat now reads exclusively from backend (no local fake messages)

### Modify
- Remove all fake bot seed messages: `getWelcomeMessages()` should return empty array, localStorage seeding removed
- `ChatView`: remove `localMessages` prop usage entirely; show only backend messages
- `App.tsx`: remove `localMessages` state, stop seeding localStorage with bot messages, clear any stale localStorage messages
- `MemberList`: remove `SAMPLE_MEMBERS`; only show the current real user (online), with a note that others will appear as they join
- ToolsHub open buttons: ensure `window.open(url, '_blank')` is used for reliability on all platforms

### Remove
- Fake member list (SAMPLE_MEMBERS no longer rendered in MemberList)
- localStorage message seeding logic in App.tsx

## Implementation Plan
1. Update `sampleData.ts`: make `getWelcomeMessages()` return `[]`
2. Update `App.tsx`: remove `localMessages` useState, remove localStorage message seeding, clear stale localStorage key on mount
3. Update `ChatView.tsx`: remove `localMessages` prop, only show `backendMessages`
4. Update `MemberList.tsx`: remove SAMPLE_MEMBERS, show only current user + "Others will appear as they join" placeholder
5. Update `ToolsHub.tsx`: use `onClick={() => window.open(url, '_blank')}` on buttons instead of wrapping `<a>` tags
6. Update types if needed to remove `localMessages` from ChatViewProps

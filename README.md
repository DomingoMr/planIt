# PlanIt

Browser-based availability planning built with Vue 3. Create a meeting window, mark available slots, share the accumulated selections through a URL and export a selected time to a calendar.

This repository contains the frontend prototype. It does not include a booking server or a central database for participants.

## What the application implements

| Capability | Implementation |
| --- | --- |
| Meeting setup | Project name, start date and a time window in the landing page |
| Availability grid | 15-, 30- and 60-minute slots, including ranges across midnight |
| Group availability | Participant selections encoded in the shared URL and an overlap count in the grid |
| Calendar export | Downloadable ICS and a Google Calendar event link |
| Calendar import | Basic ICS parsing and an optional read-only Google Calendar integration |
| Local preferences | Small browser-local preferences, including the participant name |

Sharing passes a snapshot of selections in the link. It is not live synchronization between browsers. Names and availability included in the URL are readable by anyone who receives it.

## Stack

Vue 3, Vue Router and Vite. The Google Calendar integration uses Google Identity Services and the Google API browser client.

## Local development

Use Node.js matching the repository's `engines` declaration: `^20.19.0 || >=22.12.0`.

```sh
npm ci
npm run dev
```

Open the local address reported by Vite. The main routes are `/` and `/calendar`.

```sh
npm run build
npm run preview
```

These are the scripts declared in [package.json](package.json). This repository does not currently include an automated test suite or a CI workflow.

### Optional Google Calendar import

Set `VITE_GOOGLE_CLIENT_ID` in a local Vite environment file for a Google OAuth client configured for the origin where the app runs. The requested scope is `calendar.readonly`; no client secret belongs in the browser bundle. The availability grid, URL sharing and file-based calendar actions are separate from this optional integration.

## Code map

- [Landing.vue](src/views/Landing.vue): event setup and navigation.
- [WeekCalendar.vue](src/components/WeekCalendar.vue): availability state, URL serialization, overlap counts, calendar import/export and Google integration.
- [InlineDatePicker.vue](src/components/InlineDatePicker.vue) and [TimeCombo.vue](src/components/TimeCombo.vue): input components.
- [Router](src/router/index.js): application routes.

## Current limits

The ICS parser handles a basic subset; advanced recurrence rules are not implemented and `TZID` is ignored for naive local dates. The Google Calendar export link uses a fixed Europe/Madrid reference. The application does not provide authenticated sharing, server-side persistence or booking confirmation. Most of the calendar logic currently lives in one component.

## Rights and reuse

Original project materials are available for technical evaluation under the
[portfolio evaluation terms](LICENSE): downloading, inspecting, building,
running and adapting them locally for that purpose. Other rights are reserved;
this is not a general open-source licence. Existing file-specific licences,
third-party terms and rights under applicable law or GitHub's terms remain
unaffected. See [Third-party notices](THIRD_PARTY_NOTICES.md) for component
boundaries, and contact the maintainer about additional reuse permissions.

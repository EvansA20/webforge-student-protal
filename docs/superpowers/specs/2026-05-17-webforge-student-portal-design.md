# WebForge Student Portal Design

## Goal
Build a complete static student portal for WebForge that works from `webforgestudentprotal/index.html` without a backend or package install.

## Scope
The portal is a polished single-page dashboard with login, sidebar navigation, overview, announcements, courses, assignments, schedule, resources, grades, and profile/settings.

## Behavior
The page uses client-side JavaScript for login, navigation, filtering, creating announcements, toggling assignments, profile editing, and localStorage persistence. Demo data is seeded on first load so the page feels usable immediately.

## Visual Direction
Use a quiet student-dashboard interface: dark sidebar, white work surfaces, compact cards, clear status colors, and responsive mobile navigation. Avoid a marketing landing page; the first screen is the working portal.

## Files
- `webforgestudentprotal/index.html`: complete HTML, CSS, and JavaScript.
- `tests/test_portal_static.py`: Python static checks for required sections and scripts.

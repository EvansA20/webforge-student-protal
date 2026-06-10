# WebForge Student Portal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a complete single-file WebForge student portal.

**Architecture:** The portal is a static HTML document with embedded CSS and JavaScript. Client-side state is stored in localStorage so student actions persist between browser reloads.

**Tech Stack:** HTML5, CSS3, vanilla JavaScript, Python unittest for static verification.

---

### Task 1: Static Verification

**Files:**
- Create: `tests/test_portal_static.py`

- [ ] Write a Python unittest that reads `webforgestudentprotal/index.html`.
- [ ] Assert the file contains required app landmarks: login, dashboard, announcements, courses, assignments, resources, grades, profile, localStorage, and navigation data attributes.
- [ ] Run `python3 -m unittest tests/test_portal_static.py` and confirm it fails while the HTML is empty.

### Task 2: Portal Implementation

**Files:**
- Modify: `webforgestudentprotal/index.html`

- [ ] Add semantic HTML for the login screen and authenticated app shell.
- [ ] Add responsive CSS for sidebar, cards, tables, forms, mobile navigation, and status indicators.
- [ ] Add JavaScript seed data, localStorage persistence, login/logout, view switching, filters, forms, assignment toggles, profile updates, and notification badges.
- [ ] Run the Python unittest and confirm it passes.

### Task 3: Manual Open Check

**Files:**
- Read: `webforgestudentprotal/index.html`

- [ ] Open the local file path in a browser if available, or provide the absolute file path for the user.
- [ ] Verify the page has no obvious missing sections by checking static HTML and script selectors.

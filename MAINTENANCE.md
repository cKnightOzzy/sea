# 爱是一片懦弱的海

Static site. GitHub Pages: main / root. No build dependencies.

- style.css: colors, typography, spacing.
- timeline-config.json: start/end, axis (0–570), period, heightScale, lineWidth, labelSize, repeating x/y coordinates. Individual date overrides use ISO dates, e.g. "overrides": {"2024-01-25":{"y":180,"dx":0}}. Lower y = higher on screen. dx shifts the date horizontally; keep chronological order. 
- timeline.js: interaction, drag, date preview.
- archive.js: day and category views.
- data/people.json: contact id -> [name, category, language, Chinese role]. Optional fifth element: chronological role changes [{ "from":"2030.01.01","role":"妻子"}] (example only, not canon).
- data/manifest.json: list of monthly JSON files; add new file paths here.
- data/YYYY/MM.json: records, date in YYYY.MM.DD format, 24-hour time. Chat records use type Messages, p (contact id), t (first message time), chat rows [time, speaker, text, language]. speaker 1=Jotaro, 0=other. Other records use type Mail/Searches/Notes/Calendar, title, role, body, lang.

All existing records and future dates are provisional sample content. One record appears in both the day view and relevant archive. No private data or tokens should be placed in this public repository. No editing UI is included yet; change JSON in GitHub or through a connected assistant.

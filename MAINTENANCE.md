# 海のように

Static site. GitHub Pages: main / root. No build dependencies.

- style.css: colors, typography, spacing.
- timeline-config.json: start/end, axis (0–570), period, heightScale, lineWidth, labelSize, repeating x/y coordinates. Individual date overrides use ISO dates, e.g. "overrides": {"2024-01-25":{"y":180,"dx":0}}. Lower y = higher on screen. dx shifts the date horizontally; keep chronological order. 
- timeline.js: interaction, drag, date preview.
- archive.js: day and category views.
- data/people.json: contact id -> [name, category, language, Chinese role]. Optional fifth element: chronological role changes [{ "from":"2030.01.01","role":"妻子"}] (example only, not canon).
- data/manifest.json: list of monthly JSON files; add new file paths here.
- data/YYYY/MM.json: records, date in YYYY.MM.DD format, 24-hour time. Chat records use type Messages, p (contact id), t (first message time), chat rows [time, speaker, text, language]. speaker 1=Jotaro, 0=other. Other records use type Mail/Searches/Notes/Calendar, title, role, body, lang.

Unspecified story details are provisional; the following timeline is canon for date continuity:

- 2024-01-25: Nana and Jotaro begin dating.
- 2032-05-13: Jotaro defends his PhD.
- 2034: the couple buys a home and settles in the Boston area (closing July 26, move July 29); Jotaro begins his tenure-track Assistant Professor appointment in August, and Nana starts her hotel pastry position that August.
- 2035-01-25: proposal (eleventh anniversary).
- 2036-01-25: wedding (twelfth anniversary); honeymoon follows.
- 2039: Nana dies in an accident after three years of marriage. Exact date and circumstances remain undecided. The latest existing direct conversation with Nana is October 18; do not add living interactions after 2039, and do not write the accident or its date until approved. The published record archive currently ends in 2039; leave later years empty until new material is approved.

 One record appears in both the day view and relevant archive. No private data or tokens should be placed in this public repository. No editing UI is included yet; change JSON in GitHub or through a connected assistant.

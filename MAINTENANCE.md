# 海のように

Static site. GitHub Pages: main / root. No build dependencies.

- style.css: colors, typography, spacing.
- timeline-config.json: start/end, axis (0–570), period, heightScale, lineWidth, labelSize, repeating x/y coordinates. Individual date overrides use ISO dates, e.g. "overrides": {"2024-01-25":{"y":180,"dx":0}}. Lower y = higher on screen. dx shifts the date horizontally; keep chronological order. 
- timeline.js: interaction, drag, date preview.
- archive.js: day and category views.
- data/people.json: contact id -> [name, category, language, Chinese role]. Optional fifth element: chronological role changes [{ "from":"2030.01.01","role":"妻子"}] (example only, not canon).
- data/manifest.json: list of data JSON files, including monthly and cross-year topic files; add new file paths here.
- data/YYYY/MM.json: records, date in YYYY.MM.DD format, 24-hour time. Chat records use type Messages, p (contact id), t (first message time), chat rows [time, speaker, text, language]. speaker 1=Jotaro, 0=other. Other records use type Mail/Searches/Notes/Calendar, title, role, body, lang. Phone calls are recorded as Messages with the relevant contact, using 【未接来电】 or 【通话时长 …】 as a message; there is no separate Calls category.

Unspecified story details are provisional; the following timeline is canon for date continuity:

- 2024-01-25: Jotaro's birthday and the day Nana and Jotaro begin dating; the dates coincide. Nana's birthday is February 28.
- 2024-05-17: Jotaro's high-school graduation ceremony. 2024-06-01: Nana's high-school graduation ceremony at a different school.
- Academic continuity: Saeki Shuichi entered Jotaro's life through Joseph/SPW Foundation resources; SPW provides access and equipment, not academic credit. Institution names are intentionally unspecified. Geography stays in the Boston/New England area for undergraduate, doctoral, postdoctoral and faculty stages, in different groups, so Nana's work continuity is preserved. Professor Morgan's undergraduate lab covers both photo-ID catalogue work and acoustic annotation. Summer 2025 is the Sarasota dolphin field placement; the Ethan/Morgan tidal-survey data conflict belongs to summer 2026. Jotaro's high-school/freshman cephalopod interest remains a private fascination, but after Sarasota and at the start of sophomore year he chooses cetaceans—long-term individual histories, social association and acoustics—as his research centre. Thomas Bennett is his doctoral adviser, later a collaborator, not his faculty employer.
- Speech arc: in high school and early university Jotaro speaks casually and roughly in Japanese with intimates, including Nana when teasing or embarrassed; from his junior year his Japanese becomes increasingly standard and complete, and as an adult it is standard by default, with only occasional unruly phrasing around Nana, Kakyoin, or his mother.
- 2027-02 to 2028-01: Nana lives alone in Tokyo for a one-year yōgashi course. She does not live with Jotaro's family, though they occasionally have meals together. She returns to Boston in January 2028.
- Nana completes her credits early and graduates with Jotaro in May 2028. Her Tokyo chef introduces her to a former student who is now executive pastry chef at a Boston hotel; after a June stage she is hired as a pastry cook, with work authorization handled by the hotel's counsel. She works while Jotaro is in doctoral study, becomes pastry chef de partie in January 2032, and pastry sous chef in August 2034. They do not live apart for her career; their schedules are simply offset.
- Nana is lively and talkative, teasing Jotaro and sending bursts of messages when they are apart. As an adult her messages are roughly half Chinese and half Japanese, switching naturally by scene. Jotaro's Chinese develops much later and remains short, practical phrases in the 2030s.
- The archive is strictly Jotaro's electronic record. Mail addressed to Nana does not appear; changes in her life surface only through messages she sends him when they are apart, or his own notes, calendar entries and searches. Do not invent phone chats for conversations they could have face to face; deep talks leave only arrangements or traces.
- Jotaro and Nana decide not to have children: neither particularly wants children, they want more time with each other, and both are too busy to care for a child well. Nana's birth family appears only rarely, mainly occasional video calls with her mother.
- 2032-05-13: Jotaro defends his PhD.
- 2034: the couple buys a home and settles in the Boston area (closing July 26, move July 29); Jotaro begins his tenure-track Assistant Professor appointment in August, and Nana is promoted to pastry sous chef that August.
- 2035-01-25: proposal (eleventh anniversary).
- 2036-01-25: wedding (twelfth anniversary); honeymoon follows.
- 2039-02-24: Nana dies that evening after a traffic accident, three years into their marriage and four days before her 33rd birthday. Jotaro misses the first hospital call while teaching, then cancels his work schedule and stops responding. Nana's mother privately contacts Holly, who then informs family and friends. Nana's mother is not a direct correspondent in Jotaro's phone archive. Holly assumes Jotaro already knows what happened and does not spell it out. Holly is not Nana's hospital emergency contact. The exact hospital and time of death are unspecified. The latest existing direct conversation with Nana is February 23; do not add interactions implying she is alive after February 24. The archive currently ends on 2039-02-28 inclusive. Leave all dates from 2039-03-01 onward empty until new material is approved.

 One record appears in both the day view and relevant archive. No private data or tokens should be placed in this public repository. An admin editor exists at admin/, but its token must never be written into this public repository; prefer changing JSON through a connected assistant.

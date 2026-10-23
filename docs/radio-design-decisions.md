# Radio Redesign: Design Decisions

This document records the design decisions for the portfolio redesign. They were made in one working
session between the owner, Claude and Codex in October 2026. The interactive studies used to reach them
live in a private Claude Design canvas ("Portfolio concepts"); this file is the durable record.

## Why the site changes

The owner's feedback on the previous site:

- The design looked ordinary and already dated.
- It had a lot of text that visitors do not read. The site should show what the owner can do by being
  interesting itself, and by linking to real work and images, not by describing it.
- The work projects all looked the same. Only three of them matter.
- The owner's own projects were missing.

Goals that follow from this:

- A visitor should want to click things. The site is a small object to play with, not a document.
- Show the work through links, screenshots and small working mock-ups, with very little copy.
- The site stands on its own. Upwork, LinkedIn and the CV are linked, but the design is not built around
  any job platform.
- Mobile first: most visitors open the site on a phone.

## Content

- Work projects: **Hotelplan**, **Migros-Ferien** and **Travelhouse** only. Bta first, Hotelplan Group
  and Vtours are dropped. The owner worked on these three platforms from their launch and touched every
  feature in them (search, filters, maps, booking).
- Personal projects: **prompt-helper** (https://prompts.buhogeji.me), **sybarite-feed**
  (https://sibarit.org), **ai-config** (GitHub) and **this site**.
- The sybarite-feed cover photo shows a third party, so the site uses a typographic cover instead.
- Links: GitHub, LinkedIn, Upwork and the CV PDF stay available everywhere.
- No email address is shown or linked on the page. Contact goes through the existing EmailJS form. (The
  EmailJS recipient is still part of the client bundle; see the plan's open questions.)
- "Since 2020" describes the owner's frontend career. Do not claim that all three travel platforms started
  in 2020; that was never confirmed. "From launch" on travel tickets is confirmed.

## Directions explored

Five desktop studies were built and compared:

| Study                      | Idea                                                             | Outcome                                          |
| -------------------------- | ---------------------------------------------------------------- | ------------------------------------------------ |
| A — Departures             | An airport split-flap board; each project prints a boarding pass | Liked for the travel fit and the boarding passes |
| B — Break my UI            | A booking widget the visitor can stress-test                     | Liked, not chosen                                |
| C — The Improbable Machine | A Rube Goldberg track that ends at the projects                  | Liked, not chosen                                |
| D — Prompt the portfolio   | "Show me [topic] that feel [mood]" sentence builder              | Liked, not chosen                                |
| E — Lo-fi radio            | A tabletop radio; projects are stations                          | **Chosen**, combined with A                      |

The direction is **E + A: one retro radio with two bands**. References the owner gave: the "sound on"
button of nesilnoble.com, the OS feel of tommybiglow.com and the museum feel of junkbranding.com.

## The concept: one radio, two bands

- **FM · PET PROJECTS** holds the owner's own tools: prompt-helper 91.4, sybarite-feed 96.8, ai-config 101.5,
  this site 106.2.
- **AIR · CLIENT WORK** holds the work projects on air-band channels (118–137 MHz, the real aviation voice
  band): Hotelplan 119.10, Migros-Ferien 124.70, Travelhouse 131.30.
- One coherent object, not a set of features. The airport board lives inside the radio as the AIR
  register and a printed ticket; it does not become a second page.
- The site has three sections, named the same everywhere (band legends, printouts, GUIDE, the TV):
  **ABOUT ME**, **CLIENT WORK** and **PET PROJECTS**. The first labels, "FM · PERSONAL" and
  "AIR · TRAVEL", were fun but did not tell a visitor which band holds client work and which holds the
  owner's own projects. Now each band key says only FM or AIR, and a printed legend next to it (as on
  real radios) says PET PROJECTS or CLIENT WORK; the legend is part of the key's name. Codex suggested
  "OWN PROJECTS"; "PET PROJECTS" is the owner's own wording.
- **ABOUT**, **CONTACT** and **GUIDE** are stable controls, not stations on the dial, so tuning never
  hides them. There is no scrolling ticker.

## Cabinet layout

- Retro look: plum cabinet (#3a3140), cream-beige face (#C7B9A4), cream keys (#F0DFC5), amber light
  (#D89564), olive LCD (#7D896E), dark page (#292330). Fonts: DM Sans for words, IBM Plex Mono for
  every label, frequency and display.
- **Band keys on the face**, above the dial glass, with a lamp in the active key. They are the radio's
  main control. (A study put them on the top rim; the owner preferred the face.)
- **Only the navigation keys** (ABOUT, CONTACT, GUIDE) sit on the top rim of the cabinet, as small cream
  piano keys with the title only. On mobile the SOUND key joins them as the fourth rim key. The owner
  found the first version too big, so the sub-text (talk / call in / stations) and the "PROGRAM" label
  above the keys were removed. On mobile the key face is 36 px with an invisible extension to a 44 px
  touch target.
- **Full-height speaker grille.** An earlier study shortened it to fit buttons under it; the owner found
  that too busy. Nothing sits on the grille.
- Tuning: a big knob (click = next station, arrow keys tune) with previous/next arrow buttons.
- FM preset keys under the display on desktop. Not on mobile (see below).

## Displays

- **FM uses the green LCD**: station name, frequency, genre, "STEREO" and n/total. The owner preferred
  this to the split-flap display on FM.
- **The panels also use the green LCD**: ABOUT ME / CHOOSE A BAND, CONTACT / REQUEST LINE, GUIDE /
  SELECT A STATION. (An earlier "STILL TUNED · <band> <freq>" line was dropped: it contradicted the
  unlit band keys, see below.)
- **The split-flap board is for AIR only**: a large flap display on desktop, and the AIR register on the
  dial glass with one flap row per channel. Flaps settle left to right, about 45 ms per character.
- The FM dial glass shows a real scale (88–108 MHz) with a glowing needle that springs to the station.

## Output: printed paper

- **First visit: ABOUT is already on the table.** The owner wants the visitor to print the first
  station with their own click, so the radio no longer opens with a boarding pass. Without a valid
  `?station=`, the ABOUT sheet is shown at once: no feed animation, no scroll, no focus move, no
  announcement. A `?station=` link still opens that station; an old path (`/about`, …) still opens its
  panel and moves focus to it.
- **A panel and a station are never lit at the same time.** While ABOUT, CONTACT or GUIDE is on, the
  band keys, AIR register rows and FM presets are all unlit. On desktop the dial glass then shows a
  two-column **station index** (FM · PET PROJECTS | AIR · CLIENT WORK) whose names print that station,
  so the empty state is the first thing to click. On mobile the LCD fills the zone and the band keys
  with their legends sit right above it. The first knob or arrow press from a panel tunes in to the
  band's remembered station instead of skipping it (the arrows say "Tune in to <station>" then);
  pressing the band key of that band does the same.
- Each station prints its output from a **slot** in the cabinet.
  - FM puts down a **record sleeve**: a small working mock-up of the project, its name, one line, and
    links (open / source). It is not printed: the sleeve drops about 10 px with a 1.5° tilt and settles
    flat in about 0.35 s, with a soft "card on the table" tap instead of the paper rasp. The owner noted
    that the first version printed sleeves like tickets.
  - AIR prints a **CLIENT WORK · AIR boarding pass**: FROM YOU → TO <project>, screenshot, one line,
    CHANNEL / CREW / ON BOARD, stack, barcode and the live link.
- Tapping the active AIR channel prints the pass again (the owner liked printing).
- ABOUT, CONTACT and GUIDE print from the same slot. One current output only; no growing history.
- On desktop the paper comes out of a slot on the cabinet's right edge and sits beside the radio. On
  mobile it feeds **down** from a slot at the bottom of the radio and the visitor scrolls to read it.
- **Desktop fits one screen** from 1100×700 up: header, padding, dial glass, display, presets and knob
  scale with the viewport height. If one sheet is still taller than the paper column (CONTACT in a short
  window), only the paper scrolls, with a visible thin scrollbar. Below 680 px of height the page scrolls
  normally; root overflow is never hidden. The owner saw the page scroll on load in the first version.

## Sound

- Sound is off until the visitor turns it on with a clear SOUND button (a nesilnoble.com-style toggle with
  an equalizer). Everything is synthesized with Web Audio; no audio files.
- **FM bed**: a lo-fi chord loop (Am, F, G, Em; 2.4 s bars), soft kick and vinyl crackle, through a warm
  low-pass. The owner likes it; keep it.
- **AIR bed**: the same chords as a calm sine pad without a beat, slightly brighter. It must be as calm
  as FM. Airport "details" are noticeable but never thrown at the listener: one quiet two-note terminal
  chime about 3.5 s after entering AIR, and nothing recurring. The owner rejected an earlier version
  with a hiss bed and squelch as too noisy. Recurring jet swells were considered for the calmer version
  and left out on Codex's advice; the owner never heard them.
- Both beds run in sync, so a band change is a crossfade, not a restart.
- **Station click** (a short detent plus a soft noise sweep) is liked; it is used on both bands.
- **Band change** adds a low mechanical "thud" of a band selector. The earlier square-wave squelch blip
  was rejected as "not from a retro radio".
- **Paper feed**: a very quiet rasp when something prints (AIR and panels). FM sleeves get a soft low tap
  instead.
- A new effect cancels the previous one, so fast tuning never stacks sounds. Muting stops everything,
  including a pending chime.

## Mobile: the pocket radio

The owner chose the "pocket transistor" direction. A sticky mini radio and a car-radio head unit were
rejected.

- The phone screen is the front of an upright pocket radio, composed for portrait, not a scaled-down
  desktop radio.
- Top rim of the radio: ABOUT, CONTACT, GUIDE and SOUND keys, with 44 px touch targets.
- Then a modest grille strip, the FM / AIR band keys (44 px) with their legends under them, one display
  zone of fixed height, and the thumb-zone tuner: two 52 px arrows and a 96 px knob.
- **Display zone, fixed height** so a band switch does not move the paper:
  - FM: green LCD plus a slim dial strip with the needle.
  - AIR: three 44 px register rows with small decorative flaps; each row has a full accessible name.
  - A panel: the LCD fills the zone.
- **No FM preset keys** on mobile. Arrows, the knob and GUIDE are enough, and AIR rows are directly
  tappable.
- Swiping the FM dial strip left or right is an optional shortcut, never the only way to tune. It allows
  vertical scroll and pinch zoom, tracks one pointer, and cancels when a second finger joins.
- The first screen shows the name, the radio and the start of the ABOUT sheet below it.
- Station stepping never scrolls the page. Navigation keys and GUIDE picks scroll to the printed output and
  focus its heading. "Back to radio" scrolls up and returns focus to the key that opened it.
- After the visitor opts in, iOS 17+ `navigator.audioSession.type = 'playback'` is set, so sound behaves
  like a media app. A small line "No sound? Check volume / Silent mode" shows under the tuner while sound
  is on. If the
  audio context does not start, the SOUND key offers a real retry.
- When the tab is hidden, audio is suspended and the scheduler restarts from "now" on return, so it never
  plays a backlog of bars. Pending resumes are dropped after mute or unmount.

## About text

> Hi, I'm Dmitry. I've been building frontends since 2020. Most of that work is Swiss travel platforms:
> search, filters, maps and booking. I also build small tools — a prompt composer, a podcast feed, a kit
> for my coding agents. This radio is one of them. Turn the knob.

## Accessibility rules

- Every control is a real button or link with a visible label; pressed states use `aria-pressed`.
- A polite live region announces tuning ("AIR band, 119.10, Hotelplan. Boarding pass printed."). A
  reprint of the same pass still announces.
- Flap displays are decorative (`aria-hidden`); the name is in the accessible label or nearby text.
- Focus outlines are amber on dark surfaces and dark on light ones.
- Focus returns to the opener when a panel closes.
- `prefers-reduced-motion` turns off flap spins, the needle spring, the paper feed and smooth scrolling;
  content appears at once.
- No hover-only information.

## Retro TV for the long story

The owner suggested an optional place for more text, perhaps a retro TV. Decided during implementation:

- A small CRT TV opens as a modal dialog from a quiet "More on TV" link on each printed output and on
  ABOUT. It never opens by itself.
- Channels: one short story per project, an interview-style about, the career timeline and the toolbox
  (skills). The text is new and concise; it reuses facts from the old site, not its generic prose, and
  invents no per-brand roles or metrics.
- The TV's look and content are an implementation decision (Claude, under autopilot) from the owner's
  open suggestion, not an owner choice.
- CRT power-on and channel-change static; reduced motion skips them. Escape or the power button closes
  it and returns focus.
- The owner liked the TV and asked for changes after the first local check:
  - **Power off is animated**: only the picture collapses to a bright line, then a dot (about 0.45 s);
    the bezel and controls stay. Escape and POWER OFF share one path; the dialog and its focus stay
    until the animation ends (with a fallback timer), and channel changes are ignored meanwhile.
    Reduced motion closes at once.
  - **Separate TV sounds**, only when SOUND is on: power on = relay thunk, short degauss hum and the
    picture fizzing in; power off = switch click, relay drop and a short static tail; channel change =
    one rotary clunk and a burst of static. The earlier channel sound (thin high-pass hiss) was
    rejected. The radio bed is not ducked yet; listen to the new cues against it first.
  - **Channels are grouped** by the site's sections: ABOUT ME (interview, timeline, toolbox),
    CLIENT WORK (3), PET PROJECTS (4). On desktop the list has group headings; on mobile the strip
    has a label over each group and the current group is shown in the panel header, so it stays
    visible when the strip is scrolled.
  - **Pictures**: one per channel where it helps. Client work shows the homepage screenshot (to be
    replaced by feature captures later), pet projects reuse the mock-ups from their sleeves, the
    interview shows the profile photo. Timeline and toolbox stay text.
- This keeps the radio light and gives detail only to visitors who ask for it.

## Old links

Old routes keep their meaning: `/about` opens ABOUT, `/contact` opens CONTACT, `/projects` opens GUIDE and
`/skills` opens the TV toolbox. The address then becomes `/`. (Implementation decision.)

## Verification still outstanding

- The audio mix and short Safari viewports need checks on a real iPhone. They cannot be done in this
  environment.

## Later ideas (not decided)

- A new social preview image showing the radio.

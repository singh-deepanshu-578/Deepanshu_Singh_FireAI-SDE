# Ease Off: a craving log for cutting down on smoking

This assists someone who smokes and wishes to reduce their smoking. Users record their smoking urges and the system analyses when these occur most frequently.

## Files

- `index.html`, `style.css`, `script.js`: mobile-first web app that records cravings (keep all three together)
- `analyze.py`: reads data.csv and prints the patterns
- `data.csv`: the craving log
- `research.md`, `fieldwork.md`, `reflection.md`: the assignment write-ups

## Project Live Link

https://singh-deepanshu-578.github.io/Deepanshu_Singh_FireAI-SDE/

## How to run

You need Python version 3. Nothing else to install.

1. Keep `analyze.py` and `data.csv` in the same folder.
2. In that folder, run `python3 analyze.py` (on Windows: `python analyze.py`).

For the app, open `index.html` in a browser, keeping `style.css` and `script.js` beside it. To collect data, log cravings in the app, open Patterns and tap Copy data.csv. Add the new rows to `data.csv` without deleting the earlier ones.

## Real output

From the 8 entries dated 31 December 2026:

    Cravings logged: 8 (skipped rows: 0)
    Need 12 more entries. Results are not reliable yet.
    Gave in: 8 of 8
    Average strength: 7.0/10
    Most common activity: with friends (2 of 8)
    Most common hour: 16:00-16:59 (2 of 8)
    Most common mood: moderate (2 of 8)

    Plan for this first: when the activity is 'with friends', decide beforehand what to do instead.

## What it gets wrong

- 8 entries from one day are too few to show a real pattern. At least 20 are needed.
- One person only, so it says nothing about other people.
- Entries are self-reported. Missed or wrongly remembered cigarettes change the results.
- Strength is 7 and gave_in is "yes" on every row, so these two lines show no variation.
- When values tie, only one is shown. Here 16:00 and 20:00 both have 2 entries, and several activities and moods also tie.
- Different spellings or wordings are counted separately.
- The most common moment is not proven to be the cause.
- The app's email screen is not a real login, and history stays in one browser with no cloud backup.

## Screen recording

https://drive.google.com/file/d/1MV9CmmF_SnLs9IIMTE6UKtSgKqwS2DaT/view?usp=sharing

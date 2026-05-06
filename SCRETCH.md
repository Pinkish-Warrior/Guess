# Dataset 1 — Why We Lose to Median

## What the numbers say

Tested on `data_sets/1/1.txt` (12,500 values, uniform [100, 200]):

| | Avg range | Hit rate | Expected score |
|---|---|---|---|
| Student | 27.3 | 27.0% | ~98,900 |
| Median | 11.0 | 10.4% | ~99,499 |

Scoring formula (from `server.js`):
```
per correct guess = 10_000_000 / range_size / (n - 1)
```

Median wins because it uses tiny ranges (~11 wide). Even with a low hit rate (10.4%),
each correct guess is worth ~2.6× more than ours. The gap is ~467 points — less than 0.5%.

## Root cause

`k = 0.35` with MAD-based std dev gives avg range ~27 for this data.
That's too wide to compete with median's ~11-wide ranges.

## What to try

**Option 1 — shrink k:**
```python
k = 0.13  # was 0.35
```
Gets range width down to ~11-13, matching median's approach.

**Option 2 — shrink window:**
```python
window = numbers[-20:]  # was -60
```
Dataset 1 is nearly random (uniform distribution), so a 60-number window doesn't help.
A smaller window reacts faster and may center the range better.

**Try both together** and run:
```sh
cp /Users/taniasantana/Desktop/whoami/GiTea/guess-it-1/guess-it-dockerized/student/solution.py /tmp/guess-it/student/solution.py
cd /tmp/guess-it && podman-compose up --build -d
python3 score.py median
```

## Watch out

Datasets 2 and 3 currently pass 3/3. Shrinking k too aggressively will break those.
Test all three datasets after each tweak, not just dataset 1.

# Stretch Goals

## 1. Session Dashboard — Win/Loss Tracker
Keep a running scoreboard across multiple runs (target: 3 runs per matchup).
- Display W/L record per guesser (e.g. `big-range: 2W 1L`)
- Show overall session score after each completed run
- Reset button to clear the session stats
- Highlight when the required 3 runs per dataset are complete

## 2. Random Colors for Generated Numbers
Instead of all numbers being fuchsia, assign each value a unique random color.
- Generate a random hue per value entry in the terminal panels
- Keep green/red for correct/incorrect range feedback (those are meaningful)
- Apply to the first value display line only (before the range is known)

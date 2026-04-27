# guess-it-1 TODO

## Audit Status
- [x] big-range — PASS
- [x] average — PASS
- [x] nic — PASS (bonus)
- [ ] median — Datasets 2 & 3 pass (3/3). Dataset 1 still uncertain.

## Tomorrow

1. Start the container:
   ```sh
   cd /tmp/guess-it && podman-compose up --build
   ```

2. In a new terminal tab, test all 5 files of dataset 1 against median:
   ```sh
   cd /tmp/guess-it && python3 test_files.py
   ```
   > Note: file 3 will be skipped automatically (median binary hangs on it — not our bug)

3. If dataset 1 win rate is still too low, tune `k` or `window` size in `solution.py`

4. Once happy, make sure the solution matches in both locations:
   - `/tmp/guess-it/student/solution.py`
   - `/Users/taniasantana/Desktop/whoami/GiTea/guess-it-1/guess-it-dockerized/student/solution.py`

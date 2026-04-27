import sys
import math
import statistics


def main():
    numbers = []
    k = 0.35

    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            n = float(line)
        except ValueError:
            continue

        numbers.append(n)
        window = numbers[-60:]
        size = len(window)

        med = statistics.median(window)

        if size < 3:
            sd = max(abs(med) * 0.4, 80)
        else:
            mad = statistics.median([abs(x - med) for x in window])
            sd = mad * 1.4826  # convert MAD to equivalent std dev
            if sd < 1:
                sd = max(abs(med) * 0.05, 5)

        low = math.floor(med - k * sd)
        high = math.ceil(med + k * sd)

        if high <= low:
            high = low + 1

        print(f"{low} {high}")
        sys.stdout.flush()


if __name__ == "__main__":
    main()

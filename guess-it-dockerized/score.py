import urllib.request, json, random, sys

URL = 'http://localhost:3000/'

def post(guesser, data):
    body = json.dumps({'guesser': guesser, 'data_set': data}).encode()
    req = urllib.request.Request(URL, data=body, headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read())

def run(dataset_num, guesser, runs=3):
    wins = 0
    for i in range(runs):
        f = random.randint(1, 5)
        with open(f'./data_sets/{dataset_num}/{f}.txt') as fh:
            data = [l.strip() for l in fh if l.strip()]

        stud = post('./student/script.sh', data)
        ai   = post(guesser, data)

        s = stud['ranges'][-1]['result']
        a = ai['ranges'][-1]['result']
        win = s > a
        wins += win
        print(f'  run {i+1}: student {s:>8,}  {guesser} {a:>8,}  {"WIN" if win else "LOSE"}')

    print(f'  --> {wins}/{runs} wins\n')
    return wins

guesser = sys.argv[1] if len(sys.argv) > 1 else 'median'
runs    = int(sys.argv[2]) if len(sys.argv) > 2 else 3

print(f'\nTesting student vs {guesser} ({runs} runs per dataset)\n')
total_wins = 0
for ds in [1, 2, 3]:
    print(f'Dataset {ds}:')
    total_wins += run(ds, guesser, runs)

print(f'Total: {total_wins}/{3*runs} wins')

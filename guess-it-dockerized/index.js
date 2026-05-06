const genData = async (data_set) => {
  let random = Math.floor(Math.random() * 5) + 1
  return fetch(`./data_sets/${data_set}/${random}.txt`).then((file) =>
    file.text()
  )
}

let { guesser = '' } = Object.fromEntries(new URLSearchParams(location.search))

const availableGuessers = ['average', 'big-range', 'correlation-coef', 'huge-range', 'linear-regr', 'median', 'mse', 'nic']

const selectGuesser = (name) => {
  guesser = name
  document.getElementById('dash-guesser-name').innerHTML = name || '—'
  document.getElementById('panel-guesser-name').innerHTML = name || 'guesser'
  document.querySelectorAll('#guesser-selector button').forEach((b) => {
    b.classList.toggle('selected', b.dataset.guesser === name)
  })
}

for (const name of availableGuessers) {
  const btn = document.createElement('button')
  btn.dataset.guesser = name
  btn.innerHTML = name
  btn.onclick = () => selectGuesser(name)
  document.getElementById('guesser-selector').appendChild(btn)
}

selectGuesser(guesser)

const drawGraph = (data_set) => {
  document.getElementById('graph-section').style.display = 'flex'
  let canvas = document.getElementById('graph')
  const points = data_set.map((v, i) => ({ x: i, y: Number(v) }))
  const colors = points.map(() => randomColor())
  new Chart(canvas, {
    type: 'scatter',
    data: {
      datasets: [
        {
          label: 'Numbers Generated',
          data: points,
          borderColor: colors,
          backgroundColor: colors,
          pointRadius: 3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: {
        padding: { left: 60 },
      },
      scales: {
        x: { min: 0 },
      },
    },
  })
  document
    .getElementById('test-data-buttons')
    .appendChild(document.createElement('div'))
}

for (let i = 1; i <= 5; i++) {
  let btn = document.createElement('button')
  btn.class = `button-${i}`
  btn.innerHTML = 'Test Data ' + i
  btn.onclick = () => {
    document.querySelectorAll('.buttons button').forEach((b) => b.classList.remove('selected'))
    btn.classList.add('selected')
    document.querySelectorAll('.final-result').forEach((div) => {
      div.innerHTML = ''
    })
    if (guesser) {
      genData(i).then((data) => {
        data = data.split('\n')
        data.pop()
        fetchAndDisplay(data, guesser).then((_) => drawGraph(data))
      })
    } else {
      throw Error('The program needs one guesser to go against')
    }
  }
  document.getElementById('test-data-buttons').appendChild(btn)
}

const numberWithSpaces = (x) =>
  x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')

const randomColor = () => `hsl(${Math.floor(Math.random() * 360)}, 75%, 65%)`

let doneScores = {}
let doneCorrect = {}
let liveScores = {}

const updateDuelBar = () => {
  const s1 = liveScores[1] || 0
  const s2 = liveScores[2] || 0
  const total = s1 + s2
  const pct1 = total > 0 ? (s1 / total) * 50 : 0
  const pct2 = total > 0 ? (s2 / total) * 50 : 0
  document.getElementById('bar-1').style.width = pct1 + '%'
  document.getElementById('bar-2').style.width = pct2 + '%'
}

const showBanner = () => {
  if (doneScores[1] === undefined || doneScores[2] === undefined) return
  const studentWins = doneScores[1] > doneScores[2]
  const box = document.getElementById('banner-box')

  const rows = [
    { label: 'student', score: doneScores[1], correct: doneCorrect[1] ?? '—', wins: studentWins, cls: 'row-student' },
    { label: guesser,   score: doneScores[2], correct: doneCorrect[2] ?? '—', wins: !studentWins, cls: 'row-ai' },
  ].sort((a, b) => b.score - a.score)

  box.innerHTML = `
    <p class="banner-heading ${studentWins ? 'win' : 'lose'}">${studentWins ? 'YOU WIN' : 'YOU LOSE'}</p>
    <table class="leaderboard-table">
      <thead>
        <tr><th>#</th><th>Guesser</th><th>Score</th><th>Correct %</th><th></th></tr>
      </thead>
      <tbody>
        ${rows.map((r, i) => `
          <tr class="${r.cls}">
            <td>${i + 1}</td>
            <td>${r.label}</td>
            <td>${numberWithSpaces(r.score)}</td>
            <td>${r.correct}%</td>
            <td><span class="lb-badge ${r.wins ? 'win' : 'lose'}">${r.wins ? 'WIN' : 'LOSE'}</span></td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    <p class="banner-dismiss">click anywhere to dismiss</p>
  `
  document.getElementById('result-banner').classList.add('show')
}

const missColor = (guesserNbr) => guesserNbr === 1 ? '#e040fb' : 'dodgerblue'
const resolveColor = (color, guesserNbr) => color === 'red' ? missColor(guesserNbr) : color

const alignFor = (color) => color === 'green' ? 'left' : 'right'

const showEveryEntry = ({ ranges }, guesserNbr) =>
  new Promise((res, _) => {
    let entries = []
    for (const [i, values] of ranges.entries()) {
      if (i != 0) {
        const color = resolveColor(values.color, guesserNbr)
        let entry = document.createElement('p')
        entry.style = `color: ${color}; text-align: ${alignFor(color)};`
        entry.innerText = `\n${values.range[0]} <> ${
          values.range[1]
        }\nResult= ${numberWithSpaces(values.result)}\nValue #${i + 1}: ${
          values.value
        } \n`
        entries.push(entry)
      } else {
        let entry = document.createElement('p')
        entry.style = `color: ${resolveColor(values.color, guesserNbr)};`
        entry.innerText = `Value #${i + 1}: ${values.value} \n`
        entries.push(entry)
      }
    }
    return res(entries)
  })

const loadResult = (result, corrPerc, guesserNbr) => {
  document.getElementById('final-result-' + guesserNbr).innerText =
    `Final Result: ${numberWithSpaces(result)}  |  Correct: ${corrPerc}%`
  document.getElementById('live-score-' + guesserNbr).innerHTML = numberWithSpaces(result)
  document.getElementById('live-correct-' + guesserNbr).innerHTML = corrPerc + '% correct'
  document.getElementById('status-' + guesserNbr).textContent = 'done'
  document.getElementById('status-' + guesserNbr).className = 'tbar-status done'
  liveScores[guesserNbr] = result
  doneCorrect[guesserNbr] = corrPerc
  updateDuelBar()
}

const fetching = (guesserName, data) =>
  fetch('/', {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    method: 'POST',
    body: JSON.stringify({
      guesser: guesserName,
      data_set: data,
    }),
  })

const workerHandler = (ranges, guesserNbr) => {
  const worker = new Worker('./lib/test.js')

  worker.postMessage(ranges)
  worker.onmessage = ({ data }) => {
    let entry = document.createElement('p')
    if (typeof data[0] == 'string') {
      document.getElementById('final-result-' + guesserNbr).innerText =
        `Result:${data.split(':')[1]}`
      const last = ranges[ranges.length - 1]
      doneScores[guesserNbr] = last.result
      doneCorrect[guesserNbr] = Math.round((last.correct / ranges.length) * 10000) / 100
      document.getElementById('live-score-' + guesserNbr).innerHTML = numberWithSpaces(last.result)
      document.getElementById('live-correct-' + guesserNbr).innerHTML = doneCorrect[guesserNbr] + '% correct'
      document.getElementById('status-' + guesserNbr).textContent = 'done'
      document.getElementById('status-' + guesserNbr).className = 'tbar-status done'
      liveScores[guesserNbr] = last.result
      updateDuelBar()
      showBanner()
    } else if (data[2]) {
      entry.style = `color:${resolveColor(data[0].color, guesserNbr)}`
      entry.innerHTML = `Value #${data[1] + 1}: ${data[0].value}\n`
      document.getElementById('guesser-' + guesserNbr).appendChild(entry)
    } else {
      const color = resolveColor(data[0].color, guesserNbr)
      entry.style = `color:${color}; text-align:${alignFor(color)};`
      entry.innerHTML = `\n${data[0].range[0]} <> ${
        data[0].range[1]
      }\nResult= ${numberWithSpaces(data[0].result)}\nValue #${data[1] + 1}: ${
        data[0].value
      }\n`
      document.getElementById('guesser-' + guesserNbr).appendChild(entry)
      document.getElementById('final-result-' + guesserNbr).innerText =
        `Score: ${numberWithSpaces(data[0].result)}`
      liveScores[guesserNbr] = data[0].result
      updateDuelBar()
    }
  }

  return worker
}

const scrollBottom = (guesserScreen) => {
  const isScrolledToBottom =
    guesserScreen.scrollHeight - guesserScreen.clientHeight <=
    guesserScreen.scrollHeight + 1

  if (isScrolledToBottom) {
    guesserScreen.scrollTop =
      guesserScreen.scrollHeight - guesserScreen.clientHeight
  }
}

const fetchAndDisplay = async (data, aiProg) => {
  doneScores = {}
  doneCorrect = {}
  liveScores = {}
  document.getElementById('result-banner').classList.remove('show')

  document.getElementById('live-score-1').innerHTML = '—'
  document.getElementById('live-score-2').innerHTML = '—'
  document.getElementById('live-correct-1').innerHTML = ''
  document.getElementById('live-correct-2').innerHTML = ''
  document.getElementById('bar-1').style.width = '0%'
  document.getElementById('bar-2').style.width = '0%'
  document.getElementById('status-1').textContent = 'running'
  document.getElementById('status-1').className = 'tbar-status running'
  document.getElementById('status-2').textContent = 'running'
  document.getElementById('status-2').className = 'tbar-status running'

  let studProg = './student/script.sh'

  let guesserStud = document.getElementById('guesser-1'),
    guesserAI = document.getElementById('guesser-2')

  let resStud = await (await fetching(studProg, data)).json()
  if (resStud.status) throw Error(resStud.msg)
  let resAI = await (await fetching(aiProg, data)).json()
  if (resAI.status) throw Error(resAI.msg)

  guesserStud.innerHTML = ''
  guesserAI.innerHTML = ''

  let workerStud = workerHandler(resStud.ranges, 1),
    workerAI = workerHandler(resAI.ranges, 2)

  document.getElementById('quick-btn').addEventListener('click', async () => {
    workerStud.terminate()
    workerAI.terminate()

    guesserStud.innerHTML = 'loading...'
    guesserAI.innerHTML = 'loading...'

    let all = await Promise.all([
      showEveryEntry(resStud, 1),
      showEveryEntry(resAI, 2),
    ])

    setTimeout(() => {
      guesserStud.innerHTML = ''
      guesserAI.innerHTML = ''

      new Promise((res, _) => guesserStud.append(...all[0]) && res())
      new Promise((res, _) => guesserAI.append(...all[1]) && res())

      guesserAI.scrollTop = guesserAI.scrollHeight
      guesserStud.scrollTop = guesserStud.scrollHeight

      let lastEntryAI = resAI.ranges[resAI.ranges.length - 1]
      let lastEntryStud = resStud.ranges[resStud.ranges.length - 1]

      let corrPercAI = (lastEntryAI.correct * 100) / resAI.ranges.length
      let corrPercStud = (lastEntryStud.correct * 100) / resStud.ranges.length

      loadResult(lastEntryStud.result, Math.round(corrPercStud * 100) / 100, 1)
      loadResult(lastEntryAI.result, Math.round(corrPercAI * 100) / 100, 2)
      doneScores[1] = lastEntryStud.result
      doneScores[2] = lastEntryAI.result
      showBanner()
    }, 0)
  })

  scrollBottom(guesserStud)
  scrollBottom(guesserAI)
}

// Small, local product demos. All numbers and transactions used here are examples.
// The gallery renders the same components in a non-interactive, scaled viewport.
(() => {
  const currency = new Intl.NumberFormat('en-CA', {
    style: 'currency', currency: 'CAD', maximumFractionDigits: 0
  })
  const money = value => currency.format(value)
  const number = value => value.toLocaleString('en-CA')
  const dateLabel = daysAgo => new Date(2025, 5, 30 - daysAgo).toLocaleDateString('en-CA', {
    month: 'short', day: 'numeric'
  })

  function choices(label, options, selected) {
    return `<div class="choices" role="group" aria-label="${label}">
      ${options.map(value => `<button type="button" aria-pressed="${value === selected}">${value}</button>`).join('')}
    </div>`
  }
  function onChoice(group, callback) {
    group.addEventListener('click', event => {
      const target = event.target.closest('button')
      if (!target || target.getAttribute('aria-pressed') === 'true') return
      for (const button of group.children) button.setAttribute('aria-pressed', button === target)
      callback(target.textContent)
    })
  }

  function trace(container, { values, formatX, formatY, grid, label, band, ticks = 5, interactive }) {
    const width = 1000
    const height = 266
    const step = width / (values.length - 1)
    const bottom = grid[0]
    const top = grid[grid.length - 1]
    const x = i => i * step
    const y = value => height * (top - value) / (top - bottom)
    const line = values.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(2) + ',' + y(v).toFixed(2)).join(' ')
    const fill = container.closest('[data-dashboard]').dataset.dashboard + '-fill'
    const last = values.length - 1
    const tickValues = Array.from({ length: ticks }, (_, i) => Math.round(i * last / (ticks - 1)))

    container.innerHTML = `
      <div class="plot">
        <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="${label}">
          <defs>
            <linearGradient id="${fill}" x1="0" x2="0" y1="0" y2="1">
              <stop stop-color="currentColor" stop-opacity=".25"/>
              <stop offset="1" stop-color="currentColor" stop-opacity=".01"/>
            </linearGradient>
          </defs>
          ${band ? `<rect x="0" y="${y(band[1])}" width="${width}" height="${y(band[0]) - y(band[1])}" fill="currentColor" fill-opacity=".045"/>` : ''}
          ${grid.map(value => `<path class="ruling" d="M0,${y(value)}H${width}"/>`).join('')}
          <path d="${line}V${height}H0Z" fill="url(#${fill})"/>
          <path class="trace" d="${line}" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        ${grid.map(value => `<span class="axis-y" style="top:${100 * y(value) / height}%">${formatY(value)}</span>`).join('')}
        ${tickValues.map(i => `<span class="axis-x" style="left:${100 * i / last}%;--offset:${-100 * i / last}%">${formatX(i)}</span>`).join('')}
        <span class="pin" style="top:${100 * y(values[last]) / height}%"></span>
        ${interactive ? `<input class="probe" type="range" min="0" max="${last}" value="${last}" aria-label="${label}">
          <div class="crosshair" hidden><span></span><b></b></div>` : ''}
      </div>`
    if (!interactive) return

    // A real range input makes scrubbing work with arrows, touch and a pointer.
    const probe = container.querySelector('input')
    const guide = container.querySelector('.crosshair')
    const text = i => formatX(i) + ' · ' + formatY(values[i])
    function inspect(i) {
      probe.value = i
      probe.setAttribute('aria-valuetext', text(i))
      guide.hidden = false
      guide.style.left = (100 * i / last) + '%'
      guide.querySelector('span').style.top = (100 * y(values[i]) / height) + '%'
      const bubble = guide.querySelector('b')
      bubble.textContent = text(i)
      bubble.style.transform = 'translateX(' + (-100 * i / last) + '%)'
    }
    probe.setAttribute('aria-valuetext', text(last))
    probe.addEventListener('input', () => inspect(+probe.value))
    probe.addEventListener('focus', () => inspect(+probe.value))
    probe.addEventListener('blur', () => { guide.hidden = true })
    probe.addEventListener('pointerleave', () => {
      if (!probe.matches(':focus-visible')) guide.hidden = true
    })
    probe.addEventListener('pointermove', event => {
      if (event.pointerType === 'mouse') {
        const box = probe.getBoundingClientRect()
        inspect(Math.max(0, Math.min(last, Math.round(last * (event.clientX - box.left) / box.width))))
      }
    })
  }

  function inventory(root, live) {
    const models = {
      'Model 3': [
        // Trim, colour, mileage (km), distance (km), price, FSD included.
        ['Rear-Wheel Drive', '#BEC4C8', 23120, 28, 35900, false],
        ['Long Range', '#DBDCDE', 5000, 12, 38900, true],
        ['Long Range', '#3C5271', 13750, 84, 40500, false],
        ['Performance', '#A22D2B', 6840, 49, 44700, true]
      ],
      'Model Y': [
        ['Long Range', '#4B5158', 18570, 38, 42900, true],
        ['Rear-Wheel Drive', '#EAEAEA', 15800, 61, 43650, false],
        ['Long Range', '#9D2025', 9220, 18, 46500, true],
        ['Performance', '#D4D4D2', 12100, 77, 49600, false]
      ]
    }
    const trend = [2800, 2800, 2350, 2550, 1900, 1900, 1350, 1600, 2100, 2500, 2500,
      2750, 2100, 1550, 1800, 1350, 1350, 1100, 550, 950, 400, 400, 1200, 1600,
      1450, 1350, 650, 850, 300, 0]
    let model = 'Model 3'
    let days = 30
    let fsd = false
    let order = 4
    let direction = 1

    root.innerHTML = `
      <div class="panel inventory">
        <div class="panel-header">
          <div class="panel-title">
            <svg viewBox="0 0 32 20" aria-hidden="true"><path fill="currentColor" d="M0 20 10 0h6L6 20zm9 0L19 0h6L15 20zm9 0L28 0h4v4l-8 16z"/></svg>
            Inventory
          </div>
          ${choices('Tesla model', Object.keys(models), model)}
          <span class="locator"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="none" aria-hidden="true"><path d="M12 22C10 19 4 14 4 9a8 8 0 1 1 16 0c0 5-6 10-8 13Z"/><circle cx="12" cy="9" r="3"/></svg>Montréal, QC</span>
        </div>
        <div class="panel-body">
          <div class="reading">
            <div>
              <div class="unit">Lowest asking price · CAD</div>
              <div class="price" aria-live="polite"></div>
            </div>
            ${choices('Price history', ['7D', '30D', '90D'], '30D')}
          </div>
          <div class="chart"></div>
          <div class="listing-tools">
            <h3>Used listings <span></span></h3>
            <label><input type="checkbox"> FSD included</label>
          </div>
          <table>
            <caption class="sr-only">Matching vehicles. Select a column heading to sort.</caption>
            <thead><tr>
              <th scope="col">Vehicle</th>
              ${['Mileage', 'Distance', 'Price'].map((title, i) => `<th scope="col"><button type="button" data-sort="${i + 2}">${title}</button></th>`).join('')}
            </tr></thead>
            <tbody></tbody>
          </table>
        </div>
      </div>`

    function showRows() {
      const cars = models[model].filter(car => !fsd || car[5]).sort((a, b) => direction * (a[order] - b[order]))
      root.querySelector('.listing-tools span').textContent = cars.length
      for (const button of root.querySelectorAll('th button')) {
        button.parentElement.setAttribute('aria-sort', +button.dataset.sort === order ?
          (direction < 0 ? 'descending' : 'ascending') : 'none')
      }
      root.querySelector('tbody').innerHTML = cars.map(([trim, colour, mileage, distance, price, included]) => `
        <tr>
          <th scope="row"><span class="car-paint" style="--paint:${colour}"></span>${model} <span>${trim}</span>${included ? ' <small>FSD</small>' : ''}</th>
          <td>${number(mileage)} km</td>
          <td>${distance} km</td>
          <td>${money(price)}</td>
        </tr>`).join('')
      return Math.min(...cars.map(car => car[4]))
    }

    function update() {
      const minimum = showRows()
      const series = Array.from({ length: days }, (_, i) => {
        const age = days - 1 - i
        const base = age < 30 ? trend[29 - age] : 500 * Math.sin(i * .55) + age * 60 + 400
        const offset = model === 'Model Y' ? Math.sin(age * .9) * 450 - age * 26 : 0
        return minimum + 50 * Math.round((base + offset + (fsd ? Math.sin(age) * 400 : 0)) / 50)
      })
      const spread = Math.max(...series) - Math.min(...series)
      const interval = 500 * Math.max(1, Math.ceil(spread / 1500))
      const floor = Math.floor(Math.min(...series) / interval) * interval
      const delta = minimum - series[0]
      root.querySelector('.price').innerHTML = `${money(minimum)}
        <small>${delta > 0 ? '↗' : '↘'} ${money(Math.abs(delta))} (${Math.abs(100 * delta / series[0]).toFixed(1)}%)</small>`
      trace(root.querySelector('.chart'), {
        values: series, formatX: i => dateLabel(days - 1 - i), formatY: money,
        grid: Array.from({ length: 5 }, (_, i) => floor + interval * i),
        label: 'Lowest ' + model + ' asking price in Canadian dollars over ' + days + ' days',
        interactive: live
      })
    }

    if (live) {
      onChoice(root.querySelector('.panel-header .choices'), value => { model = value; update() })
      onChoice(root.querySelector('.reading .choices'), value => { days = parseInt(value, 10); update() })
      root.querySelector('.listing-tools input').addEventListener('change', event => {
        fsd = event.target.checked
        update()
      })
      root.querySelector('thead').addEventListener('click', event => {
        const button = event.target.closest('button')
        if (!button) return
        const column = +button.dataset.sort
        direction = column === order ? -direction : 1
        order = column
        showRows()
      })
    }
    update()
  }

  function budget(root, live) {
    const months = ['April', 'May', 'June']
    const categories = [
      ['Housing', '#153e34', 1750],
      ['Groceries', '#77986d', 620],
      ['Transport', '#bccc5f', 380],
      ['Dining', '#f1b875', 270],
      ['Other', '#b7b9af', 480]
    ]
    // Months share merchants but each has a separate set of transactions.
    const ledger = [
      ['Jean-Talon Market', 1, 28, 175, 92, 132],
      ['Café Olimpico', 3, 26, 24, 32, 18],
      ['BIXI Montréal', 2, 23, 28, 26, 32],
      ['Bookshop', 4, 21, 64, 87, 58],
      ['Grocery delivery', 1, 19, 190, 142, 176],
      ['Neighbourhood bistro', 3, 17, 125, 169, 109],
      ['Gym membership', 4, 12, 58, 58, 58],
      ['Hydro-Québec', 0, 11, 128, 96, 81],
      ['Home supplies', 4, 10, 94, 37, 51],
      ['Marché Atwater', 1, 8, 215, 181, 197],
      ['Dinner with friends', 3, 6, 97, 82, 74],
      ['Transit pass', 2, 3, 100, 100, 100],
      ['Car insurance', 2, 2, 156, 156, 156],
      ['Rent', 0, 1, 1550, 1550, 1550]
    ]
    const limit = categories.reduce((sum, category) => sum + category[2], 0)
    let month = 2
    let filter = -1
    let all = false

    root.innerHTML = `
      <div class="panel budget">
        <div class="panel-header">
          <div class="panel-title">Budgy</div>
          <span class="workspace">Household</span>
          ${choices('Budget month', months, months[month])}
        </div>
        <div class="panel-body">
          <div class="breakdown">
            <div class="ring">
              <svg viewBox="-100 -100 200 200" aria-hidden="true"></svg>
              <div class="balance" aria-live="polite"></div>
            </div>
            <div class="categories">
              <div class="budget-head">
                <h3>Spending</h3>
                <button class="clear" type="button" aria-pressed="true">All categories</button>
              </div>
              ${categories.map(([name, colour], i) => `
                <button class="slice" type="button" data-slice="${i}" style="--tint:${colour}" aria-pressed="false">
                  <span>${name}</span>
                  <span class="amount"></span>
                </button>`).join('')}
            </div>
          </div>
          <div class="budget-head">
            <h3 class="ledger-heading"></h3>
            <button class="expand" type="button" aria-expanded="false">View all</button>
          </div>
          <ul class="ledger"></ul>
        </div>
      </div>`

    function update() {
      const expenses = ledger.map(([name, cat, day, ...prices]) => ({ name, cat, day, amount: prices[month] }))
      const totals = categories.map((_, i) => expenses.reduce((sum, entry) => sum + (i === entry.cat ? entry.amount : 0), 0))
      const selected = filter !== -1
      const total = totals.reduce((sum, n) => sum + n, 0)
      const available = selected ? categories[filter][2] - totals[filter] : limit - total
      const ring = root.querySelector('.ring svg')
      let start = 0
      ring.innerHTML = totals.map((amount, i) => {
        const size = amount * 100 / total
        const circle = `<circle cx="0" cy="0" r="84" pathLength="100" fill="none"
          stroke="${categories[i][1]}" stroke-width="${i === filter ? 30 : 24}"
          stroke-dasharray="${size - .5} ${100.5 - size}" stroke-dashoffset="${-start}" transform="rotate(-90)"
          opacity="${selected && i !== filter ? .2 : 1}" data-slice="${i}"/>`
        start += size
        return circle
      }).join('')
      root.querySelector('.balance').innerHTML = `
        ${money(Math.abs(available))}<small>${available < 0 ? 'over budget' : 'left of ' + money(selected ? categories[filter][2] : limit)}</small>`
      root.querySelector('.clear').setAttribute('aria-pressed', !selected)
      for (const [i, button] of root.querySelectorAll('.slice').entries()) {
        button.querySelector('.amount').textContent = money(totals[i])
        button.setAttribute('aria-pressed', i === filter)
      }

      const rows = selected ? expenses.filter(item => item.cat === filter) : expenses
      root.querySelector('.ledger-heading').textContent = selected ? categories[filter][0] + ' transactions' : 'Transactions'
      const more = root.querySelector('.expand')
      more.hidden = rows.length <= 3
      more.setAttribute('aria-expanded', all)
      more.textContent = all ? 'Show fewer' : 'View all (' + rows.length + ')'
      root.querySelector('.ledger').innerHTML = rows.slice(0, all ? rows.length : 3).map(item => `
        <li>
          <span class="merchant">${item.name}</span>
          <span class="expense-type" style="--tint:${categories[item.cat][1]}">${categories[item.cat][0]}</span>
          <time datetime="2025-0${month + 4}-${String(item.day).padStart(2, '0')}">${months[month].slice(0, 3)} ${item.day}</time>
          <span>−${money(item.amount)}</span>
        </li>`).join('')
    }

    if (live) {
      onChoice(root.querySelector('.choices'), value => { month = months.indexOf(value); update() })
      root.querySelector('.breakdown').addEventListener('click', event => {
        const slice = event.target.closest('[data-slice]')
        if (!slice && !event.target.closest('.clear')) return
        const next = slice ? +slice.dataset.slice : -1
        filter = filter === next ? -1 : next
        all = false
        update()
      })
      root.querySelector('.expand').addEventListener('click', () => { all = !all; update() })
    }
    update()
  }

  function glucose(root, live) {
    const displays = [
      ['Mac menu bar', 'M3 4h26v17H3zM10 26h12M14 21v5m4-5v5M3 8h26'],
      ['Office desk', 'M3 7h26v16H3zM9 26h14M22 4h4'],
      ['Bedroom wall', 'M1 7h30v16H1zM4 10h24v10H4z']
    ]
    let hours = 6
    let stale = false
    const readings = Array.from({ length: 289 }, (_, i) => {
      const t = i - 288
      const wave = 6.4 + 1.1 * Math.sin(t * .13) - .67 * Math.sin(t * .29) + .16 * Math.sin(t * .9)
      const peak = 3.5 * Math.exp(-Math.pow((t + 33) / 6.1, 2))
      return Math.round((wave + peak) * 10) / 10
    })
    readings.splice(-5, 5, 6.1, 6.2, 6.2, 6.3, 6.4)

    root.innerHTML = `
      <div class="panel glucose">
        <div class="panel-header">
          <div class="panel-title">
            <svg viewBox="0 0 36 25" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M0 13h8l4-8 7 16 5-11 3 3h9"/></svg>
            Display Hub
          </div>
          <span class="source">Dexcom</span>
          <label class="outage">Simulate delay <input type="checkbox" role="switch"></label>
        </div>
        <div class="panel-body">
          <div class="reading">
            <div aria-live="polite">
              <div class="freshness"></div>
              <div class="sensor-value"></div>
            </div>
            ${choices('Reading history', ['3h', '6h', '12h', '24h'], '6h')}
          </div>
          <div class="chart"></div>
          <div class="devices">
            ${displays.map(([name, path]) => `
              <div class="receiver">
                <svg viewBox="0 0 32 29" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="${path}"/></svg>
                ${name}
                <div class="device-value"></div>
              </div>`).join('')}
          </div>
        </div>
      </div>`

    function update() {
      const sampleCount = hours * 12
      const values = readings.slice(-sampleCount - 1)
      const age = stale ? 17 : 2
      root.classList.toggle('stale', stale)
      root.querySelector('.freshness').textContent = (stale ? 'Reading expired' : 'Last reading') + ' · ' + age + ' min ago'
      root.querySelector('.sensor-value').innerHTML = stale ? '— <small>Waiting for data</small>' : '6.4 → <small>mmol/L</small>'
      for (const display of root.querySelectorAll('.device-value')) {
        display.textContent = stale ? '—' : '6.4 →'
      }
      const formatX = i => {
        const mins = (14 * 60 + 32 - age - (sampleCount - i) * 5 + 1440) % 1440
        return String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0')
      }
      trace(root.querySelector('.chart'), {
        values, formatX, formatY: v => v.toFixed(1), band: [4, 10], grid: [2, 4, 6, 8, 10, 12],
        label: 'Glucose history in mmol/L over ' + hours + ' hours ending at ' + formatX(sampleCount),
        interactive: live
      })
    }
    if (live) {
      onChoice(root.querySelector('.choices'), value => { hours = parseInt(value, 10); update() })
      root.querySelector('.outage input').addEventListener('change', event => {
        stale = event.target.checked
        update()
      })
    }
    update()
  }

  const dashboards = { tesla: inventory, cgm: glucose, budgy: budget }
  for (const root of document.querySelectorAll('[data-dashboard]')) {
    dashboards[root.dataset.dashboard](root, root.hasAttribute('data-live'))
  }
})()

(() => {
  // Recreate the decision in the original screens with fictional show data.
  const leads = [
    {
      name: 'Priya Raman', role: 'Director of Operations', company: 'Northgate Cold Storage',
      time: '10:42', score: 9, label: 'Excellent match',
      why: 'Runs 14 refrigerated warehouses and needs to replace paper temperature logs before a spring audit. Asked for a quote on wireless sensors.'
    },
    {
      name: 'Marcus Oyelaran', role: 'VP, Supply Chain', company: 'Halvorsen Foods',
      time: '11:15', score: 8, label: 'Strong match',
      why: 'Oversees eight distribution centres and wants a pilot at two sites. The facilities team still needs to confirm the rollout date.'
    },
    {
      name: 'Omar Haddad', role: 'Procurement Lead', company: 'Westline Grocers',
      time: '12:20', score: 7, label: 'Good match',
      why: 'Buying for a regional grocery chain with several large cold rooms. The supplier review starts next quarter.'
    },
    {
      name: 'Elena Castillo', role: 'Facilities Manager', company: 'Brightwater Health',
      time: '09:58', score: 6, label: 'Potential match',
      why: 'Manages temperature monitoring across three hospital sites. A larger deployment depends on next year’s budget.'
    },
    {
      name: 'Sam Whitaker', role: 'Sales Manager', company: 'FrostLink Sensors',
      time: '13:06', score: 2, label: 'Competitor',
      why: 'Sells wireless temperature sensors to the same customers. The visit appears to be product research.'
    },
    {
      name: 'Grace Liu', role: 'Graduate Student', company: 'Eastfield University',
      time: '10:07', score: 1, label: 'Low match',
      why: 'Researching cold storage for a graduate project. No purchasing role or active deployment.'
    }
  ]
  const roster = document.querySelector('.roster')
  const panel = document.querySelector('.lead-detail')
  const sort = document.querySelector('.lead-controls [role="group"]')

  function show(person) {
    for (const button of roster.children) {
      button.setAttribute('aria-pressed', button.dataset.name === person.name)
    }
    panel.innerHTML = `
      <h3>${person.name}</h3>
      <p class="designation">${person.role} · ${person.company}</p>
      <h4>AI rank</h4>
      <p class="result">${person.score}<span>/10</span> <strong>${person.label}</strong></p>
      <h4>Why</h4>
      <p>${person.why}</p>`
  }

  for (const person of leads) {
    const row = document.createElement('button')
    const initials = person.name.split(' ').map(word => word[0]).join('')
    row.type = 'button'
    row.dataset.name = person.name
    row.className = person.score >= 8 ? 'strong' : person.score < 3 ? 'weak' : ''
    row.innerHTML = `
      <span class="person"><b aria-hidden="true">${initials}</b>
        <span>${person.name}<small>${person.role}</small></span>
      </span>
      <span class="company">${person.company}</span>
      <span class="rank"><span class="sr-only">Rank </span>${person.score}</span>
      <time><span class="sr-only">Scanned at </span>${person.time}</time>`
    row.addEventListener('click', () => show(person))
    person.row = row
    roster.append(row)
  }
  show(leads[0])
  sort.hidden = false
  for (const button of sort.children) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return
      for (const option of sort.children) option.setAttribute('aria-pressed', option === button)
      const positions = leads.map(lead => lead.row.getBoundingClientRect().top)
      const byRank = button.dataset.order === 'score'
      const ordered = [...leads].sort((a, b) => byRank ? b.score - a.score : a.time.localeCompare(b.time))
      roster.append(...ordered.map(lead => lead.row))
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const shifts = leads.map(({row}, i) => positions[i] - row.getBoundingClientRect().top)
      leads.forEach(({row}, i) => {
        row.animate([{ transform: 'translateY(' + shifts[i] + 'px)' }, { transform: 'translateY(0)' }],
          { duration: 480, easing: 'cubic-bezier(.2, .8, .25, 1)' })
      })
    })
  }
})()

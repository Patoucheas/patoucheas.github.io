(() => {
  const gallery = document.querySelector('.gallery')
  const phones = [...gallery.querySelectorAll('.phone')]
  const mode = gallery.querySelector('.appearance')
  const copy = gallery.querySelector('.slide-copy')
  const runway = gallery.querySelector('.runway')
  let active = 1

  function select(index) {
    active = (index + phones.length) % phones.length
    phones.forEach((phone, i) => {
      // Keep neighbours in the same DOM order while rotating their positions.
      const half = Math.floor(phones.length / 2)
      phone.dataset.offset = ((i - active + phones.length + half) % phones.length) - half
      phone.tabIndex = i === active ? 0 : -1
      phone.setAttribute('aria-hidden', i !== active)
    })
    const phone = phones[active]
    gallery.querySelector('.slide-count').textContent = '0' + (active + 1) + ' / 0' + phones.length
    copy.querySelector('strong').textContent = phone.dataset.name
    copy.lastChild.textContent = ' ' + phone.dataset.detail
  }

  gallery.querySelector('.gallery-tools').hidden = false
  for (const button of gallery.querySelectorAll('[data-shift]')) {
    button.addEventListener('click', () => select(active + Number(button.dataset.shift)))
  }
  mode.addEventListener('click', () => {
    const dark = mode.getAttribute('aria-pressed') !== 'true'
    mode.setAttribute('aria-pressed', dark)
    for (const phone of phones) {
      phone.href = phone.href.replace(/-(light|dark)\.jpg$/, dark ? '-dark.jpg' : '-light.jpg')
      phone.querySelector('img').src = phone.href
    }
  })
  gallery.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    select(active + (event.key === 'ArrowRight' ? 1 : -1))
    if (event.target.closest('.phone')) phones[active].focus({ preventScroll: true })
  })
  let startX = null
  let swiped = false
  runway.addEventListener('pointerdown', event => {
    startX = event.clientX
    swiped = false
  })
  runway.addEventListener('pointercancel', () => { startX = null })
  runway.addEventListener('pointerup', event => {
    if (startX === null || Math.abs(startX - event.clientX) < 38) return
    swiped = true
    select(active + (startX > event.clientX ? 1 : -1))
    startX = null
  })
  runway.addEventListener('dragstart', event => event.preventDefault())
  runway.addEventListener('click', event => {
    const phone = event.target.closest('.phone')
    if (!phone) return
    if (swiped && event.detail) event.preventDefault()
    else if (phone !== phones[active]) {
      event.preventDefault()
      select(phones.indexOf(phone))
    }
  }, true)

  const workout = document.querySelector('.workout')
  const reps = [...workout.querySelectorAll('input')]
  function recommend() {
    const ready = reps.every(field => field.validity.valid && field.valueAsNumber >= 10)
    workout.classList.toggle('ready', ready)
    workout.querySelector('.weight span').textContent = ready ? '180' : '175'
    workout.querySelector('.reason').textContent = ready ?
      'All three sets hit 10 reps. Add 5 lb and start at 8 reps.' :
      'Keep the weight until all three sets reach 10 reps.'
    for (const field of reps) {
      field.previousElementSibling.disabled = +field.value <= 0
      field.nextElementSibling.disabled = +field.value >= 20
    }
  }
  for (const field of reps) {
    field.addEventListener('input', recommend)
    field.addEventListener('change', () => {
      field.value = Math.max(0, Math.min(20, Math.round(+field.value || 0)))
      recommend()
    })
    for (const button of field.parentNode.querySelectorAll('button')) {
      button.hidden = false
      button.addEventListener('click', () => {
        field.stepUp(+button.dataset.step)
        recommend()
      })
    }
  }
  recommend()
})()

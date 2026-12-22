// Both hands use Montréal time, even when the visitor is elsewhere.
(() => {
  const clock = document.querySelector('.clock')
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Toronto',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  })
  function tick() {
    const time = formatter.format(new Date())
    const [hour, minute] = time.split(':').map(Number)
    clock.querySelector('time').textContent = time
    clock.querySelector('.hours').style.transform = 'rotate(' + (30 * hour + minute / 2) + 'deg)'
    clock.querySelector('.minutes').style.transform = 'rotate(' + 6 * minute + 'deg)'
    clock.hidden = false
    setTimeout(tick, 60000 - Date.now() % 60000 + 10)
  }
  tick()
})()

// These motion cues never gate access to content, including on deep links.
;(() => {
  if (!('IntersectionObserver' in window)) return
  const observe = new IntersectionObserver(changes => {
    for (const change of changes) {
      if (change.isIntersecting) {
        change.target.classList.add('in-view')
        observe.unobserve(change.target)
      }
    }
  }, { threshold: .06 })
  document.querySelectorAll(
    '.entry, .about, .bio figure, .contact-link, .chapter, .note-list, .feature-image, ' +
    '.product-pair, .pipeline, .site-preview, .brief, [data-live]'
  ).forEach(el => observe.observe(el))
})()

// A cross-page transition shares one piece of artwork, leaving the other
// covers in the normal page fade. Browsers without this API follow the links.
;(() => {
  function project(entry) {
    if (!entry?.url) return null
    return new URL(entry.url).pathname.match(/\/work\/([a-z]+)\//)?.[1]
  }
  function share(transition, activation) {
    if (!transition || !activation || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const from = project(activation.from)
    const to = project(activation.entry)
    const back = activation.entry?.index < activation.from?.index
    const id = from && to ? (back ? from : to) : from || to
    if (!id) return
    const frame = document.querySelector('[data-cover="' + id + '"]')
    if (!frame) return
    const box = frame.getBoundingClientRect()
    if (box.bottom <= 0 || box.top >= innerHeight) return

    frame.style.viewTransitionName = 'project-cover'
    transition.finished.finally(() => frame.style.removeProperty('view-transition-name'))
  }
  addEventListener('pageswap', event => share(event.viewTransition, event.activation))
  addEventListener('pagereveal', event => share(event.viewTransition, window.navigation?.activation))
})()

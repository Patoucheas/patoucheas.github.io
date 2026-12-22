(() => {
  const work = document.querySelector('#work')
  const entries = [...work.querySelectorAll('.entry')]
  const controls = work.querySelector('.modes')
  const buttons = [...controls.querySelectorAll('button')]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  // Keep links from the previous single-page portfolio useful.
  function followBookmark() {
    const id = location.hash.slice(1)
    const project = entries.find(entry => entry.dataset.item === id)
    if (project) {
      location.replace(project.querySelector('a').href)
      return
    }
    const aliases = new Map([
      ['about', 'profile'], ['how', 'profile'], ['platform', 'item-intelevents'],
      ['sites', 'item-expotools'], ['side', 'item-tesla'], ['lastset-home', 'item-lastset']
    ])
    if (aliases.has(id)) location.replace('#' + aliases.get(id))
  }
  followBookmark()
  addEventListener('hashchange', followBookmark)

  function setView(mode) {
    if (mode !== 'interfaces') {
      // Only download the photography once someone requests it.
      for (const template of work.querySelectorAll('template')) {
        template.replaceWith(template.content)
      }
    }
    work.dataset.view = mode
    for (const button of buttons) button.setAttribute('aria-pressed', button.dataset.mode === mode)
  }

  let arranging
  function select(mode) {
    const current = work.dataset.view
    if (mode === current) return
    arranging?.skipTransition()
    history.replaceState({ ...history.state, view: mode }, '')
    try { sessionStorage.setItem('workView', mode) } catch { /* Session storage can be disabled. */ }
    if ([mode, current].includes('index') && document.startViewTransition && !reduced.matches) {
      work.classList.add('arranging')
      const animation = document.startViewTransition(() => setView(mode))
      // A second selection can interrupt the snapshot before it's ready.
      animation.ready.catch(() => {})
      arranging = animation
      animation.finished.finally(() => {
        if (animation !== arranging) return
        work.classList.remove('arranging')
        arranging = undefined
      })
    } else {
      setView(mode)
    }
  }

  // The page only shows Interfaces for now. Set this to true to bring back the Covers and Index switch.
  // Returning early also skips the remembered view, so nobody lands on a layout they can't leave.
  const showSwitch = false
  if (!showSwitch) return

  for (const button of buttons) button.addEventListener('click', () => select(button.dataset.mode))
  // Keep Back and case-study links in context. A fresh visit opens on the products.
  const returning = performance.getEntriesByType('navigation')[0]?.type === 'back_forward'
  let initial = returning ? history.state?.view : null
  if (!initial && location.hash === '#work' && document.referrer.startsWith(location.origin + '/work/')) {
    try { initial = sessionStorage.getItem('workView') } catch { /* Default to interfaces. */ }
  }
  if (buttons.some(button => button.dataset.mode === initial)) setView(initial)
  controls.hidden = false
})()

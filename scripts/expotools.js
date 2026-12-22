(() => {
  const switcher = document.querySelector('.markets')
  const galleries = document.querySelectorAll('[data-market]')
  switcher.hidden = false
  for (const button of switcher.children) {
    button.addEventListener('click', () => {
      for (const tab of switcher.children) tab.setAttribute('aria-pressed', tab === button)
      for (const gallery of galleries) gallery.hidden = gallery.dataset.market !== button.dataset.site
    })
  }
})()

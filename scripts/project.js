// Images remain direct links when the native dialog is unavailable.
(() => {
  const images = document.querySelectorAll('[data-zoom]')
  if (!images.length || !window.HTMLDialogElement) return

  const viewer = document.createElement('dialog')
  viewer.className = 'viewer'
  viewer.setAttribute('aria-label', 'Enlarged product image')
  viewer.innerHTML = `
    <div class="viewer-tools">
      <button type="button" class="magnify">Zoom in</button>
      <button type="button" class="close" autofocus>Close <span aria-hidden="true">×</span></button>
    </div>
    <div class="viewport" tabindex="0" role="region" aria-label="Product image">
      <img alt="">
    </div>`
  document.body.append(viewer)
  const image = viewer.querySelector('img')
  const viewport = viewer.querySelector('.viewport')
  const zoom = viewer.querySelector('.magnify')
  function setZoom(value) {
    viewer.classList.toggle('enlarged', value)
    zoom.textContent = value ? 'Fit image' : 'Zoom in'
    viewport.scrollTop = 0
    viewport.scrollLeft = 0
  }

  for (const link of images) {
    link.setAttribute('aria-haspopup', 'dialog')
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      const source = link.querySelector('img')
      image.src = link.href
      image.alt = source.alt
      viewer.classList.toggle('portrait', source.height > source.width && !link.matches('[data-page]'))
      viewer.showModal()
      setZoom(link.matches('[data-page]'))
    })
  }

  viewer.querySelector('.close').addEventListener('click', () => viewer.close())
  zoom.addEventListener('click', () => setZoom(!viewer.classList.contains('enlarged')))
  image.addEventListener('click', () => zoom.click())
  viewer.addEventListener('click', event => {
    if (event.target === viewer || event.target === viewport) viewer.close()
  })
})()

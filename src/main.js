const $ = (selector, scope = document) => scope.querySelector(selector)
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)]

const header = $('[data-header]')
const navToggle = $('[data-nav-toggle]')
const nav = $('[data-nav]')

window.addEventListener('scroll', () => header.classList.toggle('is-scrolled', window.scrollY > 20), { passive: true })
navToggle.addEventListener('click', () => {
  const open = navToggle.getAttribute('aria-expanded') === 'true'
  navToggle.setAttribute('aria-expanded', String(!open))
  nav.classList.toggle('is-open', !open)
})
$$('a', nav).forEach(link => link.addEventListener('click', () => {
  navToggle.setAttribute('aria-expanded', 'false')
  nav.classList.remove('is-open')
}))

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible')
      observer.unobserve(entry.target)
    }
  })
}, { threshold: 0.12 })
$$('.reveal').forEach(el => observer.observe(el))

const grid = $('[data-feature-grid]')
const tiles = $$('.feature-tile', grid)
const detail = $('[data-feature-detail]')
let selectedIndex = 0

const featureTrees = {
  Recon: [
    { label: 'Recon', children: ['Scanner', 'Sniffer'] },
    { label: 'PCAP', children: ['Browse captures', 'Run Zeek analysis'] },
  ],
  Attacks: [
    { label: 'Global', children: ['Deauth', 'Evil Twin', 'Handshaker', 'WiFi Poet', 'Dragon Drain'] },
    { label: 'Phish', children: ['Portal', 'WPA Portal', 'Mimic Networks'] },
    { label: 'Inside', children: ['ARP scan', 'IP.CAM finder'] },
  ],
  Wardrive: [
    { label: 'Start Wardrive', children: ['Wi-Fi observations', 'GPS position', 'Saved records'] },
    { label: 'GPS setup', children: ['Receiver detection', 'Position fix'] },
  ],
  'JanOS app': [
    {
      label: 'All functions',
      children: [
        'WiFi Scan & Attack',
        'Global WiFi',
        'Network Tools',
        'Wardrive',
        'WiFi Sniff & Karma',
        'Deauth Detector',
        'Compromised data',
        'Bluetooth',
        'SubGHz',
        'NFC',
        'Settings',
      ],
    },
  ],
}

function renderFeatureTree(title) {
  const tree = $('[data-detail-tree]', detail)
  tree.replaceChildren(...(featureTrees[title] || []).map((branch, branchIndex) => {
    const group = document.createElement('section')
    group.className = 'tree-branch'
    const heading = document.createElement('h4')
    heading.innerHTML = `<span>${String(branchIndex + 1).padStart(2, '0')}</span>${branch.label}`
    const list = document.createElement('ul')
    branch.children.forEach(item => {
      const row = document.createElement('li')
      row.textContent = item
      list.append(row)
    })
    group.append(heading, list)
    return group
  }))
}

function selectTile(index, open = false) {
  selectedIndex = (index + tiles.length) % tiles.length
  tiles.forEach((tile, i) => {
    const active = i === selectedIndex
    tile.classList.toggle('is-selected', active)
    tile.setAttribute('aria-selected', String(active))
    tile.tabIndex = active ? 0 : -1
  })
  const tile = tiles[selectedIndex]
  $('[data-detail-number]', detail).textContent = String(selectedIndex + 1).padStart(2, '0')
  $('[data-detail-meta]', detail).textContent = tile.dataset.meta
  $('[data-detail-title]', detail).textContent = tile.dataset.title
  $('[data-detail-copy]', detail).textContent = tile.dataset.detail
  renderFeatureTree(tile.dataset.title)
  detail.classList.toggle('is-open', open)
}

tiles.forEach((tile, index) => {
  tile.tabIndex = index === 0 ? 0 : -1
  tile.addEventListener('focus', () => selectTile(index, detail.classList.contains('is-open')))
  tile.addEventListener('click', () => selectTile(index, true))
})
grid.addEventListener('keydown', event => {
  const columns = matchMedia('(max-width: 650px)').matches ? 2 : 4
  let next = selectedIndex
  if (event.key === 'ArrowDown') next = Math.min(selectedIndex + columns, tiles.length - 1)
  if (event.key === 'ArrowUp') next = Math.max(selectedIndex - columns, 0)
  if (event.key === 'ArrowRight' && selectedIndex % columns !== columns - 1 && selectedIndex < tiles.length - 1) next++
  if (event.key === 'ArrowLeft' && selectedIndex % columns !== 0) next--
  if (event.key.startsWith('Arrow')) {
    event.preventDefault()
    selectTile(next, detail.classList.contains('is-open'))
    tiles[selectedIndex].focus()
  } else if (event.key === 'Enter') {
    event.preventDefault(); selectTile(selectedIndex, true)
  } else if (event.key === 'Escape') {
    detail.classList.remove('is-open'); tiles[selectedIndex].focus()
  }
})
$('[data-detail-close]').addEventListener('click', () => detail.classList.remove('is-open'))
renderFeatureTree(tiles[0].dataset.title)
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && detail.classList.contains('is-open')) detail.classList.remove('is-open')
})

const gallery = $('[data-gallery]')
const slides = $$('[data-slide]', gallery)
const dots = $('[data-gallery-dots]', gallery)
const viewport = $('[data-gallery-viewport]', gallery)
const track = $('[data-gallery-track]', gallery)
const previousButton = $('[data-gallery-prev]', gallery)
const nextButton = $('[data-gallery-next]', gallery)
let slideIndex = 0
let currentTranslate = 0
let dragStartX = 0
let dragStartTranslate = 0
let isDragging = false
let dragMoved = false
slides.forEach((_, index) => {
  const dot = document.createElement('button')
  dot.type = 'button'
  dot.setAttribute('aria-label', `Show screen ${index + 1}`)
  dot.addEventListener('click', () => showSlide(index))
  dots.append(dot)
})

function slideOffset(index) {
  const slide = slides[index]
  return viewport.clientWidth / 2 - slide.offsetLeft - slide.offsetWidth / 2
}

function showSlide(index, animate = true) {
  slideIndex = Math.max(0, Math.min(index, slides.length - 1))
  track.classList.toggle('without-transition', !animate)
  currentTranslate = slideOffset(slideIndex)
  track.style.transform = `translate3d(${currentTranslate}px, 0, 0)`
  slides.forEach((slide, i) => {
    const active = i === slideIndex
    slide.classList.toggle('is-active', active)
    slide.setAttribute('aria-hidden', String(!active))
  })
  $$('button', dots).forEach((dot, i) => dot.classList.toggle('is-active', i === slideIndex))
  previousButton.disabled = slideIndex === 0
  nextButton.disabled = slideIndex === slides.length - 1
}

previousButton.addEventListener('click', () => showSlide(slideIndex - 1))
nextButton.addEventListener('click', () => showSlide(slideIndex + 1))
gallery.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showSlide(slideIndex - 1)
  if (event.key === 'ArrowRight') showSlide(slideIndex + 1)
})

slides.forEach((slide, index) => slide.addEventListener('click', () => {
  if (!dragMoved && index !== slideIndex) showSlide(index)
}))

viewport.addEventListener('pointerdown', event => {
  isDragging = true
  dragStartX = event.clientX
  dragStartTranslate = currentTranslate
  dragMoved = false
  track.classList.add('is-dragging')
  viewport.setPointerCapture(event.pointerId)
})

viewport.addEventListener('pointermove', event => {
  if (!isDragging) return
  if (Math.abs(event.clientX - dragStartX) > 6) dragMoved = true
  track.style.transform = `translate3d(${dragStartTranslate + event.clientX - dragStartX}px, 0, 0)`
})

function finishDrag(event) {
  if (!isDragging) return
  const distance = event.clientX - dragStartX
  isDragging = false
  track.classList.remove('is-dragging')
  if (Math.abs(distance) > Math.min(80, viewport.clientWidth * 0.14)) {
    showSlide(slideIndex + (distance < 0 ? 1 : -1))
  } else {
    showSlide(slideIndex)
  }
  setTimeout(() => { dragMoved = false }, 0)
}

viewport.addEventListener('pointerup', finishDrag)
viewport.addEventListener('pointercancel', finishDrag)
window.addEventListener('resize', () => showSlide(slideIndex, false))
showSlide(0, false)

const install = $('[data-install]')
const tabs = $$('[data-install-tab]', install)
const panels = $$('[data-install-panel]', install)
tabs.forEach(tab => tab.addEventListener('click', () => {
  tabs.forEach(item => item.setAttribute('aria-selected', String(item === tab)))
  panels.forEach(panel => {
    const active = panel.dataset.installPanel === tab.dataset.installTab
    panel.hidden = !active
    panel.classList.toggle('is-active', active)
  })
}))

$$('[data-copy]').forEach(button => button.addEventListener('click', async () => {
  const code = $('code', button.parentElement).textContent
  try {
    await navigator.clipboard.writeText(code)
    button.textContent = 'Copied!'
    setTimeout(() => { button.textContent = 'Copy' }, 1600)
  } catch {
    button.textContent = 'Select & copy'
  }
}))

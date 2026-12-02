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
let slideIndex = 0
slides.forEach((_, index) => {
  const dot = document.createElement('button')
  dot.type = 'button'
  dot.setAttribute('aria-label', `Show screen ${index + 1}`)
  dot.addEventListener('click', () => showSlide(index))
  dots.append(dot)
})
function showSlide(index) {
  slideIndex = (index + slides.length) % slides.length
  slides.forEach((slide, i) => slide.classList.toggle('is-active', i === slideIndex))
  $$('button', dots).forEach((dot, i) => dot.classList.toggle('is-active', i === slideIndex))
}
$('[data-gallery-prev]').addEventListener('click', () => showSlide(slideIndex - 1))
$('[data-gallery-next]').addEventListener('click', () => showSlide(slideIndex + 1))
gallery.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showSlide(slideIndex - 1)
  if (event.key === 'ArrowRight') showSlide(slideIndex + 1)
})
showSlide(0)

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

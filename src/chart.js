import {language} from './i18n/locale.js'
import {t as localize} from './i18n/translate.js'
// One SVG for the curves, HTML for text and markers so labels never stretch.
const inks = ['#00877e', '#6366ce', '#9c4d9e']
const sampleInk = '#e65350'
const guides = ['#bf6471', '#bf8115', '#7166b2']
const valid = n => Number.isFinite(n) && n >= 0
const isPoint = p => Array.isArray(p) && valid(p[0]) && valid(p[1])
const last = array => array[array.length - 1]
const numbers={vi:new Intl.NumberFormat('vi-VN',{maximumFractionDigits:3}),en:new Intl.NumberFormat('en-US',{maximumFractionDigits:3})}
const format = n => n > 0 && n < 0.001 ? (language==='en'?'<0.001':'<0,001') :
  n >= 100000 ? n.toExponential(2).replace('.', language==='en'?'.':',') : numbers[language].format(n)
let id = 0

function add(parent, className, text = '', tag = 'div') {
  const el = document.createElement(tag)
  el.className = 'pdchart' + (className ? '-' + className : '')
  el.textContent = localize(text)
  parent.append(el)
  return el
}

function legend(parent, text, color, type) {
  const item = add(parent, 'key')
  add(item, type, '', 'i').style.setProperty('--pdchart-ink', color)
  add(item, 'label', text, 'span')
}

function lowerBound(array, time, key = x => x) {
  let lo = 0, hi = array.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (key(array[mid]) < time) lo = mid + 1
    else hi = mid
  }
  return lo
}

// Keep both concentrations at a vertical jump. Interpolate only along
// the plotted segment when another curve or a measured sample lies between points.
function valuesAt(points, time) {
  const i = lowerBound(points, time, p => p[0])
  if (i === points.length) return []
  const [t1, y1] = points[i]
  if (t1 === time) {
    const next = points[i + 1]
    return next?.[0] === time && next[1] !== y1 ? [y1, next[1]] : [y1]
  }
  if (!i) return []
  const [t0, y0] = points[i - 1]
  return [y0 + (y1 - y0) * ((time - t0) / (t1 - t0))]
}

function yAxis(peak) {
  const target = peak > 0 ? peak / 5 * 1.05 : 1
  const order = 10 ** Math.floor(Math.log10(target))
  const step = order * [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(n => n * order >= target)
  const count = Math.min(5, Math.max(3, Math.ceil(target * 5 / step)))
  return { step, count, top: step * count }
}

export function drawChart(container, { series, samples = [], lines = [], band, hours, title }) {
  container.replaceChildren()
  const figure = add(container, '', '', 'figure')
  const uid = 'pdchart-' + ++id
  const heading = title || 'Nồng độ theo thời gian'
  add(figure, 'title', heading, 'figcaption')
  const data = series.map(({ name, points }, index) => ({
    name, color: inks[index % inks.length],
    points: points.filter(isPoint).sort((a, b) => a[0] - b[0])
  })).filter(s => s.points.length)
  if (!data.length) {
    add(figure, 'notice', 'Chưa có dữ liệu để vẽ biểu đồ.')
    return
  }
  const end = valid(hours) && hours > 0 ? hours : Math.max(1, ...data.map(s => last(s.points)[0]))
  const measured = samples.filter(p => isPoint(p) && p[0] <= end)
  const limits = lines.filter(l => valid(l.y))
  const zone = isPoint(band) && band[1] > band[0]
  const times = new Set(measured.map(p => p[0]))
  const keys = add(figure, 'legend')
  let peak = Math.max(zone ? band[1] : 0, ...measured.map(p => p[1]), ...limits.map(l => l.y))
  data.forEach((s, i) => {
    const atEnd = valuesAt(s.points, end)
    s.points = s.points.filter(p => p[0] <= end)
    if (atEnd.length && last(s.points)?.[0] < end) s.points.push([end, atEnd[0]])
    for (const [time, value] of s.points) {
      times.add(time)
      peak = Math.max(peak, value)
    }
    legend(keys, s.name, s.color, i ? 'dashed' : 'line')
  })
  if (measured.length) legend(keys, 'Mẫu đo', sampleInk, 'point')
  const ticks = [...times].sort((a, b) => a - b)
  if (!ticks.length) return
  const { step, count, top } = yAxis(peak)
  const x = t => t / end * 100, y = v => (1 - v / top) * 100
  const plot = add(figure, 'plot')
  if (format(top).length > 4) plot.style.marginLeft = '60px'
  const grid = add(plot, 'grid')
  grid.setAttribute('aria-hidden', 'true')
  add(grid, 'unit', 'mg/L')
  for (let i = 0; i <= count; i++) {
    const row = add(grid, 'row')
    row.style.top = y(step * i) + '%'
    add(row, 'tick', format(step * i), 'span')
  }
  const divisions = end % 4 === 0 ? 4 : end % 3 === 0 || Number.isInteger(end * 2) ? 3 : 2
  for (let i = 0; i <= divisions; i++) {
    const label = format(end * i / divisions) + (i === divisions ? ' giờ' : '')
    const col = add(grid, 'column', '', 'span')
    col.style.left = i / divisions * 100 + '%'
    add(col, 'tick', label, 'span')
  }
  const refs = add(figure, 'refs')
  if (zone) {
    const area = add(grid, 'zone')
    area.style.top = y(band[1]) + '%'
    area.style.height = y(band[0]) - y(band[1]) + '%'
    legend(refs, 'Đỉnh mục tiêu ' + format(band[0]) + '–' + format(band[1]) + ' mg/L', '#93d6c6', 'swatch')
  }
  limits.forEach(({ name, y: value }, i) => {
    const ink = guides[i % guides.length]
    const guide = add(grid, 'guide')
    guide.style.top = y(value) + '%'
    guide.style.borderColor = ink
    legend(refs, name + ' ' + format(value) + ' mg/L', ink, 'dashed')
  })

  // All interpolated SVG tokens below are internal constants or numbers.
  const paths = data.map(({ points, color }, i) => {
    if (!points.length) return ''
    const d = 'M' + points.map(([t, v]) => x(t).toFixed(4) + ' ' + y(v).toFixed(4)).join('L')
    const area = i ? '' : `<path fill="url(#${uid})" d="${d}V100H${x(points[0][0])}Z"/>`
    return area + `<path d="${d}" fill="none" stroke="${color}" stroke-width="${i ? 2 : 2.4}"
      stroke-dasharray="${i ? '6 5' : 'none'}" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`
  })
  grid.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 100 100" preserveAspectRatio="none">
    <defs><linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#00a893" stop-opacity=".20"/><stop offset="1" stop-color="#00a893" stop-opacity=".015"/>
    </linearGradient></defs>${paths.join('')}</svg>`)
  for (const [time, val] of measured) {
    const dot = add(grid, 'sample')
    dot.style.cssText = `left:${x(time)}%;top:${y(val)}%;background:${sampleInk}`
  }

  const cursor = add(plot, 'cursor')
  const tooltip = add(plot, 'tooltip')
  tooltip.setAttribute('aria-hidden', 'true')
  plot.tabIndex = 0
  plot.setAttribute('role', 'slider')
  plot.setAttribute('aria-label', localize(heading) + localize('. Dùng phím mũi tên để xem nồng độ theo giờ.'))
  plot.setAttribute('aria-valuemin', ticks[0])
  plot.setAttribute('aria-valuemax', last(ticks))
  let current = -1
  function select(index) {
    if (current === index) return
    current = index
    const t = ticks[index]
    const text = [format(t) + ' giờ']
    tooltip.replaceChildren()
    cursor.replaceChildren()
    add(tooltip, 'time', text[0])
    cursor.style.left = x(t) + '%'
    tooltip.style[x(t) < 50 ? 'right' : 'left'] = '0'
    tooltip.style[x(t) < 50 ? 'left' : 'right'] = 'auto'
    function readout(name, values, color) {
      if (!values.length) return
      const value = values.map(format).join(' → ') + ' mg/L'
      text.push(name + ' ' + value)
      const item = add(tooltip, 'reading')
      legend(item, name, color, 'point')
      add(item, 'number', value, 'b')
    }
    data.forEach(({ name, points, color }) => {
      const values = valuesAt(points, t)
      readout(name, values, color)
      for (const val of values) {
        const dot = add(cursor, 'dot')
        dot.style.cssText = `top:${y(val)}%;border-color:${color}`
      }
    })
    measured.forEach(([time, value], i) => {
      if (time === t) readout('Mẫu ' + (i + 1), [value], sampleInk)
    })
    plot.setAttribute('aria-valuenow', t)
    plot.setAttribute('aria-valuetext', text.map(localize).join(', '))
  }
  function show(index) {
    select(Math.min(ticks.length - 1, Math.max(0, index)))
    plot.classList.add('pdchart-active')
  }
  function hide() { plot.classList.remove('pdchart-active') }
  function point(event) {
    const rect = plot.getBoundingClientRect()
    const time = (event.clientX - rect.left) * end / rect.width
    const snap = measured.reduce((best, p) =>
      Math.abs(p[0] - time) < Math.abs(best - time) ? p[0] : best, Infinity)
    const target = Math.abs(snap - time) * rect.width / end <= 5 ? snap : time
    const i = lowerBound(ticks, target)
    show(i > 0 && target - ticks[i - 1] < ticks[i] - target ? i - 1 : i)
  }
  select(0)
  plot.addEventListener('focus', () => show(current))
  plot.addEventListener('blur', hide)
  plot.addEventListener('pointerdown', event => {
    plot.focus({ preventScroll: true })
    point(event)
  })
  plot.addEventListener('pointermove', point)
  plot.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hide() })
  plot.addEventListener('pointercancel', hide)
  plot.addEventListener('keydown', event => {
    if (event.key === 'Escape') return hide()
    const actions = {
      ArrowLeft: current - 1, ArrowDown: current - 1, ArrowRight: current + 1,
      ArrowUp: current + 1, Home: 0, End: ticks.length - 1,
      PageUp: current + 10, PageDown: current - 10
    }
    if (!Object.prototype.hasOwnProperty.call(actions, event.key)) return
    event.preventDefault()
    show(actions[event.key])
  })
}

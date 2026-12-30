// An elastic triangular mesh. Each vertex has a spring to its starting position.
// Only redraw while the pointer or the net is moving.
function stretchMesh(canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  let points, edges, width, height, radius, frame = 0, last = 0, paused = false
  const mouse = { x: 0, y: 0, active: false, strength: 0 }
  const draw = now => {
    frame = 0
    const dt = Math.min(2, Math.max(.2, (now - last) / 16.667))
    last = now
    ctx.clearRect(0, 0, width, height)
    if (paused) return
    mouse.strength += ((mouse.active ? 1 : 0) - mouse.strength) * (1 - Math.exp(-.14 * dt))
    let moving = Math.abs(mouse.strength - Number(mouse.active)) > .01
    for (const p of points) {
      const dx = mouse.x - p.x0, dy = mouse.y - p.y0
      const weight = Math.max(0, 1 - (dx*dx + dy*dy) / (radius*radius)) ** 2
      const pull = weight * .7 * mouse.strength
      const damping = Math.pow(.77, dt)
      p.vx = (p.vx + (p.x0 + dx*pull - p.x)*.055*dt) * damping
      p.vy = (p.vy + (p.y0 + dy*pull - p.y)*.055*dt) * damping
      p.x += p.vx * dt
      p.y += p.vy * dt
      const strain = Math.hypot(p.x - p.x0, p.y - p.y0) / radius
      p.light = Math.min(1, weight * mouse.strength + strain * 2.2)
      moving ||= Math.abs(p.vx) + Math.abs(p.vy) > .024
    }
    ctx.strokeStyle = '#9ad6ff'
    ctx.lineWidth = .85
    for (const [a,b] of edges) {
      const alpha = (a.light + b.light) * .24
      if (alpha < .006) continue
      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.moveTo(a.x,a.y)
      ctx.lineTo(b.x,b.y)
      ctx.stroke()
    }
    ctx.fillStyle = '#d1ebff'
    for (const p of points) {
      if (p.light < .04) continue
      ctx.globalAlpha = .77 * p.light
      ctx.beginPath()
      ctx.arc(p.x,p.y,1 + p.light,0,Math.PI*2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    if (moving) requestDraw()
    else if (!mouse.active) ctx.clearRect(0,0,width,height)
  }
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
    points = []
    edges = []
    const gap = Math.max(43, Math.min(88, width / 20))
    const columns = Math.ceil(width / gap) + 4
    radius = gap * 4
    for (let row = 0; row < height / gap + 3; row++) {
      for (let col = 0; col < columns; col++) {
        const x = (col - 1.5 + (row % 2) * .5 + .17 * Math.sin(row*8+col)) * gap
        const y = (row - 1 + .17 * Math.cos(col*6.72+row)) * gap
        const p = { x0:x, y0:y, x, y, vx:0, vy:0, light:0 }
        const up = points.length - columns
        if (col) edges.push([points.at(-1), p])
        if (row) {
          edges.push([points[up],p])
          if (col && col < columns - 1) edges.push([points[up + (row%2 ? 1 : -1)],p])
        }
        points.push(p)
      }
    }
    requestDraw()
  }
  function leave() { mouse.active = false; requestDraw() }
  window.addEventListener('pointermove', event => {
    if (paused) return
    const bounds = canvas.getBoundingClientRect()
    if (event.clientY < bounds.top || event.clientY > bounds.bottom) return leave()
    mouse.x = event.clientX - bounds.left
    mouse.y = event.clientY - bounds.top
    mouse.active = true
    requestDraw()
  }, { passive: true })
  window.addEventListener('pointerup', event => { if (event.pointerType !== 'mouse') leave() })
  document.documentElement.addEventListener('pointerleave', leave)
  window.addEventListener('blur', leave)
  window.addEventListener('scroll', leave, { passive: true })
  new ResizeObserver(resize).observe(canvas)
  resize()
  return stop => { paused = stop; leave() }
}

const stop=stretchMesh(document.querySelector('canvas'))
const button=document.querySelector('button')
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
function toggle(){ stop(paused);button.textContent=paused?'Resume':'Pause' }
button.onclick=()=>{paused=!paused;toggle()}
toggle()

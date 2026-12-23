// Isometric vault adapted from Aadil Ghani's IsoKit (MIT, licenses/isokit.txt).
// https://github.com/aadilghani1/isokit/blob/be7fb2bc2785ad2fc42ec419339073cc0f7db645/examples/demo/src/figures/fintech/vault-door.tsx
;(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  if (motion.matches || performance.getEntriesByType('navigation')[0]?.type === 'reload') return

  const stage = document.createElement('div')
  stage.id = 'vault-startup'
  stage.setAttribute('aria-hidden', 'true')
  const cos30 = Math.sqrt(3) / 2
  const project = (x, y, z) => [cos30 * (x - y), (x + y) / 2 - z]
  const face = (x, y, z) => `matrix(${cos30} .5 0 1 ${project(x,y,z).join(' ')})`
  const repeat = (count, render) => Array.from({length:count}, (_, i) => render(i)).join('')
  const bolts = [72, 126, 180, 234, 288]
  const around = render => bolts.map((a,i) => `<g transform="rotate(${a})">${render(i)}</g>`).join('')

  // Extrude a rounded rectangle along the vertical axis, keeping the front
  // and top details in their own local coordinate systems.
  function block(x,y,z,w,d,h,r,front,top='',side='') {
    const [left,ly] = project(x,y+d,z+h)
    const [right,ry] = project(x+w,y,z+h)
    const [corner,cy] = project(x+w,y+d,z+h)
    const dx = r * cos30, dy = r / 2
    // The bottom arcs have the same elliptical radii as the projected top.
    const radiusX = dx * Math.SQRT2, radiusY = dy * Math.SQRT2
    const arc = `A${radiusX} ${radiusY} 0 0 0`
    const l = left + 2*dx-radiusX, b = right - 2*dx+radiusX, near = cy-2*dy+radiusY
    const edge = `L${right-dx} ${ry+h+dy} ${arc} ${b} ${ry+h}V${ry}`
    return `<g>
      <path fill="url(#v-steel)" d="M${l} ${ly}v${h} ${arc} ${left+dx} ${ly+h+dy}
        L${corner-dx} ${cy+h-dy} ${arc} ${corner+dx} ${cy+h-dy} ${edge}"/>
      <path fill="#dfe5ed" stroke="none" d="M${corner} ${near}v${h}
        ${arc} ${corner+dx} ${cy+h-dy} ${edge}Z"/>
      <g transform="matrix(${cos30} .5 ${-cos30} .5 ${project(x,y,z+h).join(' ')})">
        <rect width="${w}" height="${d}" rx="${r}" fill="#fff"/>${top}
      </g>
      <g transform="${face(x,y+d,z+h)}">${front}</g>
      <g transform="matrix(${-cos30} .5 0 1 ${right} ${ry})">${side}</g>
    </g>`
  }

  function pin(y,r,h) {
    const ry = r / Math.sqrt(3)
    return `<g transform="translate(0 ${y})" fill="url(#v-pin)">
      <path d="M${-r} 0v${h}a${r} ${ry} 0 0 0 ${2*r} 0V0"/>
      <ellipse rx="${r}" ry="${ry}" fill="white"/>
    </g>`
  }

  const collar = `<g transform="translate(64 56)">
    <circle r="51" fill="url(#v-steel)"/>
    <circle r="47" class="fine"/>
    ${repeat(24, i => `<circle transform="rotate(${i*15})" cx="47" r="1.15" stroke="none" fill="#96a4b6"/>`)}
    <circle r="40.5" fill="url(#v-recess)"/>
    <g clip-path="url(#v-opening)">
      <g transform="translate(26 -26)">
        <circle r="40.5" fill="#d6e2f1"/>
        ${repeat(42,i=>`<g transform="translate(${i%6*12-35} ${Math.floor(i/6)*9-31})" stroke-width=".7">
          <rect width="10" height="7" rx="1" fill="#f1f6fd"/><path d="M4 3.5h2"/>
        </g>`)}
      </g>
    </g>
    <g transform="translate(-4 4)">${around(()=>'<rect x="36" y="-4" width="10" height="8" rx="2" fill="#bcc7d5" class="fine"/>')}</g>
  </g>`
  const wall = `${collar}
    <text x="120" y="16" fill="#53657c" font-size="6.2" font-weight="bold" letter-spacing="1.2">VAULT 01</text>
    <g class="fine">${repeat(6,i=>`<path d="M124 ${70+i*3.4}h38"/>`)}
      <path d="M6 105H162"/>
    </g>`
  const display = `<rect x="4" y="4" width="38" height="22" rx="2.5" fill="#ebf0f6" class="fine"/>
    <text x="7.5" y="10.5" font-size="5.8" fill="#617187">time lock</text>
    ${repeat(5,i=>`<rect class="indicator" x="${7.5+i*6.3}" y="13" rx=".6" width="5" height="3" fill="#253e60" stroke="none"/>`)}
    <text id="v-status" x="7.5" y="23.5" font-size="7.6" fill="#1d3659">locked</text>
    <circle id="v-lamp" cx="8" cy="31" r="2" stroke="none" fill="#d78b52"/>
    <path d="M14 31h26" class="fine"/>`
  const wheel = `<g stroke="#173d70" stroke-width="1.1" fill="#fff">
    ${repeat(4,i=>`<g transform="rotate(${45+i*90})">
      <rect x="3" y="-1.45" width="16" height="2.9" rx="1"/>
      <circle cx="19" r="2.65"/>
    </g>`)}
    <circle r="13.4" stroke-width="3.8" fill="none"/>
    <circle r="13.4" stroke="#f8fbff" stroke-width="1.7" fill="none"/>
    <circle r="5" fill="url(#v-steel)"/><circle r="2.1" fill="#cf895b" stroke="none"/>
  </g>`
  const leaf = `<g transform="translate(-45 0)">
    <g fill="#aab7c9">
      ${repeat(4,i=>`<circle class="depth" data-depth="${i-4}" r="38"/>`)}
    </g>
    <circle r="38" fill="url(#v-steel)"/>
    <circle r="34" class="fine"/><circle r="22" class="fine"/>
    ${around(()=>'<rect x="14.5" y="-4.4" width="23" height="8.8" rx="2.5" fill="#dce3ec" class="fine"/>')}
    ${repeat(2,i=>`<g transform="translate(26 ${i?25:-25})">
      <rect x="0" y="-3.5" width="19" height="7" rx="1.5" fill="#f9fbfe"/>
      <circle cx="4" r="1" fill="#8293a9" stroke="none"/><circle cx="12" r="1" fill="#8293a9" stroke="none"/>
    </g>`)}
    ${around(()=>`<g class="lock-bolt">
      <rect x="24" y="-3.2" width="20" height="6.4" rx="1.7" fill="#aebac9"/>
    </g>`)}
    <g class="depth" data-depth="2">
      ${around(()=>`<g class="lock-bolt">
        <rect x="24" y="-3.2" width="20" height="6.4" rx="1.7" fill="#fff"/>
        <path d="M27 0h12" class="fine"/>
      </g>`)}
    </g>
    ${repeat(24,i=>`<path class="fine" transform="rotate(${i*15})" d="M17.5 0h${i%3?1.5:3}"/>`)}
    <circle r="10" class="fine"/>
    <g id="v-wheel">
      <g class="depth" data-depth="1" opacity=".42">${wheel}</g>
      <g class="depth" data-depth="3">${wheel}</g>
    </g>
  </g>`

  // The platform, safe and door share a single orthographic projection.
  const hinge = project(115,40,64)
  stage.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-124 -124 290 290"
      fill="none" stroke="#7f8fa4" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"
      font-family="Consolas,monospace">
    <defs>
      <linearGradient id="v-steel" x2=".45" y2="1">
        <stop stop-color="#fff"/><stop offset="1" stop-color="#ecf0f6"/>
      </linearGradient>
      <linearGradient id="v-pin">
        <stop stop-color="#b5bfce"/><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#d1dbe7"/>
      </linearGradient>
      <linearGradient id="v-recess" x2=".2" y2="1">
        <stop stop-color="#475f7d"/><stop offset="1" stop-color="#c5d4e6"/>
      </linearGradient>
      <clipPath id="v-opening"><circle r="40.5"/></clipPath>
      <filter id="v-blur" x="-40%" y="-50%" width="180%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
    </defs>
    <rect transform="matrix(${cos30} .5 ${-cos30} .5 0 4)" width="180" height="132"
      rx="11" fill="#183556" opacity=".13" filter="url(#v-blur)" stroke="none"/>
    ${block(0,0,0,180,132,8,10,'',`<rect class="fine" x="8" y="42" width="164" height="82" rx="6"/>
      <path d="M32 40A83 83 0 0 0 115 123" stroke-dasharray=".7 3" stroke-width=".85"/>
      <ellipse id="v-shadow" cx="70" cy="43" rx="33" ry="5" stroke="none" fill="#1c4069" opacity=".14" filter="url(#v-blur)"/>`)}
    ${block(6,6,8,168,30,112,4,wall,
      '<rect class="fine" x="5" y="5" width="158" height="20" rx="3"/>',
      repeat(4,i=>`<path class="fine" d="M5 ${16+24*i}h20"/>`))}
    ${block(126,36,62,46,5,36,2,display)}
    <g transform="translate(${hinge.join(' ')})">
      ${pin(-33,2.6,66)}${pin(-30,5,10)}${pin(20,5,10)}
      <g id="v-leaf">${leaf}</g>
    </g>
  </svg>`

  const parts = selector => [...stage.querySelectorAll(selector)]
  const illustration = stage.querySelector('svg')
  const door = stage.querySelector('#v-leaf')
  const shadow = stage.querySelector('#v-shadow')
  const layers = parts('.depth')
  const locks = parts('.lock-bolt')
  const lights = parts('.indicator')
  const wheels = parts('#v-wheel > g')
  const transform = (node,value) => node.setAttribute('transform',value)
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3-2*x)
  let opened = false

  function draw(ms) {
    if (!opened) {
      // Three overlapping turns keep the combination wheel moving between detents.
      const turn = ease((ms-70)/300)+ease((ms-240)/300)+ease((ms-410)/300)
      for (const wheel of wheels) transform(wheel.firstElementChild,`rotate(${-turn*40})`)
      lights.forEach((light,i)=>{
        const amount = ease((ms-205-i*58)/275)
        const shift = `translate(${-8*amount} 0)`
        transform(locks[i],shift)
        transform(locks[i+bolts.length],shift)
        light.setAttribute('opacity',1-.86*amount)
      })
      if (ms >= 735) {
        opened = true
        stage.querySelector('#v-status').textContent = 'open'
        stage.querySelector('#v-lamp').setAttribute('fill','#12906c')
      }
    }
    // The hinge stays fixed. Rotate the face, thickness and wheel through the
    // same 90 degrees, projecting their depth onto the changing door plane.
    const angle = ease((ms-755)/920)*Math.PI/2
    const c = Math.cos(angle), s = Math.sin(angle)
    transform(door,`matrix(${cos30*(c+s)} ${(c-s)/2} 0 1 0 0)`)
    for (const layer of layers) {
      const depth = Number(layer.dataset.depth)/(c+s)
      transform(layer,`translate(${(s-c)*depth} ${depth})`)
    }
    transform(shadow,`rotate(${-angle*180/Math.PI} 115 40)`)
    // Let the linework dissolve slightly ahead of the backdrop for legible cards.
    if (ms >= 1630) illustration.style.opacity = 1-ease((ms-1630)/280)
    if (ms >= 1710) stage.style.opacity = 1-ease((ms-1710)/330)
  }

  const controls = new AbortController()
  const options = {signal:controls.signal, capture:true}
  let frame, start
  function finish() {
    controls.abort()
    cancelAnimationFrame(frame)
    clearTimeout(fallback)
    stage.remove()
  }
  function animate(now) {
    start ??= now
    if (now-start >= 2040) return finish()
    draw(now-start)
    frame = requestAnimationFrame(animate)
  }
  draw(0)
  // Render the Board underneath. The startup layer never changes its layout.
  const fallback = setTimeout(finish, 3500)
  stage.addEventListener('click', finish, options)
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      event.stopPropagation()
    }
    finish()
  }, options)
  motion.addEventListener('change',finish,options)
  window.addEventListener('load',()=>{frame=requestAnimationFrame(animate)},options)
  document.body.prepend(stage)
})()

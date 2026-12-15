// Chroma-key renderer for the intro shutter video.
// Draws the video onto a full-screen canvas with every green pixel removed,
// so the website shows through the keyed areas. WebGL first (a tiny shader,
// soft edges); falls back to a per-pixel 2D canvas pass when WebGL is absent.

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
  v_uv = a_pos * 0.5 + 0.5;
  v_uv.y = 1.0 - v_uv.y; // v_uv (0,0) = top-left of the canvas
}`

// Key: how much greener a pixel is than its red/blue. The asset's key green
// (0,214,0) gives an excess of ~0.84; the closed shutter blades (~rgb 56,59,56)
// give ~0.01 and stay opaque. softstep 0.04..0.22 blends the blade edges.
const FRAG = `
precision mediump float;
varying vec2 v_uv;
uniform sampler2D u_tex;
uniform vec4 u_uvRect; // cover-crop rect in texture space (x, y, w, h)
void main() {
  vec2 t = u_uvRect.xy + v_uv * u_uvRect.zw;
  vec3 c = texture2D(u_tex, t).rgb;
  float excess = c.g - max(c.r, c.b);
  float keyed = smoothstep(0.04, 0.22, excess);
  gl_FragColor = vec4(c, 1.0 - keyed);
}`

// Source rect that "cover"s the canvas with the video (centered crop).
function coverRect(vw, vh, cw, ch) {
  const scale = Math.max(cw / vw, ch / vh)
  const sw = cw / scale
  const sh = ch / scale
  return { sx: (vw - sw) / 2, sy: (vh - sh) / 2, sw, sh }
}

function compile(gl, type, src) {
  const sh = gl.createShader(type)
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh)
    return null
  }
  return sh
}

function createGL(canvas, video) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: false,
    antialias: false,
  })
  if (!gl) return null

  const vs = compile(gl, gl.VERTEX_SHADER, VERT)
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
  if (!vs || !fs) return null

  const prog = gl.createProgram()
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'a_pos')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

  const tex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

  const uvLoc = gl.getUniformLocation(prog, 'u_uvRect')

  return {
    draw() {
      if (gl.isContextLost()) return false
      const vw = video.videoWidth
      const vh = video.videoHeight
      if (!vw || video.readyState < 2) return true // nothing new to show yet
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video)
      } catch {
        return false
      }
      const r = coverRect(vw, vh, canvas.width, canvas.height)
      gl.uniform4f(uvLoc, r.sx / vw, r.sy / vh, r.sw / vw, r.sh / vh)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      return true
    },
    destroy() {
      const lose = gl.getExtension('WEBGL_lose_context')
      if (lose) lose.loseContext()
    },
  }
}

// No WebGL: per-pixel key on a small internal canvas (<=480px wide).
// The site behind is blurred for most of the intro, so the softer
// result is imperceptible; it keeps the loop cheap on old devices.
function create2D(canvas, video) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  return {
    draw() {
      const vw = video.videoWidth
      const vh = video.videoHeight
      if (!vw || video.readyState < 2) return true
      const w = canvas.width
      const h = canvas.height
      const r = coverRect(vw, vh, w, h)
      ctx.drawImage(video, r.sx, r.sy, r.sw, r.sh, 0, 0, w, h)
      const img = ctx.getImageData(0, 0, w, h)
      const d = img.data
      for (let i = 0; i < d.length; i += 4) {
        const ex = d[i + 1] - Math.max(d[i], d[i + 2])
        if (ex >= 56) d[i + 3] = 0
        else if (ex > 10) d[i + 3] = Math.round(255 - ((ex - 10) / 46) * 255)
      }
      ctx.putImageData(img, 0, 0)
      return true
    },
    destroy() {},
  }
}

/**
 * Returns { draw() -> boolean, resize(), destroy() }.
 * draw() returns false only when the renderer is unusable (caller should
 * abandon the intro); true otherwise.
 */
export function createKeyRenderer(canvas, video) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  const cssW = Math.max(1, canvas.clientWidth)
  const cssH = Math.max(1, canvas.clientHeight)

  let renderer = createGL(canvas, video)
  if (renderer) {
    canvas.width = Math.round(Math.min(cssW * dpr, 1280))
    canvas.height = Math.round((canvas.width * cssH) / cssW)
  } else {
    canvas.width = Math.round(Math.min(cssW, 480))
    canvas.height = Math.round((canvas.width * cssH) / cssW)
    renderer = create2D(canvas, video)
  }

  return {
    draw: () => renderer.draw(),
    resize() {
      const w = Math.max(1, canvas.clientWidth)
      const h = Math.max(1, canvas.clientHeight)
      canvas.width = Math.round(Math.min(w * dpr, 1280))
      canvas.height = Math.round((canvas.width * h) / w)
    },
    destroy: () => renderer.destroy(),
  }
}

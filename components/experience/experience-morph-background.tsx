"use client"

import * as React from "react"
import Image from "next/image"

export interface ExperienceMorphBackgroundProps {
  images: readonly string[]
  activeIndex: number
  reducedMotion?: boolean
  /** Milliseconds of fbm dissolve transition. */
  duration?: number
  /** fbm noise frequency. Higher tears into finer shreds. */
  noiseScale?: number
  /** Width of the dissolve front in threshold units. */
  edge?: number
  /** Opposite-direction parallax drift during dissolve. */
  drift?: number
  /** Dissolve & drift axis (vertical = up/down, horizontal = left/right). */
  axis?: "vertical" | "horizontal"
}

const clampIndex = (i: number, n: number): number => {
  if (n <= 0) return 0
  return Math.min(Math.max(i, 0), n - 1)
}

/** Quintic in-out: starts and ends still, hurries through the middle. */
const easeInOutQuint = (t: number): number => {
  const x = Math.min(Math.max(t, 0), 1)
  return x < 0.5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2
}

const VERT = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`

const FRAG = `
precision highp float;

uniform sampler2D u_from;
uniform sampler2D u_to;
uniform float u_progress;
uniform vec2 u_resolution;
uniform float u_fromAspect;
uniform float u_toAspect;
uniform float u_scale;
uniform float u_direction;
uniform vec2 u_axis;
uniform float u_edge;
uniform float u_drift;

varying vec2 v_uv;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,
    0.366025403784439,
   -0.577350269189626,
    0.024390243902439
  );
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(
    permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0)
  );
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x  = 2.0 * fract(p * C.www) - 1.0;
  vec3 h  = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm(vec2 v) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 5; i++) {
    value += amplitude * snoise(v);
    v *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

vec2 mirror(vec2 uv) {
  return 1.0 - abs(1.0 - mod(uv, 2.0));
}

vec2 coverUV(vec2 uv, float imgAspect) {
  float canvasAspect = u_resolution.x / u_resolution.y;
  vec2 scale = (canvasAspect > imgAspect)
    ? vec2(1.0, imgAspect / canvasAspect)
    : vec2(canvasAspect / imgAspect, 1.0);
  return mirror((uv - 0.5) * scale + 0.5);
}

void main() {
  float adjusted = u_progress * (1.0 + 2.0 * u_edge) - u_edge;
  vec2 dirVec = u_axis * u_direction;

  float noise = fbm(v_uv * u_scale + dirVec * u_progress) * 0.5 + 0.5;
  noise = smoothstep(
    0.0,
    2.0,
    length(texture2D(u_to, coverUV(v_uv, u_toAspect)).rgb) + noise
  );

  float mixFactor = 1.0 - smoothstep(adjusted - u_edge, adjusted + u_edge, noise);

  vec2 fromUV = coverUV(
    v_uv + dirVec * (noise * u_progress * u_drift),
    u_fromAspect
  );
  vec2 toUV = coverUV(
    v_uv + dirVec * (noise * (1.0 - u_progress) * -0.5 * u_drift),
    u_toAspect
  );

  gl_FragColor = mix(texture2D(u_from, fromUV), texture2D(u_to, toUV), mixFactor);
}
`

const compile = (gl: WebGLRenderingContext, type: number, src: string) => {
  const shader = gl.createShader(type)
  if (!shader) throw new Error("could not create shader")
  gl.shaderSource(shader, src)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader)
    gl.deleteShader(shader)
    throw new Error("shader compile failed: " + log)
  }
  return shader
}

const link = (gl: WebGLRenderingContext, vertSrc: string, fragSrc: string) => {
  const vert = compile(gl, gl.VERTEX_SHADER, vertSrc)
  const frag = compile(gl, gl.FRAGMENT_SHADER, fragSrc)
  const program = gl.createProgram()
  if (!program) throw new Error("could not create program")
  gl.attachShader(program, vert)
  gl.attachShader(program, frag)
  gl.linkProgram(program)
  gl.deleteShader(vert)
  gl.deleteShader(frag)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program)
    gl.deleteProgram(program)
    throw new Error("program link failed: " + log)
  }
  return program
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image()
    img.crossOrigin = "anonymous"
    img.decoding = "async"
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("could not load " + src))
    img.src = src
  })

export function ExperienceMorphBackground({
  images,
  activeIndex,
  reducedMotion = false,
  duration = 1200,
  noiseScale = 3.5,
  edge = 0.15,
  drift = 0.5,
  axis = "vertical",
}: ExperienceMorphBackgroundProps) {
  const clampedActive = clampIndex(activeIndex, images.length)

  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const [failed, setFailed] = React.useState(false)
  const [ready, setReady] = React.useState(false)
  const [generation, setGeneration] = React.useState(0)

  const tuningRef = React.useRef({
    duration,
    noiseScale,
    edge,
    drift,
    axis,
    reducedMotion,
  })
  const activeIndexRef = React.useRef(clampedActive)
  const transitionRef = React.useRef<((nextIndex: number) => void) | null>(null)

  React.useLayoutEffect(() => {
    tuningRef.current = { duration, noiseScale, edge, drift, axis, reducedMotion }
  }, [duration, noiseScale, edge, drift, axis, reducedMotion])

  React.useLayoutEffect(() => {
    activeIndexRef.current = clampedActive
    transitionRef.current?.(clampedActive)
  }, [clampedActive])

  const sources = images.join("\n")

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || images.length === 0) return

    const gl =
      canvas.getContext("webgl", { alpha: false, antialias: false }) ??
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null)
    if (!gl) {
      setFailed(true)
      return
    }

    let program: WebGLProgram | null = null
    let buffer: WebGLBuffer | null = null
    const textures: (WebGLTexture | null)[] = images.map(() => null)
    const aspects: number[] = images.map(() => 1)
    let raf = 0
    let disposed = false
    let programReady = false
    let revealed = false

    let from = activeIndexRef.current
    let to = activeIndexRef.current
    let rawProgress = 1
    let startedAt = 0
    let direction = 1

    const uniforms: Record<string, WebGLUniformLocation | null> = {}

    const pick = (i: number) => textures[i] ?? textures.find((t) => t) ?? null

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.round(canvas.clientWidth * dpr)
      const h = Math.round(canvas.clientHeight * dpr)
      if (w === 0 || h === 0) return false
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }
      return true
    }

    const draw = (now: number): boolean => {
      if (disposed || !programReady) return false
      if (canvas.width === 0 || canvas.height === 0) {
        if (!resize()) return false
      }

      const t = tuningRef.current

      if (rawProgress < 1) {
        const span = t.reducedMotion ? 0 : Math.max(t.duration, 1)
        rawProgress =
          span === 0 ? 1 : Math.min(Math.max((now - startedAt) / span, 0), 1)
      }

      const fromTex = pick(from)
      const toTex = pick(to)
      if (!fromTex || !toTex) return false

      const eased = rawProgress >= 1 ? 1 : easeInOutQuint(rawProgress)

      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, fromTex)
      gl.uniform1i(uniforms.from, 0)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, toTex)
      gl.uniform1i(uniforms.to, 1)

      gl.uniform1f(uniforms.progress, eased)
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height)
      gl.uniform1f(uniforms.fromAspect, aspects[from] ?? 1)
      gl.uniform1f(uniforms.toAspect, aspects[to] ?? 1)
      gl.uniform1f(uniforms.scale, t.noiseScale)
      gl.uniform1f(uniforms.direction, direction)
      gl.uniform2f(
        uniforms.axis,
        t.axis === "horizontal" ? 1 : 0,
        t.axis === "horizontal" ? 0 : 1
      )
      gl.uniform1f(uniforms.edge, Math.max(t.edge, 0.001))
      gl.uniform1f(uniforms.drift, t.drift)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

      return rawProgress < 1
    }

    const tick = (now: number) => {
      raf = 0
      if (disposed) return
      if (draw(now)) {
        raf = requestAnimationFrame(tick)
      }
    }

    const scheduleFrame = () => {
      if (disposed || !programReady || raf !== 0) return
      raf = requestAnimationFrame(tick)
    }

    transitionRef.current = (nextIndex: number) => {
      if (disposed) return
      if (nextIndex === to) return

      const now = performance.now()
      const t = tuningRef.current
      const span = t.reducedMotion ? 0 : Math.max(t.duration, 1)

      if (span === 0) {
        from = nextIndex
        to = nextIndex
        rawProgress = 1
        scheduleFrame()
        return
      }

      if (rawProgress < 1) {
        const currentRaw = Math.min(Math.max((now - startedAt) / span, 0), 1)
        if (nextIndex === from) {
          // Seamless reverse mid-dissolve without visual jump
          const prevTo = to
          from = prevTo
          to = nextIndex
          rawProgress = 1 - currentRaw
          startedAt = now - rawProgress * span
          direction = to > from ? 1 : -1
        } else {
          // Jumping to a third image mid-dissolve: anchor from whichever image dominates
          from = currentRaw < 0.5 ? from : to
          to = nextIndex
          rawProgress = 0
          startedAt = now
          direction = to > from ? 1 : -1
        }
      } else {
        from = to
        to = nextIndex
        rawProgress = 0
        startedAt = now
        direction = to > from ? 1 : -1
      }

      scheduleFrame()
    }

    const onLost = (e: Event) => {
      e.preventDefault()
      cancelAnimationFrame(raf)
      raf = 0
      programReady = false
    }
    const onRestored = () => {
      setReady(false)
      setGeneration((g) => g + 1)
    }
    canvas.addEventListener("webglcontextlost", onLost)
    canvas.addEventListener("webglcontextrestored", onRestored)

    const observer = new ResizeObserver(() => {
      if (resize()) scheduleFrame()
    })
    observer.observe(canvas)

    const start = async () => {
      try {
        program = link(gl, VERT, FRAG)
        gl.useProgram(program)

        buffer = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
          gl.STATIC_DRAW
        )
        const loc = gl.getAttribLocation(program, "a_position")
        gl.enableVertexAttribArray(loc)
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

        for (const name of [
          "from",
          "to",
          "progress",
          "resolution",
          "fromAspect",
          "toAspect",
          "scale",
          "direction",
          "axis",
          "edge",
          "drift",
        ]) {
          uniforms[name] = gl.getUniformLocation(program, "u_" + name)
        }

        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
        programReady = true
        resize()

        let refused = 0
        await Promise.all(
          images.map((src, i) =>
            loadImage(src).then(
              (img) => {
                if (disposed) return
                const tex = gl.createTexture()
                gl.bindTexture(gl.TEXTURE_2D, tex)
                gl.texImage2D(
                  gl.TEXTURE_2D,
                  0,
                  gl.RGBA,
                  gl.RGBA,
                  gl.UNSIGNED_BYTE,
                  img
                )
                gl.texParameteri(
                  gl.TEXTURE_2D,
                  gl.TEXTURE_WRAP_S,
                  gl.CLAMP_TO_EDGE
                )
                gl.texParameteri(
                  gl.TEXTURE_2D,
                  gl.TEXTURE_WRAP_T,
                  gl.CLAMP_TO_EDGE
                )
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
                textures[i] = tex
                aspects[i] = img.naturalWidth / Math.max(img.naturalHeight, 1)

                if (!revealed && (i === to || textures[to])) {
                  revealed = true
                  resize()
                  draw(performance.now())
                  setReady(true)
                } else if (i === from || i === to) {
                  scheduleFrame()
                }
              },
              () => {
                refused += 1
                if (disposed) return
                if (refused === images.length) {
                  setFailed(true)
                } else if (!revealed && i === to && pick(to)) {
                  revealed = true
                  resize()
                  draw(performance.now())
                  setReady(true)
                }
              }
            )
          )
        )
      } catch {
        if (!disposed) setFailed(true)
      }
    }
    void start()

    return () => {
      disposed = true
      programReady = false
      transitionRef.current = null
      cancelAnimationFrame(raf)
      observer.disconnect()
      canvas.removeEventListener("webglcontextlost", onLost)
      canvas.removeEventListener("webglcontextrestored", onRestored)
      for (const tex of textures) if (tex) gl.deleteTexture(tex)
      if (buffer) gl.deleteBuffer(buffer)
      if (program) gl.deleteProgram(program)
      textures.fill(null)
    }
    // Images list changes rebuild GPU textures; active index transitions arrive via transitionRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sources, generation])

  const initialImage = images[clampedActive] ?? images[0]

  if (failed) {
    return (
      <>
        {images.map((src, i) => (
          <div
            key={src}
            className="exp-bg-layer"
            style={{ opacity: i === clampedActive ? 1 : 0 }}
          >
            <Image
              src={src}
              alt=""
              fill
              sizes="100vw"
              priority={i === 0}
              className="exp-bg-img"
              draggable={false}
            />
          </div>
        ))}
      </>
    )
  }

  return (
    <>
      {initialImage && !ready ? (
        <div className="exp-bg-layer" style={{ opacity: 1 }}>
          <Image
            src={initialImage}
            alt=""
            fill
            sizes="100vw"
            priority
            className="exp-bg-img"
            draggable={false}
          />
        </div>
      ) : null}
      <canvas
        ref={canvasRef}
        className="exp-bg-canvas"
        style={{ opacity: ready ? 1 : 0 }}
      />
    </>
  )
}

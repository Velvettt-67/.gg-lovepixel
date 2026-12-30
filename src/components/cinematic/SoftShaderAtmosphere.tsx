import React, { useEffect, useRef } from 'react';

interface SoftShaderAtmosphereProps {
  className?: string;
  variant?: 'rose' | 'celestial' | 'dual';
  opacity?: number;
}

export const SoftShaderAtmosphere: React.FC<SoftShaderAtmosphereProps> = ({
  className = '',
  variant = 'dual',
  opacity = 0.55,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { powerPreference: 'low-power', alpha: true });
    if (!gl) return;

    let animId: number | null = null;
    let isVisible = false;
    let isContextLost = false;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Vertex Shader
    const vsSource = `
      attribute vec2 position;
      void main() {
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    // Fragment Shader: Soft organic fluid atmospheric gradients
    const fsSource = `
      precision mediump float;
      uniform vec2 u_resolution;
      uniform float u_time;
      uniform int u_variant;

      void main() {
        vec2 uv = gl_FragCoord.xy / u_resolution.xy;
        
        // Gentle organic fluid coordinates
        float t = u_time * 0.25;
        float wave1 = sin(uv.x * 2.5 + t) * cos(uv.y * 2.0 + t * 0.8);
        float wave2 = cos(uv.y * 3.0 - t * 0.7) * sin(uv.x * 1.8 + t * 0.5);
        float fluid = (wave1 + wave2) * 0.5 + 0.5;

        // LovePixels Warm Winter Parlor Spectrum (zero harsh neon cyan)
        vec3 blushRose = vec3(0.98, 0.89, 0.91);     // soft porcelain blush
        vec3 deepBlush = vec3(0.86, 0.62, 0.69);     // muted dusty rose
        vec3 champagne = vec3(0.95, 0.87, 0.72);     // warm candlelit champagne
        vec3 twilightMauve = vec3(0.32, 0.25, 0.36); // serene winter dusk mauve
        vec3 pearlWhite = vec3(0.99, 0.97, 0.96);    // warm ivory pearl

        vec3 color = pearlWhite;

        if (u_variant == 0) {
          color = mix(blushRose, deepBlush, fluid * 0.55);
        } else if (u_variant == 1) {
          // Warm winter twilight variant (harmonized mauve + soft champagne glow)
          color = mix(twilightMauve, champagne, fluid * 0.42);
        } else {
          // Soft blush & champagne bridge for hero
          vec3 pinkTone = mix(pearlWhite, blushRose, fluid);
          vec3 warmTone = mix(pearlWhite, champagne, 1.0 - fluid);
          color = mix(pinkTone, warmTone, uv.x * 0.6 + sin(t * 0.4) * 0.25);
        }

        float dist = distance(uv, vec2(0.5));
        float alpha = smoothstep(0.85, 0.2, dist) * 0.65;

        gl_FragColor = vec4(color, alpha);
      }
    `;

    const createShader = (glCtx: WebGLRenderingContext, type: number, source: string) => {
      const shader = glCtx.createShader(type);
      if (!shader) return null;
      glCtx.shaderSource(shader, source);
      glCtx.compileShader(shader);
      if (!glCtx.getShaderParameter(shader, glCtx.COMPILE_STATUS)) {
        glCtx.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = createShader(gl, gl.VERTEX_SHADER, vsSource);
    const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }

    gl.useProgram(program);

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posAttr = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(posAttr);
    gl.vertexAttribPointer(posAttr, 2, gl.FLOAT, false, 0, 0);

    const resolutionLoc = gl.getUniformLocation(program, 'u_resolution');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const variantLoc = gl.getUniformLocation(program, 'u_variant');

    const variantVal = variant === 'rose' ? 0 : variant === 'celestial' ? 1 : 2;
    gl.uniform1i(variantLoc, variantVal);

    // Quarter-res smooth atmospheric shader: GPU-bilinear upscaling looks naturally soft
    // with zero expensive CSS blur filter pass over the live WebGL canvas.
    const resize = () => {
      if (!canvas.parentElement || isContextLost) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      const scale = 0.25;
      canvas.width = Math.max(128, Math.floor(rect.width * scale));
      canvas.height = Math.max(128, Math.floor(rect.height * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolutionLoc, canvas.width, canvas.height);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);

    const startTime = performance.now();

    const drawFrame = (time: number) => {
      if (isContextLost) {
        animId = null;
        return;
      }
      const elapsed = prefersReducedMotion ? 0 : (time - startTime) * 0.001;
      gl.uniform1f(timeLoc, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReducedMotion && isVisible && !document.hidden) {
        animId = requestAnimationFrame(drawFrame);
      } else {
        animId = null;
      }
    };

    const stopLoop = () => {
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    const startLoop = () => {
      if (isContextLost) return;
      if (prefersReducedMotion) {
        drawFrame(startTime);
        return;
      }
      if (animId === null && isVisible && !document.hidden) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    if (canvas.parentElement) observer.observe(canvas.parentElement);

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else if (isVisible) startLoop();
    };
    const onContextLost = (e: Event) => {
      e.preventDefault();
      isContextLost = true;
      stopLoop();
    };
    const onContextRestored = () => {
      isContextLost = false;
      resize();
      startLoop();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    if (prefersReducedMotion) {
      drawFrame(startTime);
    }

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      if (positionBuffer) gl.deleteBuffer(positionBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 w-full h-full transition-opacity duration-1000 ${className}`}
      style={{ opacity }}
      aria-hidden="true"
    />
  );
};

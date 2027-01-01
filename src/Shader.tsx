import { useEffect, useRef } from "react";
export function Shader() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!,
      reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const gl = el.getContext("webgl", { alpha: false, antialias: false });
    if (!gl) return;
    const p = gl.createProgram()!;
    function attach(type: number, source: string) {
      const s = gl!.createShader(type)!;
      gl!.shaderSource(s, source);
      gl!.compileShader(s);
      gl!.attachShader(p, s);
      gl!.deleteShader(s);
    }
    attach(
      gl.VERTEX_SHADER,
      "attribute vec2 pos; varying vec2 v;void main(){v=pos*.5+.5;gl_Position=vec4(pos,0.,1.);}",
    );
    attach(
      gl.FRAGMENT_SHADER,
      `precision highp float; varying vec2 v; uniform float t;
  void main(){
   vec2 q=v;float a=t*.32;
   for(int i=1;i<=4;i++){float f=float(i);q+=.15/f*vec2(sin(q.y*4.*f+a),cos(q.x*5.*f-a));}
   float m=smoothstep(.05,1.2,q.x+.2*sin(q.y*6.+a));
   vec3 c=mix(vec3(.027,.147,.13),vec3(.05,.39,.32),m);
   c+=vec3(.18,.14,.01)*smoothstep(.7,1.3,q.y+.18*cos(a+v.x*8.));
   c+=(fract(sin(dot(v,vec2(12.98,78.233)))*43758.5)-.5)*.025;
   gl_FragColor=vec4(c,1.);}`,
    );
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
    gl.useProgram(p);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const pos = gl.getAttribLocation(p, "pos"),
      t = gl.getUniformLocation(p, "t");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    let frame = 0,
      last = -100;
    function draw(now: number) {
      if (now - last > 40) {
        gl!.uniform1f(t, now * 0.001);
        gl!.drawArrays(gl!.TRIANGLES, 0, 3);
        last = now;
      }
      frame = requestAnimationFrame(draw);
    }
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) draw(performance.now());
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      gl.deleteBuffer(buf);
      gl.deleteProgram(p);
    };
  }, []);
  return (
    <canvas
      aria-hidden
      ref={ref}
      width={800}
      height={460}
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}

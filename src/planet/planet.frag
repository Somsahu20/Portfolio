varying vec4 ink;
varying float shape;

void main() {
  vec2 p = abs(gl_PointCoord * 2. - 1.);
  float d = length(p);
  float alpha;
  if (shape > 1.5) {
    alpha = exp(-d*d*6.)*.52 + exp(-d*d*45.)*.46;
  } else {
    if (shape > .5) d = max(max(p.x,p.y),min(p.x,p.y)*3.1);
    float edge = max(fwidth(d)*.48, .08);
    alpha = 1. - smoothstep(.82-edge,.82+edge,d);
  }
  gl_FragColor = vec4(ink.rgb, ink.a*alpha);
}

uniform float longitude, axialSpin, tilt, opening, travel, gaze, aspect, diameter;
varying vec4 ink;
varying float shape;

void main() {
  float radius = position.z;
  float phase = position.x + longitude + axialSpin;
  float latitude = position.y;
  float size;
  vec2 xy;
  shape = 0.;
  if (radius == 0.) {
    // Rotate a latitude grid, then project its visible hemisphere.
    float lat = cos(latitude);
    vec3 p = vec3(lat*sin(phase),sin(latitude),lat*cos(phase));
    float pitch = .34 + opening;
    vec3 normal = vec3(p.x, p.y*cos(pitch) - p.z*sin(pitch), p.z*cos(pitch) + p.y*sin(pitch));
    xy = normal.xy;
    float facing = normal.z;
    vec3 sun = normalize(vec3(-.45 + gaze*.22, .88, .21+travel*.36));
    float light = smoothstep(-.54, .96, dot(normal,sun));
    float fringe = pow(1.-max(0., facing), 3.);
    float power = min(1., light + fringe*.25);
    vec3 tint = mix(vec3(.49,.39,1.), vec3(.77,.79,1.), light);
    tint = mix(tint, vec3(.98,.99,1.), smoothstep(.71,1., power));
    ink = vec4(tint, (.23 + power*.77) * smoothstep(0.,.16,facing));
    size = diameter * (.00285 + power*.00405) * (.68+.42*max(0.,facing));
    // A few larger highlights take the form of tiny plus signs.
    if (mod(floor(position.x*427.+latitude*293.), 13.) < 1. && light>.46) {
      shape = 1.;
      size *= 1.95;
    }
  } else {
    // The back half of each orbit disappears behind the sphere.
    phase = position.x + longitude * (latitude > 0. ? .72 : .25);
    xy = radius * vec2(cos(phase), -sin(phase)*opening);
    float visible = sin(phase) < 0. && length(xy) < 1. ? 0. : 1.;
    float bright = radius > 1.44 && radius < 1.48 ? 1. : .58;
    ink = vec4(mix(vec3(.54,.51,1.),vec3(.85,.77,1.),bright), bright*visible);
    size = diameter * (.00165 + .00355*bright);
    if (latitude == 1.) {
      shape = 2.;
      size = diameter * .17;
      ink = vec4(.47,.59,1.,visible);
    } else if (latitude == 2.) {
      size = diameter * .017;
      ink = vec4(.94,.97,1.,visible);
    }
  }
  float c = cos(tilt), s = sin(tilt);
  xy = mat2(c,s,-s,c) * xy;
  gl_Position = vec4(xy / vec2(1.36*aspect,1.36), 0., 1.);
  gl_PointSize = max(1.35, size + 1.);
}

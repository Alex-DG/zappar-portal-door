const vertexShader = `
varying vec2 vUv;

void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const fragmentShader = `
uniform float uTime;
uniform sampler2D uTexture;

uniform float uOpacity;
uniform float uFactor1;
uniform float uFactor2;
uniform float uFactor3;
uniform float uFactor4;
uniform float uFactor5;

varying vec2 vUv;

void main() {
    vec2 cp = uFactor1 + uFactor2 * vUv;
    float cl = length(cp);
    vec2 uv = vUv + (cp / cl) * cos(cl * uFactor3 - uTime * uFactor4) * uFactor5;
    vec3 col = texture2D(uTexture, uv).xyz;
    gl_FragColor = vec4(col, uOpacity);
}
`

class RipplesMaterial extends THREE.ShaderMaterial {
  constructor(texture) {
    super({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: {value: 0.0},
        uTexture: {value: texture},
        uFactor1: {value: -2},
        uFactor2: {value: 4},
        uFactor3: {value: 6.0},
        uFactor4: {value: 4.0},
        uFactor5: {value: 0.15},
        uOpacity: {value: 0.35},
      },
      transparent: true,
    })
  }
}

export default RipplesMaterial

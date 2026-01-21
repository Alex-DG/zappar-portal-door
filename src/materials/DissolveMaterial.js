export const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const fragmentShader = `
  uniform sampler2D uMap;
  uniform float uDissolve;
  uniform float uEdge;

  uniform vec3  uAmbientColor;
  uniform float uAmbientIntensity;

  varying vec2 vUv;

  // Simple linear -> sRGB
  vec3 linearToSRGB(vec3 c) {
    return pow(c, vec3(1.0 / 2.2));
  }

  void main() {
    vec4 tex = texture2D(uMap, vUv);

    // top-to-bottom dissolve (inverted Y)
    float a = smoothstep(uDissolve - uEdge, uDissolve + uEdge, 1.0 - vUv.y);

    float outAlpha = tex.a * a;
    if (outAlpha < 0.01) discard;

    vec3 ambient = uAmbientColor * uAmbientIntensity;
    vec3 lit = tex.rgb * ambient;

    lit = linearToSRGB(lit);

    gl_FragColor = vec4(lit, outAlpha);
  }
`

class DissolveMaterial extends THREE.ShaderMaterial {
  constructor(options = {}) {
    const ambientColor = new THREE.Color(options.ambientLightColor ?? '#ffffff')

    super({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,  // nicer for sky / big transparent surfaces
      side: THREE.BackSide,
      uniforms: {
        uMap: {value: null},
        uDissolve: {value: options.dissolve ?? 0},
        uEdge: {value: options.edge ?? 0.1},
        uAmbientColor: {value: ambientColor},
        uAmbientIntensity: {value: options.ambientLightIntensity ?? 1.0},
      },
    })
  }

  setMap(tex) {
    this.uniforms.uMap.value = tex
  }

  setDissolve(v) {
    this.uniforms.uDissolve.value = v
  }

  setEdge(v) {
    this.uniforms.uEdge.value = v
  }

  setAmbient(color, intensity) {
    this.uniforms.uAmbientColor.value.set(color)
    this.uniforms.uAmbientIntensity.value = intensity
  }
}

export default DissolveMaterial

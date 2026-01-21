const vertexShader = `
uniform float uPixelRatio;
uniform float uSize;
uniform float uTime;

attribute float aScale;

void main()
{
    float time = uTime * 0.001;
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    modelPosition.y += sin(time + position.x * 100.0) * aScale * 0.2 - 0.5;
    modelPosition.x += sin(time + position.y * 2.0) * aScale * 0.2 - 0.5;

    vec4 viewPosition = viewMatrix * modelPosition;

    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = uSize * aScale * uPixelRatio;
    gl_PointSize *= (1.0 / -viewPosition.z);
}
`

const fragmentShader = `
uniform float uTime;
uniform float uBlinkReciprocal;  // Reciprocal of uBlink
uniform vec3 uColor;

const float PI = 3.1415926535897932384626433832795;

void main() 
{
    float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
    float strength = 0.05 / distanceToCenter - 0.1;
    float power = sin(uTime * uBlinkReciprocal * PI) * strength;

    gl_FragColor = vec4(uColor, power);
}
`

class FirefliesMaterial extends THREE.ShaderMaterial {
  constructor() {
    super({
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uSize: { value: 200 },
        uTime: { value: 0 },
        uBlinkReciprocal: { value: 1.0 / 3000 },  // Reciprocal of uBlink
        uColor: { value: new THREE.Color('#a0ff00') },
      },
      vertexShader,
      fragmentShader,
    })
  }
}

export default FirefliesMaterial

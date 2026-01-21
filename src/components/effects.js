import RipplesMaterial from '../materials/RipplesMaterial'
import FirefliesMaterial from '../materials/FirefliesMaterial'
import DissolveMaterial from '../materials/DissolveMaterial'


export const verticalDissolveComponent = {
    schema: {
        duration: { type: 'number', default: 3500 },
        edge: { type: 'number', default: 0.1 },
        ambientLightColor: { type: 'color', default: '#ffffff' },
        ambientLightIntensity: { type: 'number', default: 1.0 },
        buttonId: { type: 'string', default: 'dissolve-btn' },
    },

    init() {
        this.setupMaterial = this.setupMaterial.bind(this)
        this.onClick = this.onClick.bind(this)

        // animation state
        this.isAnimating = false
        this.startTime = null
        this.isDissolved = false

        this.from = 0  // Dissolve value at the start (0 or 1, or something in-between)
        this.to = 0  // Target dissolve value (0 or 1)

        this.material = null

        // Dissolve button
        this.btn = document.getElementById(this.data.buttonId)
        this.btn.addEventListener('click', this.onClick)

        this.setupMaterial()
    },

    remove() {
        if (this.btn && this.onClick) this.btn.removeEventListener('click', this.onClick)
    },

    updateButtonState({ off = true } = {}) {
        this.btn.disabled = off
        this.btn.style.opacity = off ? '0.25' : '1'
    },

    onClick() {
        if (!this.material) return

        this.updateButtonState({ off: true })

        this.from = this.material.uniforms.uDissolve.value
        this.to = this.isDissolved ? 0 : 1

        this.isAnimating = true
        this.startTime = performance.now()  // Set start immediately
    },

    async loadTexture(url) {
        const textureLoader = new THREE.TextureLoader()
        const texture = await textureLoader.loadAsync(url)
        return texture
    },

    async setupMaterial() {
        const mesh = this.el.getObject3D('mesh')
        if (!mesh) return

        const mat = new DissolveMaterial({
            dissolve: 0,
            edge: this.data.edge,
            ambientLightColor: this.data.ambientLightColor,
            ambientLightIntensity: this.data.ambientLightIntensity,
        })

        mesh.material = mat
        this.material = mat

        try {
            const srcAttr = this.el.getAttribute('src')
            const skyboxImg = document.querySelector(srcAttr)
            const tex = await this.loadTexture(skyboxImg.src)

            this.material.setMap(tex)
        } catch (e) {
            console.warn('[vertical-dissolve] Could not load texture', e)
        }
    },

    tick() {
        if (!this.isAnimating || !this.material) return

        const now = performance.now()
        const progress = Math.min(1, (now - this.startTime) / this.data.duration)  // Animation progress
        const value = THREE.MathUtils.lerp(this.from, this.to, progress)  // Actual dissolve value set

        this.material.setDissolve(value)

        if (progress === 1) {
            this.isAnimating = false
            this.isDissolved = (this.to === 1)
            this.updateButtonState({ off: false })
        }
    },
}

export const ripplesComponent = {
    init() {
        const textureLoader = new THREE.TextureLoader()
        textureLoader.load('/images/normal-map.png', (texture) => {
            const geometry = new THREE.PlaneGeometry(2.30, 4.55)
            const material = new RipplesMaterial(texture)

            const mesh = new THREE.Mesh(geometry, material)
            mesh.position.set(0, 2.25, 0)

            this.el.object3D.add(mesh)

            this.material = material
            this.startTime = performance.now()
        })
    },

    tick() {
        if (!this.material) return

        // Calculate elapsed time since component initialization
        const elapsedTime = (performance.now() - this.startTime) * 0.001  // Convert to seconds
        this.material.uniforms.uTime.value = elapsedTime

        const newOpacity = 0.3 + 0.1 * Math.sin(elapsedTime)
        this.material.uniforms.uOpacity.value = newOpacity
    },
}

export const fireFliesComponent = {
    schema: {
        count: { default: 500 },
        rangeWidth: { default: 3 },
        rangeHeight: { default: 3 },
    },

    init() {
        const { count, rangeWidth, rangeHeight } = this.data

        this.firefliesMaterial = new FirefliesMaterial()

        const firefliesGeometry = new THREE.BufferGeometry()
        const positionArray = new Float32Array(count * 3)
        const scaleArray = new Float32Array(count)

        for (let i = 0; i < count; i++) {
            positionArray.set(
                [
                    THREE.MathUtils.randFloat(-rangeWidth, rangeWidth),
                    THREE.MathUtils.randFloat(0, 8),
                    THREE.MathUtils.randFloat(-rangeWidth, rangeWidth),
                ],
                i * 3
            )

            scaleArray[i] = Math.random()
        }

        firefliesGeometry.setAttribute('position', new THREE.BufferAttribute(positionArray, 3))
        firefliesGeometry.setAttribute('aScale', new THREE.BufferAttribute(scaleArray, 1))

        const points = new THREE.Points(firefliesGeometry, this.firefliesMaterial)

        this.el.object3D.add(points)
    },

    tick(time) {
        if (this.firefliesMaterial) {
            this.firefliesMaterial.uniforms.uTime.value = time
        }
    },
}

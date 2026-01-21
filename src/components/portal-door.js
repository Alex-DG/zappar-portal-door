
/**
 * Places a portal door where the placement indicator has been tapped
 */
export const tapPlaceDoorComponent = {
    init() {
        this.fireflies = document.getElementById('fireflies')
        this.groundHider = document.getElementById('ground-hider')
        this.portalContent = document.getElementById('portal-content')

        this.updatePlacementMode = this.updatePlacementMode.bind(this)

        this.textEl = document.getElementById('tap-text')
        this.placementEl = document.getElementById('placement-indicator')
        this.el.addEventListener('click', this.updatePlacementMode)
    },
    placePortal() {
        // Text - smooth text opacity animation
        this.textEl.setAttribute('animation__fadeoutText', {
            property: 'text.opacity',
            to: 0,
            dur: 500,
            easing: 'linear',
        })

        // Cursor - smooth cursor opacity animation
        this.placementEl.setAttribute('animation__fadeoutCursor', {
            property: 'material.opacity',
            to: 0,
            dur: 501,
            easing: 'linear',
        })
        this.placementEl.addEventListener('animationcomplete__fadeoutCursor', () => {
            // 1) Move ground-hider to the door spawn
            const spawnPos = this.el.object3D.position.clone()
            this.groundHider.setAttribute('position', spawnPos)

            // 2) Position portal content just below the ground-hider
            this.portalContent.setAttribute('position', {
                x: spawnPos.x,
                y: -7.5,
                z: spawnPos.z,
            })

            // 3) Animate portalContent rising up through the hider
            this.portalContent.setAttribute('animation__reveal', {
                property: 'position',
                to: `${spawnPos.x} ${spawnPos.y + 0.2} ${spawnPos.z}`,
                dur: 6000,
                delay: 250,
                easing: 'easeOutQuad',
            })

            // 4. After it finishes rising, open the door
            this.portalContent.addEventListener('animationcomplete__reveal', () => {
                this.textEl.remove()
                this.groundHider.remove()  // remove ground hidder not needed anymore

                this.fireflies.setAttribute('fireflies', '')  // add fireflies when the door is ready!
                const door = document.getElementById('portal-door')
                door.emit('open')

                this.el.remove()
            }, { once: true })

        })
    },
    updatePlacementMode() {
        const instantTracker = document.getElementById('instant-group')
        instantTracker.setAttribute(
            'zappar-instant',
            'placement-mode: false'
        )

        this.placePortal()
    },
    remove() {
        this.el.removeEventListener('click', this.updatePlacementMode)
    },
}

/**
 * Manage the door mesh opening and closing on tap
 */
export const doorComponent = {
    schema: {
        duration: { type: 'number', default: 1000 },  // Duration of the opening/closing animation in milliseconds
        targetRotation: { default: 2.8 },
    },
    init() {
        this.isOpen = false
        this.isDoorReached = false

        this.lastTime = null  // Last timestamp when the animation was updated
        this.targetRotation = 0  // Target rotation in radians
        this.currentRotation = 0  // Current rotation, which will be interpolated

        this.handleDoorState = this.handleDoorState.bind(this)
        this.setupDoorMeshRotation = this.setupDoorMeshRotation.bind(this)

        this.el.addEventListener('click', this.handleDoorState)
        this.el.addEventListener('model-loaded', this.setupDoorMeshRotation)
        this.el.addEventListener('open', this.handleDoorState)
        this.el.addEventListener('close', this.handleDoorState)
    },
    setupDoorMeshRotation() {
        const mesh = this.el?.getObject3D('mesh')
        if (!mesh) return

        mesh.traverse((child) => {
            if (child.name === 'polySurface175_Door_0') {
                this.door = child
                this.currentRotation = this.door.rotation.y  // Initialize door rotation
            }
        })
    },
    handleDoorState() {

        if (this.isOpen) {
            this.targetRotation = 0  // Target rotation for closed state
        } else {
            this.targetRotation = this.data.targetRotation  // Target rotation for open state
        }

        this.isOpen = !this.isOpen
        this.lastTime = null  // Reset lastTime for the animation tick
    },
    tick(time) {
        if (!this.door || this.targetRotation === this.currentRotation) return

        if (!this.lastTime) {
            this.lastTime = time
            return
        }

        const delta = time - this.lastTime
        this.lastTime = time

        // Calculate the step based on the time delta and the desired duration
        const step = delta / this.data.duration

        if (this.isOpen) {
            this.currentRotation +=
                step * (this.targetRotation - this.currentRotation)
        } else {
            this.currentRotation +=
                step * (this.targetRotation - this.currentRotation)
        }

        // Apply the interpolated rotation
        this.door.rotation.y = this.currentRotation

        // Snap rotation to target when close enough to avoid overshooting
        if (Math.abs(this.currentRotation - this.targetRotation) < 0.01) {
            this.currentRotation = this.targetRotation
            this.door.rotation.y = this.targetRotation
        }
    },
}

/**
 * Detect when the AR camera passes through the portal door
 */
export const portalCameraComponent = {
    schema: {
        triggerEnter: { default: 2.0 },  // enter when you go below
    },

    init() {
        this.inside = false

        this.camera = this.el

        this.hiderWalls = document.getElementById('hider-walls')  // Hider wall boxes
        this.door = document.getElementById('portal-door')  // Door model
        this.ripples = document.getElementById('ripples')  // Ripples - plane with custom shader material
        this.fireflies = document.getElementById('fireflies')  // Particles system

        this.camPos = new THREE.Vector3()
        this.doorPos = new THREE.Vector3()
        this.doorNormal = new THREE.Vector3(0, 0, 1)  // Default, will be set each frame
    },

    tick() {
        if (this.inside) return

        const { triggerEnter } = this.data

        this.camera.object3D.getWorldPosition(this.camPos)
        this.door.object3D.getWorldPosition(this.doorPos)

        // Get door's world direction (normal)
        this.door.object3D.getWorldDirection(this.doorNormal)
        // Vector from door to camera
        const doorToCam = new THREE.Vector3().subVectors(this.camPos, this.doorPos)
        // Signed distance from the door plane
        const signedDist = doorToCam.dot(this.doorNormal)

        // Crossing the door from outside to inside
        if (signedDist < 0 && Math.abs(signedDist) < triggerEnter) {
            this.inside = true

            // Remove portal elements
            this.hiderWalls.remove()
            this.door.remove()
            this.ripples.remove()
            this.fireflies.remove()
        }
    },
}
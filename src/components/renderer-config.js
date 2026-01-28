// Fix renderer="colorManagement: true" not working with UARDK
export const rendererConfigComponent = {
  init() {
    this.el.addEventListener('loaded', () => {
      console.log('Scene is ready - update renderer settings')

      const renderer = this.el.renderer
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.2
    })
  },
}

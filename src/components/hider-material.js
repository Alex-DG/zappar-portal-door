export const hiderMaterialComponent = {
    init() {
        // Get the Three.js mesh
        const mesh = this.el.getObject3D('mesh');
        if (mesh) {
            mesh.material.colorWrite = false;
        }
    }
}
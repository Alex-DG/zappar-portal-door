import './style.css'

// Custom Hider Materials
import { hiderMaterialComponent } from './components/hider-material'
AFRAME.registerComponent('hider-material', hiderMaterialComponent)

// Renderer
import { rendererConfigComponent } from './components/renderer-config'
AFRAME.registerComponent('renderer-config', rendererConfigComponent)

import { verticalDissolveComponent, ripplesComponent, fireFliesComponent } from './components/effects'
AFRAME.registerComponent('ripples', ripplesComponent)
AFRAME.registerComponent('fireflies', fireFliesComponent)
AFRAME.registerComponent('vertical-dissolve', verticalDissolveComponent)

// Portal Door
import { tapPlaceDoorComponent, doorComponent, portalCameraComponent } from './components/portal-door'
AFRAME.registerComponent('tap-place-door', tapPlaceDoorComponent)
AFRAME.registerComponent('door', doorComponent)
AFRAME.registerComponent('portal-camera', portalCameraComponent)



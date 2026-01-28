# Zappar Universal AR SDK - WebAR Portal Door

## Description

- Place an AR door that opens your reality to a different world.
- This project showcases how to convert an 8th Wall Cloud Editor project to the Zappar Universal AR SDK using A-Frame.
- [8th Wall Migration Guide](https://www.8thwall.com/docs/migration/)
- [Zappar Universal AR SDK + A-Frame Template](https://github.com/Alex-DG/zappar-aframe-template)
  
<img width="300" height="300" alt="Portal_Door-QR_Code" src="https://github.com/user-attachments/assets/830be93e-1745-4fc0-9599-67713305c7cc" />

<a href="https://vimeo.com/1154153310" target="_blank">
 <img src="https://vumbnail.com/1154153310_large.jpg" alt="Watch the video" width="600" />
</a>
<br/>
<a href="https://vimeo.com/1154153310" target="_blank">Play Video</a>

## Setup

```bash
# Install dependencies
yarn install

# Run development server
yarn dev

# Build for production
yarn build
```

## Project Structure

```
.
├── public/                     # Static assets served by Vite
│   ├── images/                 # Texture images (skybox, indicators)
│   └── models/                 # 3D models (GLB files)
├── index.html                  # Entry point: defines A-Frame scene & loads Zappar dependencies
└── src/
    ├── components/
    │   ├── effects.js         # Visual effects (dissolve, door ripples, fireflies)
    │   ├── hider-material.js  # Material that hides objects behind it
    │   └── portal-door.js     # Door logic and camera interaction
    ├── materials/             # Custom shader materials         
    │   ├── DissolveMaterial.js
    │   ├── FirefliesMaterial.js
    │   └── RipplesMaterial.js
    ├── main.js                # JS Entry point, registers components
    └── style.css              # Global styles
```

## Components

### Portal Logic (`src/components/portal-door.js`)
- **tap-place-door**: Handles the placement of the portal door on user tap. Manages the transition sequence: fading text/cursor -> moving hider -> rising portal content -> opening door.
- **door**: Manages the door mesh opening and closing animation on tap or event trigger.
- **portal-camera**: Detects when the camera crosses the portal threshold to enter the "other world" and hides the portal elements accordingly.

### Visual Effects (`src/components/effects.js`)
- **vertical-dissolve**: Manages a vertical dissolve shader effect on the skybox, triggered by a UI button.
- **ripples-effect**: Creates a ripple visual effect using a custom shader material.
- **fireflies**: Generates a particle system of fireflies with random movement and scaling.

### Utilities (`src/components/hider-material.js`)
- **hider-material**: A utility component that sets `colorWrite: false` on a mesh material. This creates an "invisible cloak" effect, allowing objects inside the portal to be revealed only through the door opening while occluding the background.

## Migration Note: 8th Wall Cloud Editor (A-Frame) → Zappar Universal AR SDK (A-Frame)

### Camera
- **Camera Configuration**: zappar-camera is required on your scene's camera.
- **Positioning**: The Zappar camera's local position is controlled by the tracking system. Instead of moving the camera, you must adjust the scale and position of your scene elements (e.g., resizing the portal door) to fit the view.
- **Clipping Planes**: The camera's `far` clipping plane is not easily adjustable. Deep elements like skyboxes may need their radius reduced to ensure they remain within the visible range.

### Rendering
- **Renderer Configuration**: renderer-config component is required to make it work the renderer="colorManagement: true"  usually working with the <a-scene> element in a-frame. This parameter is used to enable color management, important for achieving color accuracy.

### Instant World Tracking
- **Initialization**: Zappar generally requires an anchor point to initialize world tracking. In this project I took advantage of this logic to hook to the camera motion, the indicator used to place the door and use the `tap-place-door` component to toggle off the placement mode on the instant world tracking.
- **Scene Hierarchy**: All 3D content to be world-tracked must be nested within a `zappar-instant` group entity. Consequently, the entire portal structure was moved inside this parent group.

### Components
- **xrextras-hider-material**: Replaced with a custom `hider-material` component to achieve the same occlusion effect (invisible cloak).

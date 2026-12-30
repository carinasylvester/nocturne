# NOCTURNE

[View the live site](https://carinasylvester.github.io/nocturne/)

An independent fragrance house imagined for the screen. Four unisex eaux de parfum move from velvet and candlelight through wet stone and sunlit linen to the cold reflection of steel.

![After Hours on a desktop display](docs/desktop.jpg)

## Run locally

Use Node.js 22.12+ and npm. From the directory containing this README, run

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. No environment variables, API keys, external fonts or backend are required.

## Explore the collection

| Fragrance | Opening | Heart | Drydown |
| --- | --- | --- | --- |
| After Hours | Black tea | Tobacco leaf, labdanum | Amber, sandalwood |
| Petrichor | Bergamot | Mineral accord, violet leaf | Oakmoss, vetiver |
| Solstice | Fig leaf | Neroli, coconut milk | Iris, sandalwood |
| Static | Juniper, aldehydes | Ozone, metallic accords | White musk |

<p>
<img src="docs/mobile.jpg" width="30%" alt="After Hours mobile composition">
<img src="docs/sun.jpg" width="30%" alt="Solstice in afternoon light">
<img src="docs/detail.jpg" width="30%" alt="Solstice base notes and sizes">
</p>

Drag the bottle horizontally for a full turn. Tap the bottle or select **Rotate bottle** to turn it in steps. When the bottle has keyboard focus, use the left and right arrow keys, Home for the front and End for the back. Swipe away from the bottle, scroll vertically or use the circular arrows to change fragrances.

![After Hours rotated in the hero](docs/rotate.jpg)

 Open **Discover fragrance** to explore the three stages on skin and choose a size. **Menu → Find your fragrance** opens a three-question discovery flow. A majority determines the recommendation, with the desired drydown deciding a three-way tie.

![The house and its packaging](docs/house.jpg)

## Engineering

- React and TypeScript manage the collection, native modal dialog, questionnaire and bag. Edit the compositions, quiz and USD prices in `src/data.ts`.
- GSAP ScrollTrigger maps a sticky viewport to four scenes. The responsive layout changes the crop and moves the typography beneath the bottle on portrait screens. Reduced-motion preferences disable the entrance, parallax, drift and animated transitions.
- The hero progressively loads Three.js. A rounded glass mesh uses photographic textures, view-dependent GLSL highlights, a projected shadow and a clean background plate. The front uses the original campaign still. The side and rear surfaces are inferred from it, and the cylindrical cap retains its photographed lighting. This is an art-directed approximation of refraction. Without WebGL 2 the original still remains visible.
- The bag persists product IDs, sizes and quantities in local storage where available. Checkout is a simulation. Use fictional details. Delivery fields are discarded, and there is no payment, order service or tracking.

![Petrichor campaign](docs/rain.jpg)

## Verify and deploy

GitHub Actions builds and publishes `dist/` on every push to `main`. Keep the Pages source set to **GitHub Actions**. The workflow can also be run manually from the Actions tab.


```sh
npm run check
npm run build
npm run preview
```

Open the preview address over HTTP. Check all four scenes, switch note levels, try the quiz, rotate the bottle, add two sizes, reload, change quantities and complete a demo order. The bag should empty on confirmation.

Publish the contents of `dist/` to any static host. For a Git-connected deployment, select the directory containing `package.json` as the project root, use `npm run build` and set the publish directory to `dist`. Relative asset URLs support subdirectories. No route rewrites are needed.

## Art and credits

NOCTURNE is a fictional portfolio project. The wordmark treatment, packaging concept, copy, interface icons and procedural bottle were developed for this project. Campaign stills, the ingredient grid and atelier image were generated with OpenAI image generation and compressed to WebP. Screenshots were captured in Chrome.

[Cormorant Garamond](https://github.com/CatharsisFonts/Cormorant) and [Manrope](https://github.com/sharanda/manrope) are served locally through Fontsource under the SIL Open Font License. Runtime libraries include [React](https://react.dev/), [GSAP](https://gsap.com/) and [Three.js](https://threejs.org/).

# Som Sahu · Portfolio

Open this folder in VS Code. In the integrated terminal, run `npm run dev` and open the local address Vite prints. Saving a change in VS Code updates the open tab. On a new machine, install a current Node.js LTS release and run `npm ci` once first.

## Your first edit

1. Open `src/content.js` and change the sentence in `profile.intro`. Save it and watch the text in the browser change.
2. Add a new tool to `profile.skills`. Check the scrolling band above Projects, the About section and the terminal’s `skills` command. All three share this list. Add the matching SVG in `public/skills/` using a lowercase filename without spaces. For unusual names such as C++, add a filename mapping in `src/SkillsBand.jsx`.
3. Try the animation values in `src/main.jsx`. Change the intro's `stagger` from `.09` to `.25`, refresh, and watch the delay between elements grow.

## Feature another project

Put a landscape image in `public/` (about 1000 × 550 pixels works well). Add another object inside the `projects` array in `src/content.js`. Keep a comma between objects.

```js
{
  title: 'My next project',
  description: 'Describe who uses it and what problem it solves.',
  question: 'What makes this project interesting?',
  flow: ['First step.', 'Second step.', 'Outcome.'],
  stack: ['TypeScript', 'React'],
  image: '/next-project.webp',
  url: 'https://github.com/Somsahu20/your-repository',
},
```

The leading slash in the image path points to the public folder. The first object is shown first. Project text is curated locally. GitHub changes do not rewrite it automatically.

Use the next arrow to see the new item, then type `projects` in the site terminal. The counter, buttons and terminal read the same project array. In `Projects.jsx`, the expression `(current + by + projects.length) % projects.length` wraps around so Previous works even on the first project.

## How the pieces fit

| File | What to look for |
| --- | --- |
| `src/main.jsx` | Page sections, navigation, sound button placement and the two modes. Use #terminal for direct access and type exit to return. GSAP’s ScrollTrigger links the thin progress line to the scrollbar. |
| `src/style.css` | Type, colors and hero placement. Try editing `--accent`. |
| `src/sections.css`, `src/mobile.css` | Project and terminal layouts, phone breakpoints and reduced motion. |
| `src/Journey.jsx` | Change the steps in content.js. Each curve joins the middle of two rows. ScrollTrigger moves the stroke dash offset from 1000 to 0 to reveal the line. |
| `src/experience.css` | Card depth, the process path, interests and terminal mode. |
| `src/Universe.jsx` | Renders two layers of stars once per resize. Two GSAP quickTo functions steer the soft spotlight using the pointer or touch location. |
| `src/Reveal.jsx` | SplitText groups words into responsive lines. ScrollTrigger animates each word. A temporary CSS overlay swaps one glyph without rewriting the original text. |
| `src/space.css`, `public/rocket.svg` | Particle lighting, spotlight shape, cursor artwork and reduced-motion styling. |
| `src/Terminal.jsx` | A form passes the input to a list of known commands. Arrow keys recall previous entries. No system shell is involved. |
| `src/InterestMark.jsx` | The small illustrations behind the five interest commands. |
| `src/Sound.jsx` | Web Audio oscillators play a soft chord when you press the waveform. |
| `src/planet/Planet.jsx` | A horizontal drag changes the angle. GSAP blends the cursor, scroll and rotation values before drawing. Arrow keys work when the planet is focused. |
| `src/planet/renderPlanet.js` | Builds the latitude grid, rings and moon as a single Three.js Points object. Adjust rows to change the dot spacing. |
| `src/planet/planet.vert`, `src/planet/planet.frag` | The vertex shader projects the points, hides the rear hemisphere and sets lighting. The fragment shader draws dots, plus signs and the satellite glow. |
| `src/Loading.jsx` | The first visit in a tab shows a progress counter. It waits at 90% for the planet and fonts, then reveals the page at 100%. A timeout prevents a failed asset from trapping the visitor. |
| `src/Navigation.jsx`, `src/navigation.css` | A full-screen dialog uses one reversible GSAP timeline for the panel, links, planet and contact strip. |

## Skills band

`src/SkillsBand.jsx` measures one row of skills, then moves the strip by exactly that distance before repeating. It pauses on hover or keyboard focus. Drag or use the arrow keys to move through the icons. Reduced motion turns off automatic movement. Change `--band-color` in `src/skills-band.css` to recolor the strip.

The [official FastAPI icon](https://github.com/fastapi/fastapi/blob/master/docs/en/docs/img/icon-white.svg) is recolored black to match the band. AWS and .NET use [Simple Icons 13.21.0](https://github.com/simple-icons/simple-icons/tree/13.21.0/icons), and C# uses [11.15.0](https://github.com/simple-icons/simple-icons/blob/11.15.0/icons/csharp.svg). The other monochrome SVG icons come from [Simple Icons 15.0.0](https://github.com/simple-icons/simple-icons/tree/15.0.0/icons). Brand marks belong to their respective owners.

## Update Work

Edit `jobs`, `education` and `certification` in `src/content.js` to update both `#work` and the terminal's `work` command. The orbit uses the skills band icons except Hugging Face. Drag horizontally or focus the orbit and use the arrow keys to rotate it.

## Preview the entrance

Open the local URL in a fresh browser tab to see the first-load counter. A normal refresh in the same tab skips the sequence. The direct terminal link also skips it. Press Escape to close the site menu.

## Check an update

Run `npm run build` to create `dist/`, then `npm run preview` to inspect that production build. The 3D renderer loads separately. Vite may report a size warning for it. Edit the source files, since every build recreates `dist/`.

Before publishing, check the wording and contact details in `src/content.js`, including the project descriptions. A local preview is visible only on your machine.

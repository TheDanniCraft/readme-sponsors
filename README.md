# Sponsors in README

Writes the current sponsors of a [TheDanniCraft](https://github.com/TheDanniCraft) project into its README. The sponsors come from [donate.thedannicraft.de](https://donate.thedannicraft.de).

It is made for my own projects and is not on the GitHub Marketplace.

It changes only what stands between the marks, and only commits when something changed.

## Setup

1. Put the marks where the sponsors should appear. You can use one pair or both.

   ```html
   <!-- portal:top:start -->
   <!-- portal:top:end -->
   ```

   ```html
   <!-- portal:sponsors:start -->
   <!-- portal:sponsors:end -->
   ```

   `top` is the one logo that can be [bought for a month](https://donate.thedannicraft.de/top). `sponsors` shows all sponsors, each with a link.

2. Add `.github/workflows/sponsors.yml`:

   ```yaml
   name: Sponsors
   on:
     schedule:
       - cron: "10 */6 * * *"
     workflow_dispatch:
   permissions:
     contents: write
   jobs:
     readme:
       runs-on: ubuntu-latest
       steps:
         - uses: TheDanniCraft/readme-sponsors@v1
           with:
             project: activity-log
   ```

## Inputs

| Name | Default | What it does |
| --- | --- | --- |
| `project` | required | The id of the project on the donation page |
| `file` | `README.md` | The file with the marks |
| `style` | none | An own look for the pictures, see below |
| `css` | none | Own CSS for the pictures, up to 500 characters |
| `token` | the token of the workflow | Needs to be allowed to write to the default branch, or to open pull requests |
| `pull-request` | `false` | `true` opens a pull request instead of writing to the branch |
| `labels` | none | Labels for the pull request, separated by commas |
| `message` | `📝 Update sponsors in README` | The commit message |
| `url` | `https://donate.thedannicraft.de` | Address of the donation page |

The output `changed` is `true` if something was written.

## Own look

Without `style` and `css`, the pictures look as always. With them, they can match the rest of your README:

```yaml
with:
  project: activity-log
  style: |
    background: #74ddd0, #ffcb2e, #ff93c4
    border: #ffffff
    text: #140c13
    rotate: -8, 6, -4, 9
    size: 1.5
  css: |
    .face { filter: drop-shadow(0 2px 1px #0006) }
```

| Name | What it does |
| --- | --- |
| `background` | Color of a circle or card without a logo |
| `border` | Color of a thick border. Without it, there is none around the circles |
| `text` | Color of the letter, the name on a card and the plus |
| `rotate` | Tilt in degrees, -10 to 10 |
| `radius` | Corners of the card of the top place, 0 to 60 |
| `size` | 0.5 to 2 |
| `titles` | `false` hides the names of the tiers |

Colors and `rotate` can be lists with up to 12 values. The pictures take turns, so neighbours look different.

CSS can use these classes: `.person`, `.face`, `.letter`, `.name`, `.card`, `.join` and `.plus`. Fonts and images from other websites don't load in a README.

## License

[MIT](LICENSE)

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
| `token` | the token of the workflow | Needs to be allowed to write to the default branch, or to open pull requests |
| `pull-request` | `false` | `true` opens a pull request instead of writing to the branch |
| `labels` | none | Labels for the pull request, separated by commas |
| `message` | `📝 Update sponsors in README` | The commit message |
| `url` | `https://donate.thedannicraft.de` | Address of the donation page |

The output `changed` is `true` if something was written.

## License

[MIT](LICENSE)

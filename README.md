# Portfolio

Two ways in, same content:

- `/` shows terminal mode by default (type `help`; `exit` switches to the plain site). The plain site has a switch in the corner to go back. The choice is kept in a `mode` cookie, so `/` serves whichever one you last picked.
- `/notes` lists the notes, grouped by section

Project pages live at `/work/<slug>` and writing at `/notes/<slug>`.

```bash
npm install
npm run dev
```

| What | File |
|------|------|
| Bio, photo, projects, experience, hackathons, education, links | `content/site.ts` |
| Project write-ups | `content/details.ts` |
| Notes, one Markdown file each (`sections` and `order` in the frontmatter set where it's listed) | `content/notes/*.mdx` |
| Note diagrams (SVG) | `public/notes/` |
| Simple site styles | `app/globals.css` |
| Terminal: commands / shell / styles | `components/terminal/` |

Photo: put yours in `public/` and point `site.photo` at it (it's a placeholder for now).

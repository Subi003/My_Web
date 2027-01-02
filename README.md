# Sudhanshu Bhardwaj — Portfolio

A personal portfolio with three design themes, a live GitHub repository catalog, and a protected project admin panel.

## Live website

Visit https://subi003.github.io/My_Web/.

## Project catalog

The public Projects section loads visible repositories from a secure API. Public repositories are shown by default. Private repositories are discovered and listed only inside Admin, and stay hidden from website visitors until you explicitly publish their summary. The repository token and full README content remain in the server-side Worker.

New repositories are discovered automatically during a 15-minute sync, or immediately using **Sync repositories** in Admin. Each project can be hidden or shown, featured, assigned a sort priority, given a custom HTTPS link, or shown without a link.

## Admin and API setup

Open [admin.html](https://subi003.github.io/My_Web/admin.html). The initial credentials are **admin / admin**; the first sign-in requires setting a new password of at least 12 characters.

The private-repository API is a Cloudflare Worker. Follow [worker/README.md](worker/README.md) to deploy it, configure its KV namespace and secrets, then set its URL in api-config.js. Do not commit a GitHub token or put it in browser JavaScript. GitHub Pages is public, so private project descriptions should only be published when you choose **Show on website**.

## README video drafts

The admin can read a repository README and create a short animated WebM overview in the browser. Review the generated video before sharing it. Video creation is local to the browser tab and does not upload source files to a video service.

## Themes

The **Theme** button cycles Editorial, AI Studio, and Neo-brutalist. AI Studio is the default.

## Main files

- index.html — portfolio website
- project-catalog.js — loads the public project catalog
- admin.html, admin.js, admin.css — project management screen
- video-generator.js — README-based WebM video creation
- worker/src/index.js — private repository API, admin authentication, and scheduled sync
- project-filters.js — project search and category filters


## Contact inquiries

The contact page prepares an email in the visitor's mail application. Visitors can optionally include a budget and timeline, preview or copy the message, and explicitly save, restore, or delete a draft in their browser's local storage. Drafts are only saved when the visitor chooses **Save draft on this device**.


## Printable work brief

Open [Work brief](work-brief.html) to select skills, projects, current focus, and contact information. The brief can be printed or saved as PDF using the browser print dialog, or downloaded as plain text.


## Project planner

The [project planner](project-planner.html) helps visitors outline an outcome, deliverables, timeline, and constraints. The resulting brief can be copied or downloaded for use in the contact form. Entries are kept in the current page and are not submitted automatically.


## Interface review checklist

The [interface review checklist](interface-review.html) covers structure, interaction, layout, and interface states. Reviewers can record observations, explicitly save or restore progress on their device, and export a text report.


## Case study presentation

Use **Present case study** on the case study page to review the challenge, solution, process and impact as slides. Navigate with the arrow keys or the on-screen controls.


## Portfolio guide

The [portfolio guide](portfolio-guide.html) provides searchable links to projects, resources, collaboration pages, and updates.


## Theme preview

Compare the three portfolio styles on [Theme preview](theme-preview.html) and save a preferred theme on the current device.


## Case study quiz

The [OpsPilot AI quiz](case-quiz.html) offers four questions with scoring and explanations based on the case study.


The case study quiz now tracks answered questions and lets readers retry only missed questions or reset the full quiz.


The case study quiz offers optional answer shuffling and a downloadable text report after scoring.


## Project sharing

Use **Share project** on a catalog card to copy a direct link. Opening it filters the catalog to that project. A selectable link is provided when clipboard access is unavailable.


## Glossary

The [portfolio glossary](glossary.html) defines common project and design terms and supports searching and printing.


The glossary includes an alphabetical index and direct links to individual terms.


Glossary search results can be downloaded as a plain-text file using **Download visible terms**.


Glossary term anchors and the alphabetical index work without JavaScript. When JavaScript is available, readers can copy a link to any term.


Case study terminology links directly to glossary definitions, which link back to the case study.


Project comparison now displays selected projects in a side-by-side table with a text download and clear-selection control.


Use **Share comparison** in the comparison dialog to copy a link that preselects the same projects in the catalog.


Project comparisons include a differences-only toggle and a print layout.


The comparison selection tray lists selected projects and lets you remove them individually. Keyboard focus stays on the project checkbox after selection.


Use **Export filtered projects** to download all catalog results matching the current filters, including results on other pages.


Catalog pagination includes a page selector and the range of results currently displayed.


Catalog sort order and page size are saved on the current device. Use **Reset display** to restore the defaults.


Press Enter in catalog search to keep up to five recent searches for the current browser session. Use **Clear recent searches** to remove them.


Catalog search highlights matching text in project titles and descriptions.


The catalog can be filtered by programming language. **Reset filters** clears the language selection.


The catalog also supports filtering by topic. Topic counts show the number of public projects carrying each tag.


Filter catalog projects by their listed status. Status counts cover the public catalog, and **Reset filters** clears the selection.


Active catalog filters appear as removable chips. Remove a search, language, topic, status, or favorites filter individually.


Use **Share filters** to copy a link that restores catalog search, language, topic, and status selections. Personal favorites are not included.


## Catalog tests

With Node.js installed, run `node --test tests/*.test.cjs` from the repository root. The tests cover language, topic and status filters, shared links, pagination, and display preferences using a lightweight DOM fixture.


The catalog test suite also checks text exports, recent search history, comparison selection, and removable filter chips.


Project comparisons can also be downloaded as a Markdown table. Formatter tests run with `node --test tests/*.test.cjs`.


Run `npm test` to execute the automated catalog test suite. Search highlighting tests cover literal punctuation and Unicode text.


When catalog filters return no projects, **Clear all filters** restores the catalog. The empty state distinguishes an empty catalog from a filtered result.


The catalog retains saved results when a live refresh fails and offers a retry action. Loader response validation is covered by the test suite.


Use **Refresh catalog** to request the latest projects. The catalog shows the last successful update time for the current session.


GitHub Actions runs `npm test` on pushes and pull requests. Integration tests check catalog script ordering and glossary anchor links.


Catalog edge-case tests cover malformed links and cache entries, search-history limits, pagination boundaries, and Markdown escaping.


Filtered catalog exports support plain text and JSON. JSON includes the listed project name, description, language, topics, status, and link.


Filtered catalog downloads also support Markdown tables.


Filtered catalog exports also support CSV with quoted fields and standard column headings.


The comparison dialog also downloads selected projects as CSV.


The catalog remembers your export format with the display preferences. **Reset display** restores text export.


Catalog sorting now supports names in either direction and oldest or newest updates. Projects without update dates appear last in date sorts.


Catalog sorting also groups projects by language or status, with unlisted values last.


Use **Select page for comparison** to select the currently displayed projects. Once selected, the button deselects that page while preserving selections on other pages.


Comparison selections are retained for the current browser session. Shared comparison links take precedence when opened.

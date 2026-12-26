# The Linux Handbook — Quarto book

1. Install Quarto from https://quarto.org/docs/get-started/ and Git.
2. Open this folder in VS Code or a terminal.
3. Run `quarto preview` to preview locally.
4. Run `quarto render` to generate the book in `docs/`.
5. Create a public GitHub repository named LinuxLab and upload the project files, including the generated docs directory. In GitHub Settings > Pages, choose Deploy from a branch, main, /docs, then Save.
6. After edits, render again and commit/push the updated files.

Cron and Anacron are now covered in Chapter 10. Code examples are displayed rather than executed during rendering. The Quarto renderer was not available in the creation environment, so local preview is required before publishing.

The Bash material is now consolidated into `chapters/bash-scripting.qmd`, with three main sections and a nested table of contents.

## Process Management and Task Scheduling

Chapter 10 is now expanded into an English-language chapter covering process creation through Cron and Anacron. The interactive exercises use local JavaScript and CSS; they run entirely in the browser without executing Linux commands. The Quarto project preserves its original book structure. A standalone HTML chapter preview is included in `preview/Process_Management_Chapter.html` (Pandoc-generated, not a Quarto render). Open it in a browser without installing Quarto. For the full Quarto book, run quarto preview from this directory. Other planned chapters are still placeholders.

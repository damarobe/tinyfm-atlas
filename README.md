# TinyFM Atlas

An interactive companion to *Tiny Foundation Models on Device: A Survey of Compression, Inference, and Deployment Under Resource Constraints*.

## Preview

Open `site/index.html` in a modern browser. All scripts and data are local. External publication links require a connection. Alternatively run `python -m http.server 8000 --directory site` and open http://localhost:8000.

## GitHub Pages

1. Create an empty repository such as `damarobe/tinyfm-atlas`. Use the unpacked folder containing this README as the repository root. Include the hidden `.github` folder.
2. Push the files to `main`. In **Settings → Pages**, choose **GitHub Actions** as the source. If the first run started before Pages was enabled, rerun the workflow from Actions.
3. The workflow tests the atlas and publishes only `site/`. Open the URL reported by the deployment. For the suggested name it is https://damarobe.github.io/tinyfm-atlas/.
4. Every study, term, table, passage and figure has a shareable hash URL. For example, append `#study/Laskaridis2024890`, `#term/Quantization`, `#table/26` or `#fig/4`. Table route indices are zero-based. Figure numbers are one-based.

For a new empty remote, run these commands inside the unzipped directory after creating the repository.

```sh
git init -b main
git add .
git commit -m "Publish TinyFM review atlas"
git remote add origin https://github.com/damarobe/tinyfm-atlas.git
git push -u origin main
```

## Contents and provenance

- 146 BibTeX entries, including 75 cited keys in 315 manuscript citation groups and 71 additional records. Background references are included. There is no separate included-study register.
- 309 concepts and 38 tables. Cross-links combine survey text, exact citation keys and rule-based matches. Automatic tags require human review. Sections labeled as context can discuss multiple techniques. Source links and numeric excerpts are taken from the supplied data without external verification.
- 66 figures in eight sections. See [the figure guide](FIGURES.md). Interactive marks use browser tooltips and internal links. The Methods page offers data exports. Search with / then Enter.
- Quantitative comparisons in views 19–32 measure metadata retrieval. They do not measure TFM performance. View 60 collects the study-specific numbers and the qualitative survey matrix. Read the Methods page before reusing data.
- The package omits the original TeX and BibTeX files. The public data contains extracted manuscript passages, tables, publication metadata and selected abstract excerpts. Review distribution rights for that material before publishing. The bundled D3 license is in site/NOTICE.txt.


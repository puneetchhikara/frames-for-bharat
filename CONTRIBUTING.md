# Running Frames for Bharat

Use Node 22+ and Python 3.10+ with no additional dependencies. Run `npm start` in this folder. Open http://127.0.0.1:8641/ to test the gallery and the local development download. Restart after edits. Only the local development server exposes /local-zip/. GitHub Pages receives only _site/.

## Publish an update

1. Keep the GitHub origin set to this repository. Check your public profile and use a GitHub noreply address for commits.
2. Update the manifest version and run `npm run build`. Check README.md and catalog.json. For a new animated thumbnail add media/NNN-slug.gif before building.
3. Run `npm run package -- 001-chandramouli` with the appropriate cartridge ID. Test the numbered ZIP offline. Check credits, rights, metadata and previews.
4. Commit the source and generated catalog and README, then push main. Keep dist/ and _site/ out of main.
5. Publish the numbered ZIP through GitHub Releases with a tag matching the filename without .zip, targeting the corresponding main commit. Verify the download.
6. Deploy only the contents of _site/ to the root of gh-pages. The site uses GitHub Pages branch deployment. Never include ZIPs in this branch.

An optional GitHub Actions template lives in scripts/release.yml.example. To switch to Actions, configure Pages for GitHub Actions, move the template to .github/workflows/release.yml with workflow permissions and run the workflow instead of steps 5 and 6.

## Add a cartridge

Create wallpapers/002-name/ using the first manifest as the schema. Keep the three-digit number unique and the slug stable. List runtime files explicitly. Use local relative URLs and a 16:9 preview.webp under 150,000 bytes. Add the HTML comment `<!-- browser-tools -->` before the end of the body. The web build injects the shared toolbar there. The Effects button expects a hidden nav for controls. Omit that element if there are no settings.

For a normal cartridge omit inlineImage. Chandramouli uses this optional field to embed the WebP into assets/source.js when packaging for file URLs, so pixel reads work offline. Run the source through the development server. A future desktop player should serve each cartridge from an isolated local origin with network and native privileges disabled. The package root contains manifest.json and LivelyInfo.json. The original Wallpaper Engine properties in project.json are optional.

Run the build before each commit. The gallery enables search starting at two entries. Publish one new version per workflow run. Keep large originals and screen recordings outside Git. Track total Pages size and traffic as the archive grows. The web demo still transfers the artwork when opened.

## Privacy and publishing

No license is granted here for third-party reuse of artwork. Confirm distribution rights and choose code and artwork terms before public release. Do not use private account names in manifests, captures or commit metadata. Chandramouli uses the viewer's local clock. Turn off the clock for screenshots. Browser preferences stay on the viewer's device.

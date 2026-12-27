EXECUTOR — ANATOMY OF A DREADNOUGHT
Static website / December 2026

PREVIEW
Extract the entire ZIP into a folder. Open index.html in a browser, or serve the folder with any static web server (e.g. python -m http.server 8000, then visit http://localhost:8000). All assets are local; no CDN or third-party scripts.

PUBLISH
Upload all files and folders to your static web host, preserving the structure. index.html is the landing page and download.html is the dedicated release page.

CONNECT THE DOWNLOAD
Edit config.js. Set downloadUrl to downloads/Executor.blend after placing the real release file in the downloads folder, or a direct downloadable HTTPS URL. Set downloadFilename, packageSize, and the confirmed compatible blenderVersion. The actual .blend was not supplied in Releases.zip, so the site does not pretend to download a model. A direct external URL must serve the file as an attachment for consistent immediate downloads. Use a storage provider/CDN that permits large files if necessary.

SUPPORT
Set coffeeUrl in config.js to your public Buy Me a Coffee profile link. The support button is separate from the download and inactive until configured. Contributions are optional, not purchases or charitable donations.

DOWNLOAD COUNTER
No fake client-side global count is shown. A true global count requires a server endpoint or download host analytics (e.g. count successful requests for the download file). No analytics/tracking service has been connected. Configure one before showing a public total.

PRIVACY
The email joke is client-side only. There is no form submission, local storage or network request containing input. On the third character, the value is cleared and the entire input is removed. The mobile warning does not prevent the actual download.

ASSETS
Only the supplied Releases.zip renders are used: all 240 sequential animation frames and all 12 gallery images. Transparent rotation frames are optimized to 1600 px wide WebP; galleries retain their original pixel dimensions in high-quality WebP, with separate thumbnails and metadata copied where available. Original source PNGs remain in your supplied archive. Procedural CSS stars and the vector brand symbol are decorative UI, not outside photos.

STATS
The geometry counts in the build story are earlier release-preparation estimates, explicitly labeled as such. Re-audit the final Blender package before updating final counts and compatibility.

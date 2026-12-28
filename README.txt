EXECUTOR — ANATOMY OF A DREADNOUGHT
Complete website / release 6 — final polish

PUBLISH
1. In GitHub Desktop, Fetch origin and Pull origin if available (preserves your GitHub-generated CNAME custom domain file).
2. Extract this ZIP into G:\Blender\Executor\Executor, replacing existing files. Do not delete the existing folder, .git, or CNAME. The package intentionally excludes CNAME and .git.
3. Review changes, commit to main, and Push origin. Check the GitHub Pages deployment in Actions.
4. Test https://ssd3d.net/ after DNS and HTTPS setup, or your existing GitHub Pages URL.

CONFIGURATION
config.js points to SSD_Release.zip (GitHub release tag Download), the public release API and https://buymeacoffee.com/ssd3d. The 299 MB Blender ZIP remains hosted separately as a GitHub release asset; it is not included here. The support link also works without JavaScript. The count is GitHub's asset download count, not button clicks. API errors display an unavailable message or a labeled last checked count. The email joke never submits or stores the input.

ASSETS AND MOBILE
All 240 desktop frames, 240 optimized mobile frames, 12 full gallery renders and 12 thumbnails are included. Mobile uses two image elements, non-sticky layout and manual rotation plus scroll controls; gallery content is static HTML. The desktop canvas system is retained. The existing custom domain and release are not modified by this archive.

FINAL POLISH
Desktop orbit now fits the available screen height, without overlapping the title or controls. Decoded frame cache reduced from up to 48 to at most 14, with at most three concurrent requests, no background sweep of all 240 frames, bounded retry and no new frame requests while the orbit is off-screen. Mobile retains the normal document flow, static stars, two image buffers and manual rotation. Gallery opens with a thumbnail while the full-size render loads. The release count uses a one-minute per-tab cache of real API responses. All 504 image assets are byte-identical to release 5.

VALIDATION
All 504 WebP images decoded and matched the prior ZIP byte for byte; local paths, IDs, anchors and JavaScript syntax checked. Chromium simulations at 1440x900, 1280x600, 390x844, 320x568 and 768x1024 passed orbit endpoint, gallery filter and dialog navigation, counter, support URL, download acknowledgment/email joke, correct download target and mobile warning checks. No horizontal document overflow or JS runtime errors in these runs. Static markup exposes the gallery and support link without JS. Tests used embedded representative frame assets, thumbnail gallery previews, mocked API responses and intercepted download navigation because URL navigation is restricted in the testing environment. Physical iPhone Safari, real network performance, full-size gallery loading over the network, live API, DNS, Stripe and actual file transfer are not verified. Geometry estimates and Blender version notes remain unchanged.

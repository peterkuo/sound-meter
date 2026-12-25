# Sound meter

[Open Sound meter](https://peterkuo.github.io/sound-meter/) · [Standalone HTML](https://peterkuo.github.io/sound-meter/offline.html) · [Browse all apps](https://peterkuo.github.io/webApps/)

Browser tabs check for a newer release each time you open or reload the page. Installed apps keep a separate cached version. Use **? → Check for updates and install** inside the installed app to upgrade it. The new version takes effect on the next launch. Clearing site data removes the installed copy. Save the offline HTML first to keep this version. Saved files never update themselves.

Estimate changes in ambient sound on an iPhone, iPad, Android phone or tablet, or a desktop browser. No account or server-side processing.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/sound-meter/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Using the meter

Press **Start** and allow microphone access. Keep the microphone unobstructed and compare sounds using the same device, position and input settings. The needle and large digits follow the current level. **Average** uses sound energy over active time. **Max** retains the highest smoothed reading.

**Pause** releases the microphone and holds the results. **Resume** continues the session. **↺** clears all readings, including while running. Keep the page visible. Locking the screen or switching apps can interrupt the session. If permission is blocked, enable the microphone in your browser and system settings, then try again.

## What the numbers mean

The reading is an **estimate**. A browser supplies digital microphone samples without a known acoustic reference. Sensitivity, gain control, processing and clipping vary across devices. The meter requests raw mono input, but the browser may apply processing anyway.

The model uses 100 + 10 log10(mean square) + adjustment, with 100 dB as an assumed reference at unit RMS. A 250 ms exponential smoother acts on power for the current and maximum values. The average weights sampled power by active duration. The dial spans 20–120 dB. Colors are visual landmarks only. Values below 20 display as <20. Extended digital silence triggers a signal warning.

Use **? → Adjust reading** to add the difference from a reference meter at a steady level (±30 dB). For example, if this app reads 56 and the reference reads 60, add 4. Set the adjustment back to zero when changing microphones. A single offset cannot correct frequency response, variable gain or clipping. These estimates are unweighted and unsuitable for hearing safety, compliance or professional measurements.

## Privacy, languages and offline use

Audio is processed locally in memory. The app never records or uploads audio. Readings last until reset or reload. Only language, adjustment and schema version preferences use local storage.  [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection) logs visitor IP addresses for security.

The globe offers 18 languages. Automatic uses your browser’s primary language and falls back to English. A URL such as [Japanese](https://peterkuo.github.io/sound-meter/?lang=ja) overrides saved preferences for that visit.

- iPhone and iPad — open in Safari, tap Share, then Add to Home Screen.
- Android phones and tablets — open in Chrome and choose Install or Add to Home screen from the menu.

Load once online and allow caching to finish. Reopen from the home screen to use the cached app. Microphone access requires a compatible browser and permission. Use HTTPS when hosting, or loopback for local development.

With the page focused, press **Ctrl+S**, **⌘S** or choose **? → Download offline HTML**. Open sound-meter.html alone in a browser that allows JavaScript and microphone access from local files. Some mobile viewers block them. In that case use the home screen version. Download again to update the standalone file.

## Development

The suggested Home Screen name follows the current interface language. Run `node tools/offline.mjs` after editing `tools/directory-names.json` or the base manifest. Keep `home-names.js`, all 18 manifests and the offline HTML together.

Use Node.js 22.15+ or 24+ and Git. Run from the project root.

```sh
node tools/icons.mjs
node tools/offline.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

The icon command regenerates all three PNGs. [Open the local preview](http://127.0.0.1:42693/) after starting the server. Pass a different port as the last argument to avoid a previous service worker. In a second terminal, optionally test with Python 3, Playwright and installed Microsoft Edge. The test uses a synthetic microphone.

```sh
python -m pip install playwright
python tools/browser.py
```

Pass the same port to both scripts. For an authorized release, verify origin and run `node tools/publish.mjs` on clean main. GitHub Pages serves the root of main. Verify the deployment, version and offline download separately. Keep the [sitemap](sitemap.xml) and language links in index.html in sync.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Source notes](docs/RIGHTS.md) · [Handoff](docs/HANDOFF.md)

## Version history

Open Help (?) and expand **Version history** while online to open a previous release in a new tab or download its standalone HTML. The three latest older releases appear first. Saved settings stay separate. Older builds are fixed and do not get updates. For a confirmed release, run `node tools/publish.mjs` on a clean main branch after verifying the previous deployment. The publisher archives that release before incrementing the version. See [handoff](docs/HISTORY.md).

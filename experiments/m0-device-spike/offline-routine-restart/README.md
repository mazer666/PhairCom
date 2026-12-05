# M0B · Offline routine cold-restart lab

This disposable loopback test examines offline browser restart and update continuity for the existing routine editor ([#7](https://github.com/mazer666/PhairCom/issues/7)). The test stages no release, uses only synthetic content and fresh temporary profiles, and touches no production Service Worker or site data. It requires a locally staged two-file routine demo package from the existing repository script. The installer and the test Service Worker exist only while this test's local server is running.

From the repository root, stage the static demo without deploying, and run the test in a separate Node.js/Playwright environment:

```sh
python3 deploy/cloudflare-preview/stage.py --public-demo
for mode in none reject accept; do
  PHAIRCOM_LAB_UPDATE="$mode" node experiments/m0-device-spike/offline-routine-restart/routine-restart-smoke.cjs deploy/cloudflare-preview/dist
done
```

Set `PHAIRCOM_BROWSER_ENGINE=webkit` to repeat in WebKit. Set `BROWSER_PATH` only if a specific local browser executable is required. Chromium's A4 check requires Poppler (`pdfinfo`, `pdftotext`); the DOCX checker uses Python 3.

The native browser process closes before the same profile is reopened. The local server is gone before reopening. The exact URL, response hash, saved 15-step routine, unsaved-title refusal and editable DOCX are checked. Chromium also checks actual A4 output. A direct request, uncached URL and a profile that never installed the test worker fail as controls.

- **No update:** locally saved changes survive and the later unsaved change does not.
- **Rejected update:** the server responds 503 while the new worker is precaching; the old verified page and local records still open offline.
- **Successful control:** the replacement precaches updated test HTML and becomes active after closing the old process; routine storage stays byte-for-byte unchanged.

Not tested: production offline installation, public HTTPS/service-worker policy, actual devices or browsers beyond Chromium and WebKit/WPE in the test environment, quota eviction, expiry, voice, or physical paper. No product gate is cleared by this lab.

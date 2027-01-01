# VALUATION V1.1
Original iPhone-first barcode and product research workspace.

Use GitHub Pages (main, / root) over HTTPS in Safari. Allow camera access; align the full UPC/EAN barcode and hold steady. Manual entry and photo scanning are available. The original local decoder remains available alongside native detection and ZXing Browser 0.1.5 (MIT, https://github.com/zxing-js/browser), loaded from jsDelivr.

Barcode lookup queries UPCitemdb's free trial API and Open Products Facts, Open Food Facts and Open Beauty Facts. These services receive the barcode; camera frames are processed locally. Database coverage, browser CORS and rate limits may prevent results. Retail offers are merchant-reported asking prices and may be stale; they are not sold comparables. Resale estimates use manually entered actual sold comparables. No required paid service or API key.

V1.1 validation: JavaScript syntax and product response mapping tested with a synthetic fixture; exact barcode matching checked. Live API requests, deployment and physical iPhone camera behavior remain unverified.

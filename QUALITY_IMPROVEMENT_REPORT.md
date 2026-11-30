# A & H MEDICARE — Quality Improvement Report

## Catalogue audit

The supplied Ocean Care catalogue was reviewed across all 12 pages. The product inventory in `src/data/products.js` now contains 42 unique catalogue entries, each linked to its source page and a separate, cropped WebP packshot.

| Catalogue page | Products |
| --- | --- |
| 2 | Nebulizer - Convenient Piston Compressor; Nebulizer Convenient; Orthopedic Warm Bag; Surgical Paper Tape - OC Pore |
| 3 | Adult Diaper - Super Absorbent; Super Absorbent Underpads; Handloom Cotton Cloth; Sanitary Napkins |
| 4 | OC Plast Extra Porous with Fast Edges; Cotton Crepe Bandage B.P.; Elastic Adhesive Bandage - OC Plast |
| 5 | Oxygen Mask Kit; Nebulizer Mask Kit - Adult & Pedia; Infusion Set - Standard; Infusion Set - Economy |
| 6 | Blood Transfusion Set; OC Paedia 150; U-Bag - Urine Collection Bag; Face Mask / Surgeon's Cap |
| 7 | Face Mask - 3 Ply Earloop; Face Mask - Tie-On; IV Cannula Fixator - OC Fix Plus; IV Cannula Fixator - OC Fix |
| 8 | IV Cannula - OC-Cath; Weight Machine - Personal Scale; Orthopaedic Bandage - Soft Roll (Cotton Cast Padding); Gauze Swab |
| 9 | IV Cannula Fixator (Plastic Box); Gamjee Roll - Plastic Box; Chlorhexidine Dressing; Plaster of Paris Bandage - POP |
| 10 | Hot Water Bottle; Scalp Vein Set; Zig-Zag Cotton Pleats; Absorbent Cotton Wool IP |
| 11 | Orthopedic Warm Bag Pocket; Digital Thermometer; Disposable Gloves - Plastic; Adhesive Tape U.S.P |
| 12 | Foley Balloon Catheter; Latex Examination Gloves - OC Grips; OC Grips Powder Latex Medical Gloves |

### Mapping corrections

- Adult Diaper and Super Absorbent Underpads are separate products.
- Cotton Crepe Bandage B.P. and OC Plast Extra Porous are separate products.
- Blood Transfusion Set and OC Paedia 150 are separate products.
- Handloom Cotton Cloth and Sanitary Napkins are separate products.
- Zig-Zag Cotton Pleats and Absorbent Cotton Wool IP are separate products.
- Corrected the Foley Balloon Catheter source mapping and removed duplicate soft-roll and OC Grips entries.
- Preserved legacy product URLs through aliases where product IDs changed.

### Product imagery

- Created 42 isolated product packshots from the supplied catalogue page images; no full-page catalogue panels or unrelated internet imagery are used as product photographs.
- Packshots total 1,794,444 bytes and use consistent, light-background `object-contain` image frames.
- Added four original certificate preview images and removed four byte-identical duplicate preview files.

## Pages refined

- **Home:** retained the brand and navigation; composed a responsive hero with catalogue-derived nebulizer, oxygen mask and gloves imagery; kept the requested homepage sections in order; refined product cards and certificate wording.
- **About:** added a product collage and clearer company, brand, activity, portfolio and address hierarchy; removed unsupported blanket certification claims.
- **Products and product details:** added mobile two-column catalogue cards, source-packshot presentation, product-specific enquiry links, category filtering and legacy-ID resolution.
- **Certifications:** balanced four certificate cards and added source previews, zoom, PDF download/open links, one scrollable modal area, expiry/audit date separation and client-verification warnings.
- **Contact:** added required-field cues, email and phone validation, a searchable native product datalist, product-specific WhatsApp links, and explicit success/failure states. Email submission is not reported as successful when configuration is absent or delivery fails.
- **Accessibility and motion:** added reduced-motion handling and semantic page headings; verified the mobile navigation opens, closes on Escape and closes after navigation.

## Verification completed

- `npm run lint` — passed without warnings.
- `npm run build` — passed. Vite reports a 546.32 kB minified JavaScript chunk (above its 500 kB advisory threshold; 163.88 kB gzip).
- Browser-checked `/`, `/about`, `/products`, `/products/adult-diaper`, `/certifications` and `/contact`.
- Checked horizontal overflow at 360, 375, 390, 430, 768, 1024, 1280 and 1440 px on each checked route; none was detected.
- Decoded all 42 catalogue images on `/products`; no broken images were found.
- Exercised catalogue search/category filtering, product-specific WhatsApp URLs, a legacy product URL, mobile navigation, certificate zoom/download/open/Escape-close, required-field errors and phone validation.
- Confirmed an unconfigured email service shows a delivery failure, not a false success.
- Inspected browser screenshots of the desktop hero, featured-product section and footer, plus the 390 px mobile hero. No browser console errors were observed during route checks.

## Client confirmations still required

- Supply and verify `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` and `VITE_EMAILJS_PUBLIC_KEY` (and confirm the EmailJS template fields) before enabling real email delivery.
- Confirm the current certificate surveillance audit status; due dates shown on the documents are not evidence that audits were completed.
- Confirm the exact business address/map pin before inviting visitors.


# TEEZROX INDUSTRIAL CONFIGURE

**Configure. Visualise. Specify. Request.**

A fully offline, browser-based industrial machinery configurator, product catalogue and technical quotation generator, built for **TEEZROX CORPORATION** as a demonstration platform for Indian industrial manufacturers, machinery exporters, mould makers, tooling suppliers and plastic-processing companies.

Pure HTML5, CSS3 and vanilla JavaScript. No React, no backend, no database server, no CDN, no internet connection. Everything is stored in the browser (`localStorage`).

---

## Run it

1. Open `index.html` directly in a modern browser (Edge, Chrome, Firefox), **or** open the folder in VS Code and start **Live Server**.
2. The app seeds itself with the demonstration catalogue and demonstration records on first load.
3. All modules work offline after download.

> **Demo mode:** every product, specification, price, statistic, customer and exchange rate in this application is **fictional demonstration data**. Prices are illustrative and are not manufacturer-approved selling prices.

---

## Workflow

**Select product → Customise specifications → View technical drawings → Calculate price → Enter buyer details → Generate professional PDF quotation**

| Module | What it does |
| --- | --- |
| **Dashboard** | KPI cards, catalogue coverage, enquiry pipeline donut, quotation activity chart, popular categories, recent enquiries / quotations / configurations. All labelled demonstration data. |
| **Product Catalogue** | 21 demonstration products across 8 families, category chips, search, sort, details modal, "Configure". |
| **Product Configurator** | Multi-step configurator driven by each product's option definitions. Radio cards, dropdowns, number fields, multi-select checkboxes, conditional fields, validation, live summary, live price, live mini drawing, save / update configuration. |
| **Technical Drawings** | Front / Side / Top / All views. Different drawing families: injection moulding, blow moulding, extruder, recycling line, screw & barrel, mould, pipe processing, auxiliary equipment (dryer, chiller, screen changer). Dimension arrows and labels in mm follow the configuration. Every drawing is labelled **DEMONSTRATION DRAWING — NOT FOR MANUFACTURING**. |
| **Price & Quotation Builder** | Live price breakdown in INR / USD / EUR / AED / GBP (manual demonstration rates), discount %, GST %, domestic / international buyer details, Incoterms, ports, export document requirements, editable commercial terms. Generates the quotation and prints the PDF. |
| **Export Documentation** | Per-quotation export checklist, readiness check, and a 3-page printable export document pack (commercial invoice summary, packing list template, exporter declaration). |
| **Saved Configurations** | Register of saved configurations with search, status and domestic / international filters. Status pipeline: New → Under Review → Engineering Review → Quotation Sent → Negotiation → Confirmed → Closed. Load, quote, reprint PDF, delete, export CSV. |
| **Customer Enquiries** | Enquiry register created from quotations, with inline status changes, detail view, CSV export. |
| **Catalogue Management** | Add / edit / duplicate / enable / disable / delete products. Edit specs, base price, base dimensions, drawing, options, option prices, dimension deltas, local product image. Import / export product CSV (options and specs travel as JSON inside CSV cells). Backup / restore full JSON. |
| **Company Settings** | Manufacturer identity, logo upload, GSTIN, IEC, bank details, export contact, signatory, commercial defaults, **manual** exchange rates, editable terms and conditions, export document list, backup / restore, reset demo data. |

---

## PDF quotation (offline)

Click **GENERATE TECHNICAL QUOTATION PDF**. The app builds a dedicated A4 print document in `#print-root` and opens the browser print dialog. Choose **Save as PDF** as the destination.

The document has five A4 pages, each with header, footer, page numbers and a **DEMONSTRATION QUOTATION** watermark:

1. **Cover and quotation summary** — manufacturer block, quotation ref / date / validity, buyer details, product illustration, configuration summary, total estimated value.
2. **Technical specifications** — product identification, every selected configuration parameter with price impact, standard technical data.
3. **Engineering drawings** — FRONT / SIDE / TOP views with dimensions, reference and revision.
4. **Commercial breakdown** — base price, customisation lines, discount, taxable amount, GST / export tax, grand total, payment terms, lead time, warranty, Incoterm, ports, shipping notes.
5. **Terms and conditions** — editable clauses from Company Settings, buyer acceptance box and authorised signature block.

Freight, customs duties and exchange-rate conversions are never calculated automatically; exchange rates are entered manually by the administrator and marked as not live.

---

## File structure

```
index.html
assets/
  css/
    style.css            core design system, layout, components, drawing styles
    configurator.css     configurator, summary, drawings workspace
    print.css            A4 print document (quotation + export pack)
  js/
    utilities.js         DOM, formatting, CSV, downloads, toasts, modals
    drawings.js          SVG drawing engine (8 families, front/side/top) + dimensions
    pricing.js           differential option pricing, currency conversion, GST, discount
    catalogue-data.js    categories + configurator option templates
    catalogue-products-a.js   injection, blow, extrusion, mould products
    catalogue-products-b.js   screw & barrel, recycling, pipe, auxiliary products
    database.js          localStorage, CRUD, refs, CSV/JSON, demo seeding
    catalogue.js         catalogue browser + catalogue management editor
    configurator.js      multi-step configurator + session
    customers.js         saved configurations + customer enquiries
    quotation-print.js   5-page quotation document + export pack builder
    quotation.js         quotation builder, PDF trigger, export documentation module
    settings.js          company settings
    app.js               shell, router, navigation, dashboard, drawings workspace
  images/
    logo.svg             local brand mark (replace to re-brand)
README.md
```

Scripts are loaded as classic `<script>` tags in `index.html` (no ES modules), so the app works from `file://` without a server.

---

## Customise for a manufacturer

- **Branding:** replace `assets/images/logo.svg`; change the sidebar names in `index.html`; upload a logo and set company details in **Company Settings**.
- **Products and prices:** use **Catalogue Management** (no code) or edit `catalogue-products-a.js` / `catalogue-products-b.js` and reset demo data.
- **Configurator fields:** each product carries its own `options` array (`select`, `radio`, `checkbox`, `checks`, `number`, `text`, `file`). Choices can carry a `price`, `dims` deltas and drawing `draw` parameters. `showIf` gives conditional fields. The editor in Catalogue Management exposes all of it.
- **Drawing dimensions:** `baseDims {W,H,L}` plus option `dims` deltas and `dimPerUnit` for number fields.
- **Terms, tax rates, validity, numbering prefix, defaults:** **Company Settings**.
- **Reset:** Company Settings → *Reset all data to demonstration catalogue*.

The storage key is `teezrox_industrial_configure_v1`. Use **Download full backup (JSON)** before clearing browser data.

---

## Notes and limits

- Quotes, configurations and enquiries store snapshots, so later catalogue edits do not change old documents.
- Product images and logos are stored as data URLs in `localStorage`; keep them small (under ~400 KB) because the storage quota is limited (usually 5 MB).
- Drawing uploads in the configurator record only the file name; attach the file separately with the enquiry.
- The quotation PDF is produced by the browser print engine. For best results print with **Margins: None** and **Background graphics: On** (the print stylesheet sets these automatically).

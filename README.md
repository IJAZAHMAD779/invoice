<div align="center">

# ⚡ InvoiceNow

**A lightning-fast, privacy-first client-side invoice generator tailored for freelancers and studios.**

Create polished, print-ready invoices in seconds. Live preview, eight layout templates, multi-currency totals ledger, payment QR codes, and instant A4 PDF export — with **zero signups, zero servers, and 100% client-side privacy**.

[**🌐 Launch Live App →**](https://useinvoicenow.vercel.app/)

<br />

[![Live Demo](https://img.shields.io/badge/Demo-useinvoicenow.vercel.app-000000?style=flat-square&logo=vercel)](https://useinvoicenow.vercel.app/)
[![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-6-646cff?style=flat-square&logo=vite)](https://vitejs.dev/)
[![License](https://img.shields.io/badge/License-MIT-emerald?style=flat-square)](LICENSE)

</div>

---

## 🌟 Key Highlights

- 🔒 **100% Client-Side & Private**: Your client lists, invoices, and financial data never leave your browser. Everything runs locally and persists via `localStorage`.
- 🎨 **8 Curated Designer Templates**: Choose from `Modern`, `Minimal`, `Classic`, `Executive`, `Editorial`, `Tech`, `Split`, and `Compact` layouts with customizable accent palettes and typography.
- ⚡ **Real-Time Live Preview**: Instant reactive side-by-side editing with zoom controls (`Fit` / `100%`) and fullscreen preview.
- 📄 **Flawless PDF Export**: Pixel-perfect A4/Letter vector PDF rendering with automated page break avoidance and printable quiet zones.
- 💰 **Comprehensive Multi-Currency Ledger**: Supports `USD`, `EUR`, `GBP`, `CAD`, `AUD`, `PKR`, `INR`, and `AED`. Calculates gross subtotals, compound/flat discounts, multi-tier tax rates, advance deposits, and balance due.
- 📊 **Freelancer Financial Dashboard**: Track monthly invoicing, total revenue, outstanding receivables, and collection rates with 1-click `Paid` / `Unpaid` status toggling.
- 🖋️ **Digital Signature & Payment QR**: Draw, type, or upload custom signatures, and generate instant optical payment QR codes or upload your own payment QR images.
- 🌗 **Linear-Inspired Dark / Light Themes**: Refined high-contrast dark aesthetic and eye-friendly neutral light mode with automated OS system sync.
- ⌨️ **Keyboard Shortcuts & Command Bar**: Speed up your workflow with `Mod+K` (Templates), `Mod+S` (Export PDF), `Mod+H` (Invoices/Dashboard), and quick focus hotkeys.

---

## 🎨 8 Invoice Templates

| Layout | Style & Character | Best For |
| :--- | :--- | :--- |
| **Modern** | Clean accent strip, spacious typography, carded metadata | Creative agencies, designers, tech consultants |
| **Minimal** | Monospaced totals, understated hair lines, quiet grid | Architects, writers, minimalist studios |
| **Classic** | Traditional tabular grid, corporate ledger borders | Legal, accounting, enterprise vendors |
| **Executive** | Contrast header band, distinguished card structure | Management consultants, advisors |
| **Editorial** | Serif typography, magazine-style layout, refined margins | Photographers, art directors, editorial freelancers |
| **Tech** | Monospaced terminal header, code-inspired metadata tags | Developers, DevOps engineers, technical contractors |
| **Split** | Dual-column layout balancing sender and client data | Dual-branded agencies, partnerships |
| **Compact** | High-density layout fitting maximum line items per page | Bulk inventory, trade services, hourly logs |

---

## 🚀 Getting Started

### Live Deployment

Access the live production web application directly at **[https://useinvoicenow.vercel.app/](https://useinvoicenow.vercel.app/)**.

### Prerequisites

- [Node.js](https://nodejs.org/) (version 18.0.0 or higher recommended)
- [npm](https://www.npmjs.com/) or [pnpm](https://pnpm.io/)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/invoicenow.git
   cd invoicenow
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the local development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

4. **Build for production:**
   ```bash
   npm run build
   ```

5. **Preview production build:**
   ```bash
   npm run preview
   ```

---

## 📂 Project Architecture

```
invoicenow/
├── public/                 # Static assets, favicon, and SVG sprite
├── src/
│   ├── components/
│   │   ├── editor/         # Invoice editing forms & controls
│   │   │   ├── Navbar.tsx             # Header bar with currency & actions
│   │   │   ├── TemplatePicker.tsx     # 8-style layout & accent picker
│   │   │   ├── SenderClientSection.tsx# Freelancer and client forms
│   │   │   ├── LineItemsSection.tsx   # Dynamic items table & reordering
│   │   │   ├── SummaryNotesSection.tsx# Tax, discount, deposit & payment QR
│   │   │   ├── InvoiceMetaSection.tsx # Dates, invoice #, and paid toggle
│   │   │   └── FooterCommands.tsx     # Keyboard shortcut bar & theme toggle
│   │   ├── history/        # Invoice archiving & analytics
│   │   │   ├── HistoryDrawer.tsx      # Archive drawer & search filters
│   │   │   └── InvoiceDashboardView.tsx # Freelancer financial metrics
│   │   ├── marketing/      # Landing page & interactive hero demo
│   │   ├── modals/         # Confirmation & digital signature modals
│   │   ├── preview/        # Live invoice preview & 8 templates
│   │   │   ├── InvoicePreview.tsx     # Live preview container & zoom
│   │   │   ├── ModernTemplate.tsx
│   │   │   ├── MinimalTemplate.tsx
│   │   │   ├── ClassicTemplate.tsx
│   │   │   ├── ExecutiveTemplate.tsx
│   │   │   ├── EditorialTemplate.tsx
│   │   │   ├── TechTemplate.tsx
│   │   │   ├── SplitTemplate.tsx
│   │   │   ├── CompactTemplate.tsx
│   │   │   ├── PaidStamp.tsx          # Vintage rubber stamp seal
│   │   │   └── PaymentQr.tsx          # Vector QR & uploaded image renderer
│   │   └── ui/             # Reusable design system primitives
│   ├── context/            # Central React invoice state & localStorage sync
│   ├── data/               # Default initial data & sample invoices
│   ├── hooks/              # Custom hooks (theme, invoice, responsive)
│   ├── pages/              # App workspace & landing pages
│   ├── types/              # Strict TypeScript definitions & Zod schemas
│   ├── utils/              # Calculation engine, PDF exporter, formatters
│   ├── App.tsx             # Root application component & routing
│   ├── index.css           # Tailwind CSS v4 entrypoint & theme tokens
│   └── main.tsx            # React DOM entrypoint
├── index.html              # HTML shell & SEO metadata
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl / ⌘ + K` | Open Template & Accent Customizer |
| `Ctrl / ⌘ + S` | Export & Save as PDF |
| `Ctrl / ⌘ + H` | Open Saved Invoices & Reports Dashboard |
| `/` | Quick focus editor |
| `ESC` | Close modal / drawer / popup |

---

## 🛠️ Technology Stack

- **Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/) (Strict Mode, Zero `any`)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) with native `@utility` directives and dynamic CSS variables
- **Data Validation**: [Zod](https://zod.dev/) for runtime schema parsing & verification
- **Icons**: [Lucide React](https://lucide.dev/)
- **PDF Generation**: [html2pdf.js](https://github.com/eKoopmans/html2pdf.js) & [html2canvas](https://html2canvas.hertzen.com/) with print media stylesheets
- **QR Code Engine**: [qrcode.react](https://github.com/zpao/qrcode.react)

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

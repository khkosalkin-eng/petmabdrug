# PetMabDrug · Web App (PWA) — v0.1.0

> ## ⚠️ កម្មវិធីគំរូ — មិនសម្រាប់ប្រើក្នុងការព្យាបាលពិត
>
> **PetMabDrug នេះជាគំរូ (prototype) សម្រាប់បង្ហាញគំនិត និងការរចនា។**
> - ទិន្នន័យថ្នាំ ជំងឺ និងអន្តរកម្មទាំងអស់ជា **ទិន្នន័យសាកល្បង (mock)** ហើយ **មិនមែនជាព័ត៌មានវេជ្ជសាស្ត្រពិតទេ**
> - កម្រិតប្រើត្រូវបានសម្គាល់ជា `[PENDING SOURCE]` មានន័យថា **មិនទាន់មាន** ហើយមិនត្រូវប្រើជាការណែនាំព្យាបាលឡើយ
> - **កុំប្រើកម្មវិធីនេះដើម្បីសម្រេចចិត្តព្យាបាល ផ្តល់ថ្នាំ ឬគណនាកម្រិតថ្នាំអ្នកជំងឺ** ត្រូវប្រើប្រភពផ្លូវការដែលមានអាជ្ញាប័ណ្ណ និងការវិនិច្ឆ័យរបស់អ្នកជំនាញ
> - ម៉ាស៊ីនគិតលេខ (BMI, MAP, eGFR, CrCl) មិនទាន់ត្រូវបានផ្ទៀងផ្ទាត់ដោយគ្រូពេទ្យទេ
> - មិនមានភ្ជាប់ជាមួយ ឬគាំទ្រដោយ Medscape ឬស្ថាប័នសុខាភិបាលណាមួយឡើយ
>
> **English:** This is a prototype with mock data only. It is not medical advice and must not be used for clinical decisions, prescribing or dose calculation.

កម្មវិធីយោងថ្នាំ ជំងឺ និងអន្តរកម្មសម្រាប់បុគ្គលិកសុខាភិបាល។ ជា **Progressive Web App**៖
- ដំណើរការលើ browser ទាំងអស់ (Chrome, Safari…)
- ដំឡើងលើ **Android** បានដូចកម្មវិធីធម្មតា (Chrome → ម៉ឺនុយ → "ដំឡើងកម្មវិធី")
- ដំណើរការ **ពេលគ្មានអ៊ីនធឺណិត** (Service Worker)

> ⚠ **ទិន្នន័យទាំងអស់ជា MOCK** ដើម្បីបង្ហាញការប្រើប្រាស់ប៉ុណ្ណោះ។
> កម្រិតប្រើ និងការណែនាំជា `[PENDING]` ដរាបណាមានប្រភពផ្លូវការ និងការពិនិត្យពីគ្រូពេទ្យ។

## រចនាសម្ព័ន្ធ

```
index.html          ផ្ទាំងសំខាន់ + bottom nav
css/app.css         ស្ទីល mobile-first (design tokens ពី concept)
js/app.js           router + ទិដ្ឋភាពទាំងអស់ + event handlers
js/data.js          ទិន្នន័យ mock (ថ្នាំ ជំងឺ គណនា អន្តរកម្ម)
js/lib/search.js    ម៉ាស៊ីនស្វែងរក (pure, មានតេស្ត)
js/lib/interactions.js  logic អន្តរកម្ម (pure, មានតេស្ត)
js/lib/calc.js      ម៉ាស៊ីនគិតលេខ BMI, MAP, eGFR, CrCl (pure, មានតេស្ត)
sw.js               Service Worker (offline cache)
manifest.json       ការដំឡើង PWA
tests/lib.test.mjs  តេស្តឯកតា (23 tests)
tests/e2e.cjs       តេស្តក្នុង browser (Playwright)
```

## ដំណើរការក្នុងកុំព្យូទ័រ

```bash
npm test            # តេស្តឯកតា
npm start           # http://localhost:8080  (ត្រូវការ python3)
```

ដើម្បីទទួលបាន Service Worker និង PWA install ត្រូវប្រើ **HTTPS** (ពេល deploy) ឬ `localhost`។

## Deploy ទៅ Android (ដោយឥតគិតថ្លៃ)

ដាក់ថតនេះលើ static host ដែលមាន HTTPS, ឧ. **Netlify Drop**, **GitHub Pages**, **Firebase Hosting** ឬ **Cloudflare Pages**។
បន្ទាប់មកបើកអាសយដ្ឋាននៅលើ Chrome Android ហើយជ្រើស **ដំឡើងកម្មវិធី** (ឬប្រើប៊ូតុងក្នុងផ្ទាំង "ខ្ញុំ")។

## ការធ្វើបច្ចុប្បន្នភាព Service Worker

កែឯកសារ shell ណាមួយ (html/css/js/manifest) → **ត្រូវបង្កើន `VERSION` ក្នុង `sw.js`** បើមិនដូច្នេះអ្នកប្រើនឹងនៅតែឃើញកំណែចាស់។

## ជំហានបន្ទាប់ (មុនផ្សព្វផ្សាយពិត)

1. ជំនួស `data.js` ដោយទិន្នន័យពិតពីប្រភពមានអាជ្ញាប័ណ្ណ (ទិន្នន័យ `governance` ត្រូវមាន source + ការពិនិត្យ)
2. គ្រូពេទ្យ និងឱសថការីពិនិត្យខ្លឹមសារ និងម៉ាស៊ីនគិតលេខ
3. ពិនិត្យជាមួយ DDF / ក្រសួងសុខាភិបាល អំពីតម្រូវការចុះបញ្ជី
4. ដំឡើងហ្វ៊ុន Khmer ផ្ទាល់ខ្លួន (Noto Sans Khmer) ប្រសិនបើ Android ឧបករណ៍ខ្លះមិនមាន
5. ផ្ទៀងផ្ទាត់ fuzzy search និង Khmer word segmentation (បច្ចុប្បន្នប្រើ substring ធម្មតា)
6. បម្លែងទៅ Play Store ដោយ **Trusted Web Activity (TWA)** ឬ **Capacitor** នៅពេលចាំបាច់

## សេចក្តីបដិសេធ
ព័ត៌មាននៅក្នុងកម្មវិធីសម្រាប់គោលបំណងយោង និងអប់រំ មិនជំនួសការវិនិច្ឆ័យគ្លីនិករបស់អ្នកជំនាញទេ។

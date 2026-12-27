# Homepage hero carousel — iStock selection (9 December 2026)

The owner supplied 17 iStock links for the homepage carousel. iStock images require a **purchased licence**; the
preview images on istockphoto.com are watermarked comps and may not be published. Nothing was downloaded.

## How to add a slide

1. Buy the licence on iStock (Standard licence covers website use) and download the full-resolution, unwatermarked file.
2. Save it as `src/assets/images/licensed/istock-<id>.jpg` — `<id>` is the number after `gm` in the URL
   (e.g. `istock-2134950757.jpg` for Sigiriya).
3. Build. The slide appears automatically in the hero (EN + KO) and its credit "iStock.com/<artist>" is added to
   `/photo-credits`. A file that is missing is simply skipped.

Slide order, captions and alt text: `src/data/hero-slides.ts`. Sigiriya leads (it becomes the LCP image), then the
Chairman-selected Dambulla photo, then the rest.

## Interim slides (until the iStock files arrive)

Each iStock slot is held by a licensed Wikimedia Commons photo of the same subject, which drops out automatically when
the iStock file is added: Sigiriya → `sigiriya-view`, Ella → `ella-train`, tea country → `tea-pluckers`. Two more
interim slides with no iStock counterpart remain until the owner decides: `coconut-hill` (Mirissa) and
`stilt-fishermen`. Today's carousel: Sigiriya, Dambulla, Ella, tea country, Mirissa, stilt fishermen.

## Carousel selection (7 iStock + Dambulla = 8 slides)

| Order | iStock id  | Subject                         | Artist             | File to add                  |
| ----- | ---------- | ------------------------------- | ------------------ | ---------------------------- |
| 1     | 2134950757 | Sigiriya at sunset              | Chalabala          | `istock-2134950757.jpg`      |
| 2     | —          | Golden Temple, Dambulla (live)  | Kevin Charit       | already on site (Unsplash)   |
| 3     | 2276217232 | Nine Arch Bridge, Ella          | BestForBest        | `istock-2276217232.jpg`      |
| 4     | 1216028682 | Tea country, Maskeliya          | surangaw           | `istock-1216028682.jpg`      |
| 5     | 1489566726 | Leopard, Yala National Park     | Kanujan Singarajah | `istock-1489566726.jpg`      |
| 6     | 1131933581 | Galle from the air              | MariusLtu          | `istock-1131933581.jpg`      |
| 7     | 2085799249 | Wild Asian elephants            | BirdHunter591      | `istock-2085799249.jpg`      |
| 8     | 2217921977 | Couple on the Kandy–Ella train  | EvaL               | `istock-2217921977.jpg`      |

Eight is the practical maximum for a full-screen hero: every extra slide is another large image download, and
visitors rarely watch past the first few.

## Not in the carousel

| iStock id  | Subject                              | Reason                                                                                   |
| ---------- | ------------------------------------ | ---------------------------------------------------------------------------------------- |
| 1914071335 | Crowds on the streets of Colombo     | **Editorial use only** on iStock — cannot be used to promote a business.                 |
| 591422432  | Kandy Esala Perahera procession      | **Editorial use only** on iStock — cannot be used to promote a business.                 |
| 528340991  | Man and child riding an elephant     | Elephant rides are widely criticised on animal-welfare grounds; not recommended.         |
| 1072152232 | Aerial seascape with fishing boats   | iStock does not say where it was taken; could be used once the location is confirmed.    |
| 2196410425 | Couple with coconuts on a beach      | Location not stated. Better suited to a honeymoon / beach section than the hero.          |
| 2184100743 | "Paradise of Lovers" (flamingos)     | Better suited to a wildlife page.                                                        |
| 637250780  | Blue whale and calf (underwater)     | Underwater shot — whale watching in Sri Lanka is from boats; fits a whale page instead.   |
| 1133440712 | Jami-Ul-Alfar (Red) Mosque, Colombo  | Better suited to the Colombo destination page.                                           |
| 1125634321 | Couple at sunrise in the mountains   | Location not stated. Possible for honeymoon pages.                                       |
| 2170593156 | Couple on a tea plantation           | Possible for the tea-country / honeymoon pages (Nuwara Eliya per iStock keywords).        |

These can go on other pages once licensed — the licence must be bought for each one.

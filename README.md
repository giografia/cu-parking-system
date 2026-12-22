# CU Parking System

A parking management web app for the three parking lots (A, B and C) of **Caucasus University**, Tbilisi. It was built as the final project for a university course on artificial intelligence, and it uses all seven course areas of AI inside one working app: search, knowledge, uncertainty, optimization, machine learning, neural networks and natural language processing.

The app is bilingual (Georgian / English), has light and dark themes, and works on desktop, tablet and mobile.

## Features

- **Live lot map.** Each lot is drawn top-down and shows free, occupied, booked and VIP spaces. Your own bookings are marked separately.
- **Bookings.** Users book a space for a time slot today, with a license plate. A simulated card payment step follows. VIP plates book VIP spaces for free.
- **My bookings.** Upcoming, active and ended bookings, with fees. Upcoming bookings can be cancelled.
- **Gate / traffic log (admin).** Logs vehicle entries and exits, and compares the actual arrival time with the booked time (on time, early, late). The fee is shown on exit.
- **Tariffs.** Fees are charged per minute: a day rate (08:00–18:00) and an evening rate (18:00–23:00). There's a fee calculator and a 24-hour overview.
- **Dashboard.** Occupancy, current tariff, recent traffic, VIP plates (admin), late bookings (admin), and your own history (users).
- **Accounts and roles.** Login with a university email (`@cu.edu.ge`) only. Users and admins see different pages; guests can look around but can't book.
- **Live updates.** A change in one browser shows up in the others.
- **Assistant.** A chatbot that answers parking questions in Georgian or English.

## How AI is used

| Area             | Where in the app                                                                 | Method                                                                                                                                                                                                                  |
| ---------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Search           | Spaces page: the route to a selected space and the **Nearest free space** button | A\* on a graph of the lot (aisle points + bays), with a Manhattan-distance heuristic                                                                                                                                    |
| Knowledge        | Gate entry decision, VIP check when booking                                      | Propositional-logic rule base with forward chaining → allow / walk-in / deny                                                                                                                                            |
| Uncertainty      | Dashboard → **Late bookings** (admin)                                            | Bayesian-network-style no-show prior (rain, day type, booking lead time, driver record), learned from history. It's updated with Bayes' rule the longer the car is missing; release is recommended at 80% or more       |
| Optimization     | Gate: best space for a car without a booking                                     | Constraint filter (free, not VIP, no overlapping booking) + simulated annealing over a cost of route length, later bookings and lot load                                                                                |
| Machine learning | Gate: predicted stay for cars without a booking                                  | k-nearest neighbours (k = 15) over past visits: entry hour, weekend, rain, the driver's usual stay                                                                                                                      |
| Neural networks  | Gate: reading the plate from an uploaded photo                                   | A CNN trained in Keras on 36 classes (0–9, A–Z) and run in the browser with TensorFlow.js. Otsu thresholding and blob detection split the characters; the Georgian plate pattern `LL-DDD-LL` fixes letter/digit mix-ups |
| NLP              | Assistant page                                                                   | Naive Bayes intent classifier on character n-grams, TF-IDF + cosine-similarity FAQ fallback, regex entity extraction (lot, space, times, duration, plate). It answers in the language of the question                   |

All AI code runs in the browser, in `src/lib/` and `src/lib/nlp/`.

## Simulated vs real

| Part                                              | Status                                                                                                                            |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Gate camera                                       | **Simulated.** A photo upload replaces the camera; the plate reading itself is real (CNN). The admin marks the plate area by hand |
| Card payment                                      | **Simulated.** A test card is used and no money moves                                                                             |
| "Raining today"                                   | **Simulated.** A toggle stands in for a weather feed                                                                              |
| 60-day history (`src/data/history.json`)          | **Synthetic.** Generated by `scripts/generate-history.js` (seeded). The Uncertainty and ML models learn from it                   |
| Demo rows in the traffic log                      | **Demo.** Marked with a Demo badge                                                                                                |
| Auto-release of late bookings                     | **Partly real.** It runs while the Dashboard is open; in production it would be a server job                                      |
| Login, roles, bookings, traffic log, live updates | **Real.** Supabase (Postgres with row-level security, Realtime)                                                                   |

Simulated parts are also marked with **Simulated** / **Demo** badges in the app.

## Tech stack

- [React](https://react.dev/) + [Vite](https://vite.dev/)
- [Tailwind CSS](https://tailwindcss.com/) v4
- [React Router](https://reactrouter.com/)
- [i18next](https://www.i18next.com/) / react-i18next (Georgian + English)
- [Supabase](https://supabase.com/) (auth, database, realtime)
- [TensorFlow.js](https://www.tensorflow.org/js) (plate CNN in the browser)
- [React Icons](https://react-icons.github.io/react-icons/) (Lucide set)
- Fonts: Manrope + Noto Sans Georgian

## Getting started

### Requirements

- Node.js 18 or newer
- A Supabase project

### Install and run

```bash
git clone https://github.com/giografia/cu-parking-system.git
cd cu-parking-system
npm install
```

Create a `.env.local` file in the project root:

```bash
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_KEY=your-publishable-key
```

Then start the dev server:

```bash
npm run dev
```

### Supabase setup

The app expects:

- **`profiles`**: one row per user with a `role` (`user` or `admin`), created by a trigger on sign-up. The trigger rejects emails that aren't `@cu.edu.ge`.
- **`bookings`**: space, plate, start/end time and date. Row-level security lets users see only their own bookings and admins see all. A trigger blocks overlapping bookings for the same plate.
- **`traffic_log`**: gate events (`entry`, `exit`, `released`). Only admins can insert.
- **Views `booked_slots` and `space_events`**: today's bookings and gate events without personal data, used for the public map.

In Supabase Auth, turn off **Confirm email** for demo accounts. To make a user an admin, set their `role` to `admin` in `profiles`.

### Other scripts

```bash
npm run gen:history   # regenerate src/data/history.json (synthetic, seeded)
```

The plate CNN was trained in Google Colab. Its weights are in `public/models/plate-cnn/`.

## Project structure

```
src/
  components/   UI by area (layout, dashboard, spaces, traffic, tariffs, auth, ai, ui)
  context/      ThemeContext, AuthContext, ParkingContext
  data/         lots, spaces, tariffs, VIP plates, chatbot intents + FAQ, history.json
  i18n/         en.json, ka.json
  lib/          A*, lot graph, logic rules, optimizer, uncertainty, k-NN, plate reader, tariffs
  lib/nlp/      text processing, Naive Bayes, TF-IDF FAQ, entities, chatbot
  pages/        Dashboard, Spaces, Traffic, Tariffs, AiTools (Assistant)
scripts/        generate-history.js
public/models/  plate CNN weights
```

# ALAB Heat Index Checker
**ALAB = Awareness, Localized Alerts & Briefings**

An installable web app (PWA) that monitors heat live and recommends the 4H learning continuity level (Hayo, Hinay, Hinga, Hinto) under **DepEd Memorandum No. 064, s. 2026**, *Anticipatory Action, Preparedness, and Protective Measures for the 2026–2027 Super El Niño*.

Works on any phone, tablet or laptop (Android, iPhone/iPad, Windows, Mac, Chromebook). No extra equipment needed.

## Triangulated decision (default)
ALAB combines three sources into one 4H decision:

| Source | What it is | Weight |
|---|---|---|
| Classroom thermometer | The Annex B reading you enter | 60%, fading after 30 min, gone at 2 h |
| Weather stations | Measured readings from up to 3 nearby airport stations | 30%, by distance and report age |
| Weather models | Median of up to 7 forecasts at your location | 20%, less if the models disagree |

**When no weather station is within 120 km**, ALAB switches the station slot automatically:
1. **PAGASA forecast:** the heat index for the current hour from PAGASA's iHeatMAP, typed in by the user (valid 90 min). PAGASA's files can't be read directly by other websites, so ALAB can't fetch them by itself.
2. **Otherwise, ECMWF alone:** the model PAGASA's iHeatMAP is built on, checked against the other models (excluding ECMWF), so the check stays independent.

It runs **two independent checks**, so agreement is never circular:
1. **Outdoor check:** the station, PAGASA or ECMWF value vs the other models (both unadjusted). They must be on the same 4H level and within 3 °C to count as agreeing.
2. **Classroom check:** the thermometer vs a classroom prediction built from the outdoor data plus the room offset learned from *earlier* readings today. A gap of more than 3 °C, or a different 4H level, is flagged.

**Safety rules:** the decision is never below a fresh classroom thermometer reading (the memo's basis, Sec. 6.1 / Annex B). If the room reads hotter than predicted, the thermometer value is used. With no reading today, ALAB says plainly that it is showing outdoor heat. "Outdoor only" mode is still one tap away.

## Accuracy
1. **Up to 7 forecast models** at your exact position, each read from its own 15-minute forecast for the current minute (ECMWF, which PAGASA's heat index map uses, plus GFS, ICON, JMA, GEM, UKMO and Open-Meteo best match). ALAB uses their **median**, so one bad model can't skew it. If a model is unavailable, it falls back to 5 models, then to 1.
2. **Corrected against up to 3 nearby weather stations** (28 built-in Philippine airport stations within 120 km: live reports via the ALAB relay, or the Iowa Environmental Mesonet as a delayed fallback). Each station's model error is weighted by distance and by how recent the reading is. Implausible readings (more than 6 °C off) are rejected.
3. **Interpolated to the current minute** between updates. The station correction fades over the hours of the forecast.
4. **Classroom calibration:** each thermometer reading records how much hotter or more humid the room is than outside. The latest readings for that room (newest weighted most) drive a live classroom estimate for the rest of the day.
5. **Accuracy meter** (High/Medium/Low), with a tap-through breakdown of every model and station.

Heat index uses the NOAA/NWS equation behind the PAGASA chart. Thermometer readings are rounded per Annex B. Results can differ from the printed chart by about ±1 °C, so values near a threshold are flagged.
4H: Hayo <27 °C · Hinay 27–32 °C · Hinga 33–41 °C · Hinto ≥42 °C.

## Live & accuracy indicator
A badge at the top of the reading shows whether you can trust it right now (tap it for the full breakdown):
| Badge | Meaning |
|---|---|
| 🟢 **LIVE · ✓ Verified accurate** | Online, data under 15 min old, models agree and nearby weather stations confirm them |
| 🔵 **LIVE · Estimated** | Online and fresh, but medium or low accuracy (models disagree, no nearby station, or approximate location) |
| 🟢 **MEASURED** | The verdict comes from a classroom thermometer reading entered in the last 90 min |
| 🟠 **UPDATING / STALE** | Fetching now, or the last update is over 15 min old |
| ⚫ **OFFLINE** | No connection; showing the last data received and how old it is |

It also counts down to the next automatic update.

## Device optimization
- **Location:** one precise GPS fix, then low-power tracking. GPS stops when the app is hidden (saves battery). Falls back to Wi-Fi or network location on laptops, or a city you pick.
- **Data:** no updates while the app is hidden. A battery and data saver mode (turns on automatically when the phone's Data Saver is on) refreshes every 20 min with fewer models. Requests time out and retry on slow connections.
- **Fast and offline:** the whole app is about 0.4 MB and opens instantly from cache. It works offline with the last data.
- **Screens:** from small 320 px phones to laptops (two-column) and wall displays, with a keep-screen-on option. Light and dark mode follow the device.
- **Alerts:** vibration and a notification when the level goes up. It installs to the home screen or desktop.

## Put it online (free, about 5 minutes)
Install needs HTTPS hosting:
- **Netlify Drop:** go to https://app.netlify.com/drop and drag this folder onto the page. You'll get a link.
- **GitHub Pages:** upload the files to a repository, then go to Settings → Pages → Deploy from branch (main / root).

## Install on a device
- **Android (Chrome/Samsung Internet):** Settings → Install, or browser menu → *Install app*.
- **iPhone/iPad (Safari):** Share → *Add to Home Screen*.
- **Windows/Mac (Chrome/Edge):** click the install icon in the address bar.

## Daily use
1. Open ALAB → **Start live monitoring** → allow location.
2. At 8:00, 12:00 and 2:00, tap **Enter reading** and type the classroom thermometer values. This logs the Annex B reading and calibrates the **Classroom** estimate.
3. Each day, open **Log → Copy today's summary** and submit it through the DRRMS link (bit.ly/PHExtremeHeat).

**Decision aid only.** The school head decides the level and coordinates with the SDS for school-level suspension (Sec. 5.2.2). Extreme heat does not automatically result in class suspension (par. 6).

Data: Open-Meteo.com (CC BY 4.0), Iowa Environmental Mesonet, BigDataCloud. Readings stay on the device unless the user turns on **Division live map** sharing (see below).

## Troubleshooting: "cannot get data"
1. **Open ALAB from its https link.** Double-clicking `index.html`, or opening it inside a file preview, blocks live data and location. ALAB shows a warning when this happens.
2. Tap the **accuracy bar → Test connections** to see which source fails and why (offline, timed out, or blocked).
3. If the school Wi-Fi blocks the sources, try mobile data, or ask IT to allow: `api.open-meteo.com`, `geocoding-api.open-meteo.com`, `mesonet.agron.iastate.edu`, `api.bigdatacloud.net`.
4. If location is denied, ALAB uses your approximate network location. Allow location in the browser's site settings, or pick your city in Settings.

## ALAB relay (optional, recommended): live airport reports + automatic PAGASA forecast
Two important sources can't be read directly by other websites: **live airport weather reports** (METAR, from NOAA's aviationweather.gov) and **PAGASA's iHeatMAP**. This free relay (`pagasa-relay/worker.js`) fetches only those, caches them (5 min for reports, 30 min for maps, so the sources get very few requests), and lets ALAB read them.

Why it matters: without the relay, ALAB falls back to the Iowa Environmental Mesonet. Its Philippine airport data was about **5 hours late** when tested, and it limits requests per network, so it is rarely usable. With the relay, the station check uses reports that are minutes old.

**Setup (about 10 minutes, free Cloudflare account):**
1. Put ALAB online first (Netlify Drop or GitHub Pages; see above) and note its https link.
2. Sign up at https://dash.cloudflare.com/sign-up and verify your email.
3. In the dashboard: **Workers & Pages → Create → Create Worker** (start from "Hello World"). Name it `alab-relay`, then **Deploy**.
4. Click **Edit code**, delete everything, paste the contents of `pagasa-relay/worker.js`, then **Deploy** again.
   Optional: change `ALLOWED_ORIGIN = "*"` to your ALAB link (e.g. `"https://alab-sdo.netlify.app"`) so only your app can use it.
5. Copy the Worker link (`https://alab-relay.<your-subdomain>.workers.dev`). Open it with `?ping=1` at the end. You should see `{"ok":true,...}`.
6. In ALAB: **Settings → PAGASA relay link → paste → Test → ✅ "live airport reports + PAGASA iHeatMAP" → Done.**
   (If you already set up the first relay, paste the new `worker.js` over it and Deploy. The Test button warns you when the relay is the older version.)

**What to expect:** iHeatMAP is published mainly during the hot season (about March–June). Off-season, ALAB shows "PAGASA has not published iHeatMAP for this hour" and keeps using ECMWF automatically. Check the status anytime under accuracy bar → **Data sources → PAGASA iHeatMAP (relay)**. The free Cloudflare plan allows 100,000 requests a day, far more than a school division needs.

Data: DOST-PAGASA iHeatMAP (uses ECMWF data). The relay only passes PAGASA's public files through unchanged, with attribution. Map reading: geotiff.js (MIT license, `lib/`).


## Division live map and records (optional)
Teachers and school heads can choose to share their **live location and heat index** with the Schools Division Office while ALAB is open. The SDO sees everyone on a map and keeps **day-to-day records for 3 years** to compare hot seasons, with downloadable reports.

**What is recorded:** only two kinds of readings:
- **Thermometer**: each classroom reading a user saves (temperature, humidity, heat index, 4H level, room, time slot).
- **Triangulated**: the app's live decision, at most once every 30 minutes per device, and immediately when the 4H level changes.

**Privacy (Data Privacy Act of 2012):** sharing is off until the user reads the privacy notice in the app and agrees. Data is sent only while ALAB is open on screen, never in the background. Users can stop at any time; **Delete my data** removes their live location and erases their name and location from all past readings. Live locations disappear after 24 hours without activity, and readings older than 3 years are deleted automatically every night. Have the Division Data Protection Officer review the notice (and register the processing if required) before rollout.

**Setup (uses the same Cloudflare Worker as the relay, about 10 minutes, free):**
1. Cloudflare dashboard → **Storage & Databases → D1 SQL Database → Create**. Name it `alab-db`.
2. Open your `alab-relay` Worker → **Settings → Bindings → Add → D1 database**. Variable name: `DB`, database: `alab-db`. Save.
3. **Settings → Variables and Secrets → Add**, type **Secret**:
   - `ADMIN_PASSCODE`: a long passcode for SDO admins (12+ characters, not shared with teachers).
   - `APP_CODE`: the **Division join code** teachers type in the app (e.g. `ADN-HEAT-2027`). Change it if it leaks; users are then asked for the new code.
4. **Settings → Trigger events → Add → Cron trigger**: `0 18 * * *` (2:00 AM Philippine time). This runs the daily clean-up (3-year retention, 24-hour live locations).
5. **Edit code** → paste the new `pagasa-relay/worker.js` → set `ALLOWED_ORIGIN = "https://adnlrms.github.io"` → **Deploy**. The tables are created automatically on first use.
6. Check: open `https://alab-relay.<your-subdomain>.workers.dev/?ping=1`. You should see `"livemap":true,"joinCodeSet":true,"adminSet":true`.

**Teachers:** in ALAB, tap the **Live map** chip under the location (or Settings → Division live map → Set up), read the notice, enter the join code, school, school ID, district and role (name is optional), tick the agreement, and tap **Agree & start sharing**. The chip shows *sharing*, *waiting to send* (thermometer readings saved offline are sent when the connection returns), or the problem. The relay link must be set in Settings first; to save every user that step, put your relay link in `index.html` where it says `relay:""`.

**Admins:** open `https://adnlrms.github.io/alab/admin/`, paste the relay link and the admin passcode. The passcode stays only in that browser tab and is cleared by **Lock** or by closing the tab.
- **Live map:** markers coloured by 4H level (grey = no update for 10+ minutes), counts per level, filters by district, level or school, and a list sorted by heat index. Refreshes every minute.
- **Records & reports:** choose a date range (up to 366 days per report) or a preset (Today, Last 7 days, Hot season Mar–May, School year…). You get the daily highest heat index chart, daily maximum per school, and the schools with the most Hinto days. **Compare with past 2 years** overlays the same dates from the two previous years.
- **Downloads:** **Excel report** (sheets: Summary, Daily by school, Schools, Division daily max, Year comparison, All readings, Live users), **CSV** of all readings, and **Print / save as PDF**.

**Free-plan capacity:** D1 allows 100,000 writes and 5 million reads a day and 5 GB of storage. A teacher with ALAB open all school day writes about 100 live updates a day, so about 800 devices sharing all day fit in the free plan. Three years of records for a division are well under 1 GB.

Map tiles: © OpenStreetMap contributors. Libraries in `lib/`: Leaflet (BSD-2), SheetJS Community Edition (Apache-2.0).


## Weather tab: rain, thunderstorms, wind and tropical cyclones
A separate **Weather** tab, next to **Heat index**, so the two are never mixed up. It uses its own blue and purple colors and never uses the 4H levels. Nothing on this tab is recorded or sent to the Division server.

- **Forecast for the school day (6 AM–6 PM), today and tomorrow:** rain per hour in mm and chance of rain, shaded with PAGASA's rain terms (light, moderate, heavy, intense, torrential), thunderstorm risk, and gusts of 39 km/h or more. Plus a 7-day outlook. Source: Open-Meteo (weather models including ECMWF), updated every 30 minutes.
- **Tropical cyclone watch:** active cyclones from GDACS (UN/European Commission), with distance and direction from you and whether the cyclone is inside the Philippine Area of Responsibility (PAR). Checked every hour.
- **Official status, set by the school head:** after checking PAGASA and the LGU, tap **Update status** and set the school's levels (kindergarten, elementary, secondary, integrated, ALS), whether the school is in a storm-surge-prone coastal area, and what applies to your area: wind signal (TCWS No. 1–5), rainfall warning, storm surge warning, flood advisory, thunderstorm advisory, or an LCE declaration. ALAB shows, level by level, what **EO No. 130, s. 2026** and **JMC No. 01, s. 2026** say: automatic suspension, wait for the LCE, or the school-level (granular) route with SDS concurrence and Annex A. It stays on that device only and clears itself after 12 hours.
- **Live weather map:** animated rain and thunder, live radar, and wind gusts from Windy.com, centered on your location.
- **PAGASA links:** your regional forecast and advisories, the Tropical Cyclone Bulletin, the Weather Advisory and flood information.
- **Weather alerts (separate from heat alerts):** "ALAB Weather" notifications when thunderstorms or heavy rain are likely within 3 hours, a cyclone in the PAR is within 1,000 km, or a status that suspends classes for your school has been set. Turn them off in Settings → *Weather alerts*. When an alert is active, a small banner also appears on the Heat index tab.

**The forecast is for awareness only.** Under EO No. 130 and JMC No. 01, s. 2026, classes are suspended automatically only by PAGASA issuances for your area: **Signal No. 1** for CDCs, preschool and kindergarten; **Signal No. 2 or higher** and **Orange or Red Rainfall Warnings** for kindergarten, elementary, secondary and ALS; and **Orange or Red Storm Surge Warnings** for schools in storm-surge-prone coastal areas. Under a Yellow Rainfall Warning, Flood Advisory or Yellow Storm Surge Warning, the LCE decides. Otherwise the school head may declare a granular suspension with the SDS's concurrence, using Annex A.

If the school's network blocks `www.gdacs.org`, the cyclone watch is read through your ALAB relay instead. Paste the updated `pagasa-relay/worker.js` (v4) into Cloudflare and deploy. Data: Open-Meteo.com (CC BY 4.0), GDACS, Windy.com.


## Installing ALAB Admin as an app
ALAB Admin is its own installable app (separate from the teachers' ALAB app, with an **ADMIN** icon). Address: `https://adnlrms.github.io/alab/admin/`. The old `admin.html` link still works and forwards there.
- **Windows / Mac / Chromebook (Chrome or Edge):** open the address, then click **Install app** at the top of the page, or the install icon in the address bar. It opens in its own window and appears in the Start menu or Dock.
- **Android (Chrome):** tap **Install app** on the page, or ⋮ → **Install app** / **Add to Home screen**.
- **iPhone / iPad (Safari):** tap Share → **Add to Home Screen**. The page shows this tip.
- Long-press (or right-click) the icon for the **Live map** and **Records & reports** shortcuts.

The admin passcode is still asked each time the app is opened. Closing the app or pressing **Lock** signs you out. The admin app needs internet to show data; offline it opens to the sign-in screen only.


## Annex A generator (Documented Site-Specific Risk Assessment)
For a school-level (granular) suspension or resumption under **EO No. 130, s. 2026** and **JMC No. 01, s. 2026** (items 12, 13 and 17), ALAB fills in the **Annex "A"** template from the readings already on the device.
- **Open it:** Heat index tab → **Prepare Annex A (school-level suspension)**; Log → **Prepare Annex A from today's readings**; or Weather tab → **Prepare Annex A** (shown when there is no automatic suspension, or for resumption after an LCE suspension).
- **Filled in automatically:**
  - school name and ID, and the proposed effective time and duration
  - the hazard type
  - the basis, written from today's classroom thermometer readings (4H level per **DepEd Memorandum No. 064, s. 2026**), the triangulated heat index and its sources, and the PAGASA value; for weather, the official status, forecast and cyclone watch
  - the affected rooms (those at Hinga or Hinto)
  - the recommended actions and the attachment checkboxes
- **You add:** the school head, address, contact, SDS and LGU focal persons, and the learner and personnel counts (remembered for next time). Also add site observations, especially safe access to and from the school.
- **Preview & print:** a 3-page A4 document: the two Annex A pages in the JMC layout with signature and concurrence boxes, plus an **ALAB Readings Log** attachment. Print it, or choose *Save as PDF*, sign it, and send it to the SDS and LGU focal persons. If there is no reply within 1 hour, the school may proceed (JMC item 16.4).
- Nothing is sent anywhere; the form is made on the device.

Heat index decisions in ALAB follow **DepEd Memorandum No. 064, s. 2026** (4H). Suspension and resumption procedures follow **EO No. 130, s. 2026** and **JMC No. 01, s. 2026**.


## Heat tab layout (v17): "Today's decision"
The Heat tab now shows the decision first and keeps the technical details one tap away:
1. **The decision:** 4H level, heat index, what to do, and **one plain-language line** saying what the number is based on (your classroom thermometer, or outdoor weather and whether stations and forecasts agree).
2. **Add classroom reading:** the main button.
3. **Today's classroom readings (DM 064):** a checklist for **8:00 AM, 12:00 NN and 2:00 PM**, showing the heat index and 4H level of each reading, or *Reading due* / *Later* / *No reading*. Tap a slot to add a reading or open the log.
4. **Today, hour by hour**, then **Log** and **Annex A**.
5. **Details** (tap to open): how the number was decided, accuracy, *Show the heat index from* (triangulated / outdoor only / enter reading), temperature, humidity, PAGASA category, refresh, and *Save the current value to the log*.

Details starts closed on phones and open on laptops and desktops; each device remembers your last choice. Calculations and decision rules are unchanged. See `docs/compatibility.md` for the devices tested.

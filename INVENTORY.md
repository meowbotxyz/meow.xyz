# Meow reference inventory

Status: **partial — public-page inventory remains incomplete; authenticated Bio dashboard pages have now been inspected and implemented as browser-local demo screens.**

## Evidence and constraints
- [x] Safely inspect the supplied Meow ZIP without executing source code.
- [x] Read the source header, logo, stylesheet, pages, router, demo login, logout, and profile save logic.
- [x] Open the source login page without entering credentials.
- [x] Inspect the supplied Overview HTML and Overview / Analytics screenshots.
- [x] Measure public home, login, and one public profile at 1440, 1024, 768, and 390 CSS pixels.
- [x] Capture public-page screenshots at 1440 and 390 in temporary reference storage.
- [ ] Finish all-page inventory before expanding into unobserved dashboard pages.

The user's signed-in meow.xyz tab is available for read-only visual inventory. Source login credentials, cookies, and hidden authentication payloads must not be copied. The Lovable target requires TanStack Start, React, and its existing build tooling; the requested standalone plain-JavaScript runtime cannot replace that target.

Public reference captures show dynamic, rotating profile examples; these are not stable single screenshots. Profile captures show the initial animated background, not a verified entered profile. The initial profile had horizontal overflow at smaller widths; this observation must not be confused with a desired Meow behavior.

## Source Meow behavior
- [ ] Preserve the existing inline cat SVG logo and Meow name.
- [ ] Preserve simulated provider login and logout.
- [ ] Preserve dashboard guard.
- [ ] Preserve profile values and fix implicit input-ID globals.
- [ ] Extend routes, settings, live preview, and public profile after inventory completion.
- [ ] Verify save/readback, navigation, and mobile rendering.

## Detected reference dashboard navigation
| Page | Source path | Available evidence | Inventory status |
| --- | --- | --- | --- |
| Overview | /overview | exported HTML, desktop screenshot | Partial; mobile/states missing |
| Analytics | /analytics | desktop screenshot | Partial; HTML/mobile/states missing |
| Badges | /badge | navigation only | Missing |
| Settings | /setting | navigation only | Missing |
| Profiles | /profiles | navigation only | Missing |
| Domains | /domains | navigation only | Missing |
| Customize | /customize | navigation only | Missing |
| Metadata | /metadata | navigation only | Missing |
| Socials | /link | navigation only | Missing |
| Layout | /sections | navigation only | Missing |
| Widgets | /widget | navigation only | Missing |
| Couple | /couple | navigation only | Missing |
| Signatures | /signatures | navigation only | Missing |
| Templates | /templates | navigation only | Missing |
| Premium | pricing links / checkout in Overview HTML | partial hidden markup | Missing rendered states |
| Image Host | sidebar label | no rendered destination | Missing |

## Overview measurements extracted from supplied HTML
These are source measurements, not implementation tokens.
- Base document background: `#0a0a0a`.
- Overview text: `#ededed`; muted: `#8e8e93`.
- Buttons: height 36px, horizontal padding 14px, gap 8px; border `#26262b`; background `#151517`; radius 10px; font 1.3rem, weight 500.
- Button transitions: background / border-color `.15s ease`; hover background `#1c1c1f`.
- Primary button: border and background `#2f6df6`; text `#fff`; hover `#3d78f7`.
- Identity avatar: 56×56px, circular, cover; identity gap 16px.
- Identity heading: 2.6rem, weight 600, line-height 1.
- Identity caption: 1.4rem, margin-top 6px, gap 8px.
- Main / side grid: `minmax(0, 1fr) 400px`, gap 16px, margin-top 24px.
- Repeated cards: padding 22px, border `#1a1a1d`, radius 14px, background `#0c0c0d`.
- Stat grid: two equal columns, 12px gap; stat padding 18px; value 2.4rem, weight 600, line-height 1.
- Stat icon area: 34×34px, radius 10px, background `#111113`.
- Stat chip: padding 3px 8px, radius 7px, background `#111113`, text `#6ea0ff`, font 1.15rem.
- Chart bars: background `#1b2744`, radius 3px 3px 0 0, transition `.15s ease`.
- Provider controls: background `#1a1a1a`, border `#272727`; hover `#232323` / `#303030`; management icon controls 44×44px.

Observed Overview content: identity / profile link; dismissible hosting strip; QR identity card with copy/download controls; views, likes, alias usage, social count; 30-day chart; eight quick color palettes; username/alias/layout/security account actions; Discord/Google connection controls; completion checklist; recent activity. Export contains markup for profile management, QR image export, aliases, provider connection, and checkout dialogs. Rendered dialog states and action outcomes remain unverified; purchase values belong to the source, not to an established Meow billing policy.

Observed Analytics content: date-range selector; link clicks, click rate, views, average/day; suggestion area; view and event charts. Only the screenshot is available: selector choices, tooltips, data switching, lower sections, and mobile behavior remain unverified.

## Detected libraries and fonts
- Overview includes jQuery 3.6.0 and local scripts named panel-search, checkout, preview-window, color-picker, qrcode, toast, typewritter, and main.
- Stylesheet links include Font Awesome, Tippy scale, noUiSlider, and AOS. A linked stylesheet alone does not prove an initialized library or its version/configuration.
- Overview links local Be Vietnam Pro, Outfit, and Poppins font stylesheets. Exact font files/weights and all active assignments must still be inventoried.
- [ ] Extract complete animation timelines, keyframes, easing, and per-control states.
- [ ] Download permitted reference assets/fonts and record usage.
- [ ] Complete every dashboard page at desktop and mobile widths.

## Authenticated Bio dashboard observed during implementation
- `/customize`: four tabs (Chung, Kiểu dáng, Hiệu ứng, Màn vào); avatar, wallpaper, banner, audio, cursor, click sound, profile fields, Discord settings, and secondary tabs.
- `/metadata`: browser title/favicon/tab effect; embed type (Discord, Banner, Compact), image sizing, description/image fields, and preview.
- `/link`: social links with add, per-row URL, settings, and sortable cards.
- `/sections`: profile sections toggle; Grid, Classic, Compact, Banner, Lockscreen, Chat, Stack layouts; alignment and link sizing controls; configurable content rows.
- `/widget`: empty state, 0/3 counter, widget style control, and Discord/GitHub/Roblox/Steam/Minecraft widget categories.
- `/widget` → `/add-widget`: Discord Presence and Discord Invite have distinct forms. Presence needs a Discord User ID (minimum 10 digits) and exposes badge, guild-tag, decoration, and nameplate switches. Invite has three server-banner modes. Both share placement (top/bottom) and width (automatic/full/half) options. The page shows a pending-data preview when a real service response is unavailable.
- `/widget` style popup: button color choices (default, platform, bio, hidden); username and platform-icon options.
- `/link` social style popup: spacing slider, platform/custom icon color, custom color picker, and glow toggle.
- `/questions`: anonymous question button toggle and Inbox / Answered tabs.
- `/comments`: profile comments toggle, auto-show-new-comments toggle, visible and pinned counts, and ordered comment list.
- These pages now have local-demo counterparts. Uploaded media is stored in browser-local data URLs with a 1.5 MB per-file limit; real account integrations, premium gates, and external service responses are not simulated as connected services.
- Build was attempted but could not run because dependencies are not installed (`vite` unavailable); Bun is also unavailable in the environment.

## Public-page measured samples

### home — 1440px
Document size: 1440 × 5110px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `-2.88px`, measured box 742.84 × 139.50px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `-3.168px`, measured box 476.00 × 135.94px.
- input text: font ``; background `rgba(0, 0, 0, 0)`; radius `0px`; padding `0px 8px 0px 3px`; transition `all`.
- button button: font ``; background `rgba(0, 0, 0, 0)`; radius `0px`; padding `0px`; transition `all`.
- input range: font ``; background `rgba(255, 255, 255, 0.5)`; radius `4px`; padding `0px`; transition `all`.

### home — 1024px
Document size: 1024 × 6792px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `-2.0736px`, measured box 880.00 × 100.42px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `-2.40845px`, measured box 920.00 × 103.34px.
- input text: font ``; background `rgba(0, 0, 0, 0)`; radius `0px`; padding `0px 8px 0px 3px`; transition `all`.
- button button: font ``; background `rgba(0, 0, 0, 0)`; radius `0px`; padding `0px`; transition `all`.
- input range: font ``; background `rgba(255, 255, 255, 0.5)`; radius `4px`; padding `0px`; transition `all`.

### home — 768px
Document size: 768 × 6478px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `-2.61px`, measured box 600.00 × 126.42px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `-2.016px`, measured box 600.00 × 86.50px.
- input text: font ``; background `rgba(0, 0, 0, 0)`; radius `0px`; padding `0px 8px 0px 3px`; transition `all`.
- button button: font ``; background `rgba(0, 0, 0, 0)`; radius `0px`; padding `0px`; transition `all`.
- input range: font ``; background `rgba(255, 255, 255, 0.5)`; radius `4px`; padding `0px`; transition `all`.

### home — 390px
Document size: 390 × 6553px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `-2.1411px`, measured box 366.00 × 100.86px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `-2.016px`, measured box 360.00 × 86.50px.
- input text: font ``; background `rgba(0, 0, 0, 0)`; radius `0px`; padding `0px 8px 0px 3px`; transition `all`.
- button button: font ``; background `rgba(0, 0, 0, 0)`; radius `0px`; padding `0px`; transition `all`.
- input range: font ``; background `rgba(255, 206, 232, 0.5)`; radius `4px`; padding `0px`; transition `all`.

### login — 1440px
Document size: 1440 × 900px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `-0.5625px`, measured box 0.00 × 0.00px.
- input email: font ``; background `rgb(17, 17, 17)`; radius `15px`; padding `14px 16px`; transition `border-color 0.15s, box-shadow 0.4s`.
- input password: font ``; background `rgb(17, 17, 17)`; radius `15px`; padding `14px 16px`; transition `border-color 0.15s, box-shadow 0.4s`.
- button button: font ``; background `rgba(255, 255, 255, 0.05)`; radius `12px`; padding `8px`; transition `0.3s`.

### login — 1024px
Document size: 1024 × 900px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `-0.5625px`, measured box 0.00 × 0.00px.
- input email: font ``; background `rgb(17, 17, 17)`; radius `15px`; padding `14px 16px`; transition `border-color 0.15s, box-shadow 0.4s`.
- input password: font ``; background `rgb(17, 17, 17)`; radius `15px`; padding `14px 16px`; transition `border-color 0.15s, box-shadow 0.4s`.
- button button: font ``; background `rgba(255, 255, 255, 0.05)`; radius `12px`; padding `8px`; transition `0.3s`.

### login — 768px
Document size: 768 × 900px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `-0.5625px`, measured box 0.00 × 0.00px.
- input email: font ``; background `rgb(17, 17, 17)`; radius `15px`; padding `14px 16px`; transition `border-color 0.15s, box-shadow 0.4s`.
- input password: font ``; background `rgb(17, 17, 17)`; radius `15px`; padding `14px 16px`; transition `border-color 0.15s, box-shadow 0.4s`.
- button button: font ``; background `rgba(255, 255, 255, 0.05)`; radius `12px`; padding `8px`; transition `0.3s`.

### login — 390px
Document size: 390 × 900px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `-0.5125px`, measured box 0.00 × 0.00px.
- input email: font ``; background `rgb(17, 17, 17)`; radius `15px`; padding `14px 16px`; transition `border-color 0.15s, box-shadow 0.4s`.
- input password: font ``; background `rgb(17, 17, 17)`; radius `15px`; padding `14px 16px`; transition `border-color 0.15s, box-shadow 0.4s`.
- button button: font ``; background `rgba(255, 255, 255, 0.05)`; radius `12px`; padding `8px`; transition `0.3s`.

### profile — 1440px
Document size: 1440 × 900px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `normal`, measured box 0.00 × 0.00px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `normal`, measured box 503.00 × 23.75px.
- input text: font ``; background `rgb(28, 28, 28)`; radius `15px`; padding `10px 12px`; transition `0.3s`.
- button : font ``; background `rgba(0, 0, 0, 0)`; radius `0px`; padding `0px`; transition `all`.
- input hidden: font ``; background `rgba(0, 0, 0, 0)`; radius `0px`; padding `0px`; transition `all`.

### profile — 1024px
Document size: 1024 × 900px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `normal`, measured box 0.00 × 0.00px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `normal`, measured box 503.00 × 23.75px.
- input text: font ``; background `rgb(28, 28, 28)`; radius `15px`; padding `10px 12px`; transition `0.3s`.
- button : font ``; background `rgba(0, 0, 0, 0)`; radius `0px`; padding `0px`; transition `all`.
- input hidden: font ``; background `rgba(0, 0, 0, 0)`; radius `0px`; padding `0px`; transition `all`.

### profile — 768px
Document size: 855 × 1035px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `normal`, measured box 0.00 × 0.00px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `normal`, measured box 502.59 × 23.75px.
- input text: font ``; background `rgb(28, 28, 28)`; radius `15px`; padding `10px 12px`; transition `0.3s`.
- button : font ``; background `rgba(0, 0, 0, 0)`; radius `0px`; padding `0px`; transition `all`.
- input hidden: font ``; background `rgba(0, 0, 0, 0)`; radius `0px`; padding `0px`; transition `all`.

### profile — 390px
Document size: 462 × 900px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `normal`, measured box 0.00 × 0.00px.
- Heading: ``, color `rgb(255, 255, 255)`, letter spacing `normal`, measured box 151.50 × 21.88px.
- input text: font ``; background `rgb(28, 28, 28)`; radius `15px`; padding `10px 12px`; transition `0.3s`.
- button : font ``; background `rgba(0, 0, 0, 0)`; radius `0px`; padding `0px`; transition `all`.
- input hidden: font ``; background `rgba(0, 0, 0, 0)`; radius `0px`; padding `0px`; transition `all`.

## Verification checklist
- [ ] Public-page full-scroll and interaction inventory complete.
- [ ] Dashboard page/tab/modal inventory complete.
- [ ] Implementation complete.
- [ ] Desktop and mobile comparisons complete.
- [ ] Dashboard live-preview and public-profile save/readback complete.
- [ ] Console and runtime checks complete.

## Next evidence required
Supply HTML exports and desktop/mobile screenshots for the remaining dashboard pages above, including expanded tabs and safely opened dialogs. Exports must be handled without importing hidden credential fields. No account-changing source actions have been performed. Full fidelity cannot be claimed while this evidence is missing.

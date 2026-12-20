# Set up your shop — guide video (storyline A: guided screen tour)

GOAL:    A new shop owner finishes knowing the five things to set up, and where each one lives in the admin.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps. Plays at the top of /help/guides/getting-started.
TIME:    54 s x 30 = 1620 frames. Music bed (pending HeyGen sign-in), ~100 bpm, calm.

LOOK:    Product UI, the real Selltns admin rebuilt at 1:1 proportions.
         ground #EFEFEC flat, no texture. ink #18181B. muted #71717A. border #E4E4E7. card #FFFFFF.
         accent: brand green #0F9F6E (from logo-mark.png), only on: done ticks, the progress bar,
         "Always in stock" toggle, the step counter number. One accent focus per frame.
         Theme demo colour #C2410C (terracotta) appears only inside the storefront preview.
         display: Manrope 700, 76 px, tracking -2.5%, line-height 1.05 (step titles).
         body: Inter 400/500, 30 px for helper lines, UI text 15-17 px inside the browser.
         browser window: x 720, y 140, 1080 x 800, radius 18, shadow 0 30px 60px rgba(24,24,27,.12),
         1px border #E4E4E7. Inside: 48 px top bar with URL pill, 210 px sidebar, main area.
OBJECTS: browser window with URL; admin sidebar (logo mark + "Ama's Closet", nav list);
         checklist card (progress bar + 5 rows); store profile form (logo slot, phone field);
         theme template cards + palette swatches; payment method card (MTN MoMo); product form
         (photo, name, price, "Always in stock" toggle); storefront page; cursor (macOS arrow, black, white edge).
MOTION:  enter = expo.out 0.6-0.9 s; on-screen move (cursor, camera) = power2.inOut 0.55-0.8 s;
         exit = power3.in 0.25 s. Cursor press = scale 0.86 for 3 frames, back in 5 frames. No click rings.
         Words: blur 6px -> 0 + opacity, 0.14 s each, 0.07 s apart, no translate.
         Typing: 1 char per 2 frames. Pop-ins: scale 0.92 -> 1 + opacity, 0.3 s expo.out.
SHOTS:
  1  0.0-4.5   Logo mark lands, "Set up your shop" per word, helper "Five steps before your first customer." Silence -> bed.
  2  4.5-10.0  Browser enters from right (x+260 -> 0, 0.9 s expo.out). Dashboard, checklist 0 of 5. Camera pushes 1 -> 1.22 onto checklist.
               Left: "Your dashboard keeps the list." whoosh on entry.
  3  10.0-18.5 Step 1. Store profile: click logo slot -> logo pops in; click WhatsApp field -> types number; Save -> toast.
  4  18.5-26.5 Step 2. Theme: click "Bold"; click terracotta swatch -> previews flood to terracotta (0.4 s); Save -> toast.
  5  26.5-34.5 Step 3. Payment methods: Add method -> form; number + name type in; Save -> card with "Preferred".
  6  34.5-43.0 Step 4. Products: New product -> photo lands, name + price type, toggle "Always in stock" already on (accent);
               Save -> product card "In stock". Camera punch-in 1.3 on the toggle at 4.4-5.2 s.
  7  43.0-50.0 Step 5. Click "Visit storefront" -> iris from click into storefront (terracotta theme, Linen shirt);
               link bar at bottom, Copy link -> toast "Link copied".
  8  50.0-54.0 Payoff: dashboard checklist ticks 1..5 (0.12 s apart, pop each), title -> "Your shop is ready".
               Left: "Ready for your first order." Holds 2.5 s, dead still.
  Seams: one browser on one spot from shot 2 on; scene changes are blur swaps of the content only (ground never cuts),
  step 5 uses an iris from the click. Left column text swaps per word.
BANNED:  dark void; glow; purple/blue gradients; glass cards; cream paper + serif; "01/02" labels; monospace caps;
         everything centred; everything fading up; text moving while read; click rings; bounce on UI; logo in a corner;
         three cards in a row as decoration (the theme templates are real UI, so allowed); breathing/pulsing loops.
QA:      t=2.5 title readable; t=8 checklist readable at push; t=14 logo + number; t=23 terracotta previews;
         t=32 MoMo card; t=39.5 toggle punch-in; t=47.5 storefront + toast; t=53 all five ticked, "Your shop is ready".

# Review: Set up your shop (draft 1)

## Creative calls
- Storyline A (guided screen tour), picked by the person. B (one sale's story) and C (vertical tip clips) were not built.
- Captions only, no voiceover. The left column carries the step and where to tap. The browser stays in one spot from 4.5 s on, and only its content swaps, so the eye never has to find it again.
- The ending is honest to the product. The real checklist has five items and the last one is "Get your first order", so the video ends at 4 of 5 with that row highlighted, under "Ready for your first order."
- The UI is the real admin rebuilt in HTML with the same copy, at about 1.2× the app's type sizes so it reads at guide-page width.

## Measured
- `check`: no layout or lint errors.
- The 28 audio errors all come from the same cause: FFmpeg/ffprobe isn't installed on this machine.
- Review sheets (beats, seams, phone) all looked at.

## Kept on purpose
- `text_below_floor`: the UI text inside the browser is below 28 px. It's product UI, and the captions carry the meaning. Push-ins on the checklist (1.25×) and the stock toggle (1.4×) make the key details large.
- Contrast warnings are for placeholder text ("Upload logo", "Add photos") and white ticks on green. Both match the real app.

## Not checked
- Sound was placed by time only. It wasn't measured or heard, because there's no ffprobe.
- There's no music yet: the catalog needs a HeyGen sign-in.

## Weakest shot
- Step 5 (share). It's a lot in 7 s: a click, the iris into the storefront, the link bar, Copy and the toast. With more time I'd give it 1.5 s more.

# Google Flow prompts for Love biteee

Brand look: deep emerald (#0E3B2E), antique gold (#C8A24A), ivory (#FAF5E9), small touches of terracotta. Warm, premium, calm. Home-style South Indian food. Indian people and kitchens, nothing generic or foreign.

General rules for every clip
- No text, logos, captions or UI in the video. The website adds all text.
- 16:9, 1080p. Slow, smooth camera. Soft natural light. Shallow depth of field.
- No branded packaging, no real celebrities. Faces are fine but keep them natural and unposed.
- Make the first and last frame similar so the clip loops cleanly.

## Clip 1: hero background (becomes `public/media/hero.mp4`)
Used behind the hero at about 35 percent opacity, so it should be dark, moody and calm.

Prompt:
> Slow cinematic top-down shot of a dark green stone table. Hands arrange a South Indian meal on a brass thali: soft idli, a small steel bowl of sambar, ragi porridge, sliced guava and banana, roasted chana. Steam rises gently. Warm golden side light, deep emerald background, shallow depth of field, 24fps, slow gentle dolly in. Elegant, premium, calm. No text.

## Clip 2: how it works (becomes `public/media/how.mp4`)
Shown above the three steps. A short story: someone answers, sees their plan, eats well.

Prompt (generate as 3 short scenes and join them):
> Scene 1: A young Indian woman in a bright home kitchen types on her phone, smiles, sets the phone down beside a bowl of fresh fruit. Warm morning light.
> Scene 2: Macro close-up of a hand holding a phone, a soft green and gold ring on the screen filling smoothly, blurred kitchen behind. No readable text.
> Scene 3: The same kitchen, she shares a home-cooked meal of rice, dal, poriyal and curd with her family at a table. Happy, relaxed, golden light.
> Style: cinematic, natural, premium, emerald and gold colour grade, smooth camera moves, no text.

## Clip 3 (optional): plan delivered
Prompt:
> Cinematic close-up of a phone on a wooden table receiving an email, a hand picks it up, behind it a fresh breakfast of idli and sambar. Warm light, emerald and gold tones, shallow depth of field. No readable text.

## After you export from Flow
1. Download the mp4 files.
2. Compress them so the page stays fast. Aim for under 4 MB for the hero and under 8 MB for how-it-works.

```powershell
ffmpeg -i hero_raw.mp4 -an -vf "scale=1280:-2" -c:v libx264 -crf 28 -preset slow -movflags +faststart hero.mp4
ffmpeg -i how_raw.mp4  -an -vf "scale=1280:-2" -c:v libx264 -crf 28 -preset slow -movflags +faststart how.mp4
```

3. Put them in `public/media/` as `hero.mp4` and `how.mp4`. The page finds them on its own. Nothing else to edit.
4. Videos are skipped automatically for visitors who ask their device for reduced motion.

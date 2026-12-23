# Front-end refinement prompt

## 1. Role and goal

You are a senior product designer who writes production React and CSS. Refine the existing EduPlatform front end. It must be clearly better than two earlier versions:

- **Version 1** (commit `0d8d878`) had a logo, icons, dense and useful course cards, a closing call to action and a complete footer. It was generic, English only, and full of invented numbers.
- **Version 2** (commit `6b9d986`) has a strong promotional stage, large type and calm spacing. Its illustrations are grey placeholder lines, its cards say little, and its header and footer are bare.

Keep the scale and calm of version 2. Bring back the density and finish of version 1. The reference mood is Apple for restraint, and Megastudy or Daesung Mimac for how quickly a visitor sees which lectures exist.

## 2. Audience

Students in Myanmar, mostly on phones, often on slow connections. Burmese is the first language of the page. English and Korean must work equally well.

## 3. What must not change

- Every route, link, form, API call and behaviour. Accounts stay off in the public build.
- The meaning of the existing text, including the preview notice and "in preparation" states.
- Class names and structure used by `tests/browser.js`.
- No invented teachers, photos, ratings, student counts, prices, pass rates, discounts or countdowns.
- No new package, web font, tracking script or external request. No image files: draw with SVG and CSS.

## 4. The idea: a syllable is assembled

A Korean syllable is built from parts, and so is a lesson. Use that as the visual system.

- Consonant = gold, vowel = sky blue, final consonant = coral. The same three colours mean the same three things everywhere: the logo, the first slide, the syllable builder, the free lesson and the sample materials.
- On the first slide, 한 is drawn as separate SVG shapes that slide together once when the page opens. This is the only entrance animation on the site.
- Korean letters sit on writing-practice paper: a square with dashed centre lines.

## 5. Tokens

- Ink `#12284a`, body `#3a485d`, muted `#5a687d`, line `#dde4ee`, tint `#f4f6fa`, action `#0b5cc4`.
- Gold `#f5b93d`, sky `#8fc1f7`, coral `#f3917f`. Use these as fills behind ink-coloured letters, never as small text on white.
- One tone per exam (Korean blue, IELTS wine, GED green, IGCSE brown). A `tone-*` class sets `--exam` and `--exam-soft`, and every component reads those two variables.
- Radius: 28px for large surfaces, 20px for cards, 12px for controls, full for buttons.
- Two shadows only: resting and lifted. Cards rise 3px on hover. Buttons compress slightly when pressed.

## 6. Real content in every illustration

Replace each placeholder with a small, believable piece of the first lesson, "How Hangul syllables are built", translated into all three languages:

- **Video:** a player with a chalkboard showing ㅎ + ㅏ + ㄴ = 한, a caption, a timeline, the time, 360p and the estimated data use.
- **Handout:** a page with its title and three worked syllables.
- **Workbook:** exercises with practice squares to fill in.
- **Quiz:** the first question of the real level check with one answer chosen.
- **Summary:** the key sentence and three numbered points.

All of these are decoration: `aria-hidden`, and never the only place a fact appears.

## 7. Components

1. **Header:** a logo made of the three coloured parts, links with a clear current state, the free lesson as a tinted pill, and a styled language control. One row from 1200px.
2. **Stage:** four slides. The first has two actions and three short facts. Tabs stay, with previous and next buttons beside them. It never moves by itself.
3. **Exam cards:** the exam colour, a line drawing for each exam (practice paper, sound wave, parabola, right triangle), and the actual courses inside it.
4. **Study set:** the five materials from section 6 in an uneven grid. The video is the largest.
5. **Teachers:** no silhouettes. Show the subject drawing, "to be announced", what will be shown once verified, and the three steps: check, consent, announce.
6. **Course card:** cover with code and drawing, status, title, summary, the first three lessons with the free one marked, then level, lesson count, price state and a "view course" line.
7. **Korean path:** three steps on practice paper, connected by a line.
8. **Slow connection panel:** 10 minutes, 32 MB and a resume bar as visible measures, not only text.
9. **Closing call to action:** the free lesson and the level check.
10. **Footer:** ink background, links by group, the no-jobs-or-visas promise, and the company details that are still pending.

## 8. Inner pages

- **Course detail:** a cover in the exam colour, a sticky fact panel, "for you / not for you" with icons, a numbered lesson list with length and free marks.
- **Free lesson:** each step on its own surface, with the equation set in coloured tiles.
- **Level check:** a visible progress bar, numbered answers, and a result card with one mark per question.
- **Exam guide:** each exam as a surface in its tone. **Help:** questions with an open and close sign.
- **Account pages:** inherit the tokens. Do not change their behaviour.

## 9. Typography

- Burmese needs line height of at least 1.7, also in headings. Never clip stacked marks. No letter spacing on Burmese.
- Korean breaks between words. Headings are balanced.
- Text in illustrations may be small. Text people need is at least 14px.

## 10. Accessibility and performance

- Contrast of 4.5:1 for text. Visible focus. Touch targets of at least 44px. One `h1` on each page.
- Honour `prefers-reduced-motion`.
- No sideways page scrolling from 320px to 1920px.
- The public build may grow by at most 10 KB of compressed JavaScript and CSS together.

## 11. Order of work and checks

1. Add tokens, the drawings and the sample materials. 2. Header, footer, stage. 3. Home sections. 4. Inner pages.
5. Run lint, all tests and the browser walk-through in three languages at four widths.
6. Look at screenshots of every page on a phone and a desktop. Fix anything cramped, clipped, empty or misaligned, then look again.

Done means: all checks pass, nothing that worked before is missing, and each home section shows something specific to this service.

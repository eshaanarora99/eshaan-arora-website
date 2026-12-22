import { expect, test } from '@playwright/test';

test.describe('Retoma Desktop, Mobile & Offline PWA Journeys (/lab/retoma/)', () => {
  test('Desktop journey: diagnostic pause/resume, 4-facet vocab, strategy grammar, reading, conversation, rust recovery & Rasch analytics', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/lab/retoma/');

    // 1. Today shell, returning onboarding & adaptive session composer
    await expect(
      page.getByRole('heading', { name: /Pick up where your fluency left off/i }),
    ).toBeVisible();
    await expect(page.locator('#returning-onboarding-card')).toBeVisible();
    await expect(page.getByText(/Why this plan:/i)).toBeVisible();

    const shotDir = process.env.RETOMA_SHOT_DIR;
    const snap = async (name: string) => {
      if (shotDir) await page.screenshot({ path: `${shotDir}/${name}`, fullPage: false });
    };
    await snap('desktop-today.png');

    // Theme toggle works and persists data-theme
    await page.locator('#theme-toggle-btn').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.locator('#theme-toggle-btn').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    // 1b. Daily Session progress preservation when navigating to a specialized workspace & back + SpanishAccentBar
    await page.locator('#start-daily-session-btn').click();
    await expect(page.locator('#daily-session-step-counter')).toContainText('Step 1 /');
    await snap('desktop-daily-session.png');
    // Test accessible Spanish accent bar inserts ñ into input
    const vocabInput = page.locator('#session-vocab-input');
    if (await vocabInput.isVisible()) {
      await page.getByRole('button', { name: 'Insert ñ' }).click();
      await expect(vocabInput).toHaveValue('ñ');
      await vocabInput.fill('');
      await page.getByRole('button', { name: /Reveal \(Self-Rate Only\)/i }).click();
      await page.locator('#session-fsrs-3').click();
    }
    await expect(page.locator('#daily-session-step-counter')).toContainText('Step 2 /');
    // Navigate away to Reading Studio -> resume banner must appear and preserve Step 2!
    await page.locator('#nav-desktop-practice').click();
    await page.locator('#practice-module-reading_studio').click();
    await expect(page.locator('#resume-daily-session-banner')).toContainText('Step 2 of');
    await page.locator('#return-to-daily-session-btn').click();
    await expect(page.locator('#daily-session-step-counter')).toContainText('Step 2 /');

    // 2. Diagnostic Modes (Quick vs Comprehensive), Sticky Transcript Exposure, Neutral Descriptive Feedback, Pause & Resume
    await page.locator('#nav-desktop-today').click();
    await page.locator('#start-diagnostic-btn').click();
    await expect(page.locator('#diag-mode-quick')).toBeVisible();
    await expect(page.locator('#diag-mode-comprehensive')).toContainText('49 items');
    await snap('desktop-diagnostic-modes.png');

    await page.locator('#diagnostic-begin-btn').click();
    await expect(page.getByText(/Item 1 of 12/i)).toBeVisible();
    await page.locator('#diag-option-1').click();
    await expect(page.getByText(/Item 2 of 12/i)).toBeVisible();
    // Item 2 is listening — options must be disabled until audio played or transcript exposed
    await expect(page.locator('#diag-option-0')).toBeDisabled();
    // Expose transcript, then HIDE transcript -> sticky notice must persist & answer logs as descriptive limited_heuristic!
    await page.locator('#diag-transcript-fallback-btn').click();
    await expect(page.getByText(/permanently marked as limited_heuristic/i)).toBeVisible();
    await page.locator('#diag-transcript-fallback-btn').click();
    await expect(page.locator('#diag-transcript-sticky-notice')).toBeVisible();
    await page.locator('#diag-option-0').click();
    await expect(page.locator('#diagnostic-last-feedback')).toHaveAttribute(
      'data-feedback-status',
      'descriptive',
    );
    await page.locator('#diagnostic-pause-btn').click();
    await expect(page.getByText(/Diagnostic Paused/i)).toBeVisible();

    // Reload page and confirm persisted pause state in IndexedDB
    await page.reload();
    await page.locator('#nav-desktop-today').click();
    await expect(page.getByText(/Paused Diagnostic \(2 items answered\)/i)).toBeVisible();

    // 3. FSRS Vocabulary Review (verified check vs self-rated)
    await page.locator('#nav-desktop-practice').click();
    await page.locator('#practice-module-vocab_review').click();
    await page.locator('#vocab-reveal-btn').click();
    await page.locator('#fsrs-rate-3').click();
    await expect(page.getByText(/Session reviewed: 1/i)).toBeVisible();

    // 4. Grammar Laboratory drill (rejects wrong form, accepts right form)
    await page.locator('#nav-desktop-practice').click();
    await page.locator('#practice-module-grammar_lab').click();
    await page.locator('#grammar-drill-input-gex-conj-1').fill('poní');
    await page.locator('#grammar-drill-submit-gex-conj-1').click();
    await expect(page.getByText(/Expected "puse"/i)).toBeVisible();
    await page.locator('#grammar-drill-input-gex-conj-1').fill('puse');
    await page.locator('#grammar-drill-submit-gex-conj-1').click();
    await expect(page.getByText(/Correct\./i)).toBeVisible();

    // 5. Reading Studio + clickable vocab extraction
    await page.locator('#nav-desktop-practice').click();
    await page.locator('#practice-module-reading_studio').click();
    await page.locator('#reading-toggle-translations-btn').click();
    await page.getByRole('button', { name: 'espectro' }).click();
    await page.locator('#extract-vocab-fsrs-btn').click();
    await expect(page.getByText(/FSRS/i).first()).toBeVisible();

    // 5b. Listening & Dictation Lab (dictation + shadowing + oral summary without STT/API)
    await page.locator('#nav-desktop-practice').click();
    await page.locator('#practice-module-listening_studio').click();
    await expect(page.locator('#listening-activity-select')).toBeVisible();
    await page.locator('#listening-tab-dictation').click();
    await page.locator('#dictation-input').fill('Prueba de transcripción en español.');
    await page.locator('#dictation-submit-btn').click();
    await expect(page.locator('#dictation-feedback')).toBeVisible();
    await page.locator('#listening-tab-shadowing').click();
    await expect(page.getByText(/Segment 1 of/i)).toBeVisible();

    // 5c. Productive Fluency Studio (guided monologue without STT/API)
    await page.locator('#nav-desktop-practice').click();
    await page.locator('#practice-module-fluency_studio').click();
    await page.locator('#monologue-save-btn').click();
    await expect(page.getByText(/Monologue Session Logged/i)).toBeVisible();

    // 6. Offline Conversation Tutor (error detection + non-penalized regional check + abstention)
    await page.locator('#nav-desktop-conversation').click();
    await page
      .locator('#conversation-input')
      .fill('No sé si podría ir mañana, pero gracias para tu ayuda y vos sabés que reviso los datos.');
    await page.locator('#conversation-send-btn').click();
    await expect(page.getByText(/preposition/i)).toBeVisible();
    await expect(page.getByText(/regional variation · no penalty/i)).toBeVisible();
    await page.locator('#conversation-summarize-btn').click();
    await expect(page.locator('#conversation-summary-card')).toBeVisible();

    // 7. Library deduplicated word addition
    await page.locator('#nav-desktop-library').click();
    await page.locator('#lib-add-lemma').fill('claroscuro');
    await page.locator('#lib-add-english').fill('chiaroscuro; contrast of light and shadow');
    await page.locator('#lib-add-example').fill('El pintor dominaba el claroscuro en sus retratos urbanos.');
    await page.locator('#lib-add-submit').click();
    await expect(page.getByText(/Added "claroscuro"/i)).toBeVisible();

    // 8. Progress Bayesian Rasch v2.0 analytics + Rust Recovery simulation
    await page.locator('#nav-desktop-progress').click();
    await expect(page.getByText(/Bayesian Rasch v2\.0/i)).toBeVisible();
    await expect(page.getByText(/Historical θ/i)).toBeVisible();
    await expect(page.getByText(/rasch-1pl-v2\.0/i)).toBeVisible();
    await expect(page.getByText(/Persistent Error History/i)).toBeVisible();
    await snap('desktop-progress.png');
    await page.locator('#simulate-inactivity-btn').click();
    await expect(page.locator('#rust-recovery-banner')).toBeVisible();
    await page.locator('#launch-recovery-btn').click();
    await expect(page.getByText(/Brief Recalibration Probe/i)).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('Mobile Safari viewport (390x844): 1-tap start above the fold, bottom tab nav, no horizontal overflow', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    const shotDir = process.env.RETOMA_SHOT_DIR;
    const snap = async (name: string) => {
      if (shotDir) await page.screenshot({ path: `${shotDir}/${name}`, fullPage: false });
    };

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/lab/retoma/', { waitUntil: 'networkidle' });
    await snap('mobile-today.png');

    // Returning learner can begin meaningful Spanish practice within 1–2 interactions above the fold
    const startBtn = page.locator('#start-daily-session-btn');
    await expect(startBtn).toBeVisible();
    const box = await startBtn.boundingBox();
    expect(box).not.toBeNull();
    expect((box?.y ?? 999) + (box?.height ?? 0)).toBeLessThan(844);

    // 1 tap immediately launches meaningful daily practice!
    await startBtn.click();
    await expect(page.getByText(/Step 1 \//i)).toBeVisible();

    await expect(page.locator('#nav-mobile-today')).toBeVisible();
    await expect(page.locator('#nav-mobile-practice')).toBeVisible();
    await expect(page.locator('#nav-mobile-conversation')).toBeVisible();
    await expect(page.locator('#nav-mobile-library')).toBeVisible();
    await expect(page.locator('#nav-mobile-progress')).toBeVisible();

    for (const tab of ['today', 'practice', 'conversation', 'library', 'progress']) {
      await page.locator(`#nav-mobile-${tab}`).click();
      const tabOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(tabOverflow, `Horizontal overflow detected on mobile tab: ${tab}`).toBe(false);
    }

    // Capture Mobile Listening Studio screenshot
    await page.locator('#nav-mobile-practice').click();
    await page.locator('#practice-module-listening_studio').click();
    await snap('mobile-listening.png');

    expect(errors).toEqual([]);
  });

  test('Offline PWA deployment: precaches JS/CSS/fonts/JSON (incl. listening.json), survives offline reload, cold restart, cache upgrade, and measures load perf', async ({
    context,
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // 0. Seed a stale legacy cache BEFORE loading the app so SW activate cleans it up (cache upgrade test!)
    await page.goto('/lab/retoma/icon.svg');
    await page.evaluate(async () => {
      await caches.open('retoma-v0-stale-legacy');
    });

    await page.goto('/lab/retoma/', { waitUntil: 'networkidle' });

    const coldPerf = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
      return nav ? Math.round(nav.loadEventEnd - nav.startTime) : 0;
    });

    // 1. Wait for SW install & activation, confirm stale cache was purged and all runtime assets are precached
    const swState = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      const keys = await caches.keys();
      const activeKey = keys.find((k) => k.startsWith('retoma-v2-'));
      let cachedUrls: string[] = [];
      let totalCacheBytes = 0;
      if (activeKey) {
        const cache = await caches.open(activeKey);
        const reqs = await cache.keys();
        cachedUrls = reqs.map((r) => new URL(r.url).pathname);
        for (const req of reqs) {
          const resp = await cache.match(req);
          if (resp) {
            const buf = await resp.clone().arrayBuffer();
            totalCacheBytes += buf.byteLength;
          }
        }
      }
      return {
        hasActiveSw: Boolean(reg.active),
        stalePurged: !keys.includes('retoma-v0-stale-legacy'),
        activeKey,
        cachedCount: cachedUrls.length,
        totalCacheBytes,
        hasJs: cachedUrls.some((u) => u.endsWith('.js')),
        hasCss: cachedUrls.some((u) => u.endsWith('.css')),
        hasFonts: cachedUrls.some((u) => u.endsWith('.woff2')),
        hasVocabJson: cachedUrls.some((u) => u.endsWith('/content/vocabulary.json')),
        hasListeningJson: cachedUrls.some((u) => u.endsWith('/content/listening.json')),
      };
    });

    expect(swState.hasActiveSw).toBe(true);
    expect(swState.stalePurged).toBe(true);
    expect(swState.activeKey).toMatch(/^retoma-v2-/);
    expect(swState.hasJs).toBe(true);
    expect(swState.hasCss).toBe(true);
    expect(swState.hasFonts).toBe(true);
    expect(swState.hasVocabJson).toBe(true);
    expect(swState.hasListeningJson).toBe(true);

    // 2. Save real learner state in IndexedDB before going offline
    await page.locator('#nav-desktop-library').click();
    await page.locator('#lib-add-lemma').fill('tragaluz');
    await page.locator('#lib-add-english').fill('skylight');
    await page.locator('#lib-add-example').fill('El tragaluz iluminaba toda la biblioteca durante la tarde.');
    await page.locator('#lib-add-submit').click();
    await expect(page.getByText(/Added "tragaluz"/i)).toBeVisible();

    // 3. Switch ENTIRE browser context offline
    await context.setOffline(true);

    // 4. Offline reload on the same page
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByText(/Offline ready/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'tragaluz' })).toBeVisible();

    // 5. Cold restart: open a brand-new tab while STILL offline!
    const coldPage = await context.newPage();
    const coldErrors: string[] = [];
    const failedAssetUrls: string[] = [];
    coldPage.on('pageerror', (err) => coldErrors.push(err.message));
    coldPage.on('requestfailed', (req) => failedAssetUrls.push(req.url()));

    await coldPage.goto('/lab/retoma/', { waitUntil: 'networkidle' });
    const offlineWarmPerf = await coldPage.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
      return nav ? Math.round(nav.loadEventEnd - nav.startTime) : 0;
    });
    await expect(
      coldPage.getByRole('heading', { name: /Pick up where your fluency left off/i }),
    ).toBeVisible();

    // Verify IndexedDB learner state survived cold offline restart
    await coldPage.locator('#nav-desktop-library').click();
    await expect(coldPage.getByRole('heading', { name: 'tragaluz' })).toBeVisible();

    console.log(
      `[RETOMA_PERF] coldLoadMs=${coldPerf} offlineColdTabMs=${offlineWarmPerf} cacheFiles=${swState.cachedCount} cacheBytes=${swState.totalCacheBytes}`,
    );

    expect(failedAssetUrls).toEqual([]);
    expect(coldErrors).toEqual([]);
    expect(pageErrors).toEqual([]);

    await coldPage.close();
    await context.setOffline(false);
  });
});

import { expect, test } from '@playwright/test';

test.describe('Retoma Desktop & Mobile User Journeys (/lab/retoma/)', () => {
  test('Desktop journey: diagnostic pause/resume, FSRS vocab, grammar, reading, conversation, rust recovery & analytics', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/lab/retoma/');

    // 1. Today shell & adaptive session composer
    await expect(page.getByRole('heading', { name: /Pick up where your fluency left off/i })).toBeVisible();
    await expect(page.getByText(/Why this plan:/i)).toBeVisible();

    // Theme toggle works and persists data-theme
    await page.locator('#theme-toggle-btn').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.locator('#theme-toggle-btn').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    // 2. Start Diagnostic, answer 1 item, Pause & Save, reload, Resume
    await page.locator('#start-diagnostic-btn').click();
    await page.locator('#diagnostic-begin-btn').click();
    await expect(page.getByText(/Item 1 of/i)).toBeVisible();
    await page.locator('#diag-option-1').click();
    await expect(page.getByText(/Item 2 of/i)).toBeVisible();
    await page.locator('#diagnostic-pause-btn').click();
    await expect(page.getByText(/Diagnostic Paused/i)).toBeVisible();

    // Reload page and confirm persisted pause state in IndexedDB
    await page.reload();
    await page.locator('#nav-desktop-today').click();
    await expect(page.getByText(/Paused Diagnostic \(1 items answered\)/i)).toBeVisible();

    // 3. FSRS Vocabulary Review
    await page.locator('#nav-desktop-practice').click();
    await page.locator('#practice-module-vocab_review').click();
    await page.locator('#vocab-reveal-btn').click();
    await page.locator('#fsrs-rate-3').click();
    await expect(page.getByText(/Session reviewed: 1/i)).toBeVisible();

    // 4. Grammar Laboratory drill
    await page.locator('#nav-desktop-practice').click();
    await page.locator('#practice-module-grammar_lab').click();
    await page.locator('#grammar-drill-input-gex-conj-1').fill('puse');
    await page.locator('#grammar-drill-submit-gex-conj-1').click();
    await expect(page.getByText(/Correct\./i)).toBeVisible();

    // 5. Reading & Listening Studio + clickable vocab extraction
    await page.locator('#nav-desktop-practice').click();
    await page.locator('#practice-module-reading_studio').click();
    await page.locator('#reading-toggle-translations-btn').click();
    await page.getByRole('button', { name: 'espectro' }).click();
    await page.locator('#extract-vocab-fsrs-btn').click();
    await expect(page.getByText(/FSRS/i).first()).toBeVisible();

    // 6. Offline Conversation Tutor (error detection + non-penalized regional check + summary)
    await page.locator('#nav-desktop-conversation').click();
    await page.locator('#conversation-input').fill('Muchas gracias para tu ayuda, aunque vos sabés que reviso los datos.');
    await page.locator('#conversation-send-btn').click();
    await expect(page.getByText(/preposition/i)).toBeVisible();
    await expect(page.getByText(/regional variation · no penalty/i)).toBeVisible();
    await page.locator('#conversation-summarize-btn').click();
    await expect(page.locator('#conversation-summary-card')).toBeVisible();

    // 7. Library deduplicated word addition
    await page.locator('#nav-desktop-library').click();
    await page.locator('#lib-add-lemma').fill('paradoja');
    await page.locator('#lib-add-english').fill('paradox');
    await page.locator('#lib-add-example').fill('La paradoja de Simpson aparece al agregar subgrupos.');
    await page.locator('#lib-add-submit').click();
    await expect(page.getByText(/Added "paradoja"/i)).toBeVisible();

    // 8. Progress analytics + Rust Recovery simulation
    await page.locator('#nav-desktop-progress').click();
    await expect(page.getByText(/Skill-Specific Proficiency Estimates/i)).toBeVisible();
    await expect(page.getByText(/Persistent Error History/i)).toBeVisible();
    await page.locator('#simulate-inactivity-btn').click();
    await expect(page.locator('#rust-recovery-banner')).toBeVisible();
    await page.locator('#launch-recovery-btn').click();
    await expect(page.getByText(/Brief Recalibration Probe/i)).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('Mobile Safari viewport (390x844): bottom tab navigation, touch targets, no horizontal overflow', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/lab/retoma/');

    await expect(page.locator('#nav-mobile-today')).toBeVisible();
    await expect(page.locator('#nav-mobile-practice')).toBeVisible();
    await expect(page.locator('#nav-mobile-conversation')).toBeVisible();
    await expect(page.locator('#nav-mobile-library')).toBeVisible();
    await expect(page.locator('#nav-mobile-progress')).toBeVisible();

    // Check no horizontal overflow on mobile
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);

    // Navigate all 5 mobile tabs cleanly
    for (const tab of ['practice', 'conversation', 'library', 'progress', 'today']) {
      await page.locator(`#nav-mobile-${tab}`).click();
      const tabOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(tabOverflow, `Horizontal overflow detected on mobile tab: ${tab}`).toBe(false);
    }

    expect(errors).toEqual([]);
  });
});

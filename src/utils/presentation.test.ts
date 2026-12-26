import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampSlideIndex,
  computeChartScale,
  formatAnimatedStep,
  formatViNumber,
  mergeSlidesWithOverrides,
  parseAnimatedValue,
  parseDeckOverridesJson,
  validateDeckIntegrity,
} from './presentation';
import {
  analyzeFinancialData,
  analyzeMatrixTable,
  analyzeSlideComposition,
  autoBalanceSlideLayout,
  parseTabularPaste,
  parseViNumberString,
  recommendChartKinds,
} from './smartSlideEngine';
import { slidesData } from '../data/slidesData';

test('slidesData provides the complete 22-slide KIDO Nhóm 6 presentation (18 core slides + 4 chapter openers) matching the PDF with zero FPT or raw-reference leakage', () => {
  const report = validateDeckIntegrity(slidesData);
  assert.equal(
    report.totalSlides,
    22,
    'KIDO Nhóm 6 deck must contain exactly 22 slides (18 core content + 4 chapter openers)'
  );
  assert.equal(report.darkSlideCount, 1, 'Expected 1 dark slide (closing slide)');
  assert.ok(report.lightRatio >= 0.9, 'Expected >= 90% light slides for KIDO FMCG Tinh Hoa design');
  assert.deepEqual(report.chaptersPresent, [1, 2, 3, 4], 'All 4 chapters from PDF must be present');
  assert.equal(report.isValid, true, `Validation errors: ${report.errors.join('; ')}`);

  // Verify all 4 chapter opening slides (section-divider) exist before Chapters 1, 2, 3, 4
  const sectionOpeners = slidesData.filter((s) => s.layout === 'section-divider');
  assert.equal(sectionOpeners.length, 4, 'Deck must retain all 4 chapter opening slides');
  assert.deepEqual(
    sectionOpeners.map((s) => ({
      id: s.id,
      ch: s.chapterNumber,
      idx: s.sectionMeta?.chapterIndex,
      theme: s.theme,
    })),
    [
      { id: 3, ch: 1, idx: '01', theme: 'light' },
      { id: 6, ch: 2, idx: '02', theme: 'light' },
      { id: 13, ch: 3, idx: '03', theme: 'light' },
      { id: 17, ch: 4, idx: '04', theme: 'light' },
    ],
    'Each chapter must open with a redesigned light editorial section-divider slide'
  );
  for (const opener of sectionOpeners) {
    assert.ok((opener.sectionMeta?.topics.length ?? 0) >= 3, `Chapter ${opener.chapterNumber} opener must list at least 3 roadmap topics`);
  }

  // Slide 1 — Cover metadata
  assert.equal(slidesData[0].id, 1);
  assert.equal(slidesData[0].layout, 'cover');
  assert.equal(slidesData[0].theme, 'light');
  assert.ok(slidesData[0].title.toUpperCase().includes('QUẢN TRỊ CHẤT LƯỢNG'));
  assert.ok(slidesData[0].title.includes('KIDO'));
  assert.ok(slidesData[0].coverMeta?.university.includes('VĂN LANG'));
  assert.equal(slidesData[0].coverMeta?.instructor, 'TS. Nguyễn Lan Hương');
  assert.equal(slidesData[0].coverMeta?.members?.length, 6, 'Cover must list all 6 Nhóm 6 members');

  // Slide 7 — Interactive horizontal bar chart (46 / 38 / 9 / 8, total 101%)
  const chartSlide = slidesData[6];
  assert.equal(chartSlide.layout, 'data-chart');
  assert.equal(chartSlide.chart?.config.kind, 'horizontal-bar');
  assert.deepEqual(chartSlide.chart?.config.series[0]?.values, [46, 38, 9, 8]);

  // Slide 14 — Ishikawa Fishbone diagram (6 branches) + sideNotes
  const ishikawaSlide = slidesData[13];
  assert.equal(ishikawaSlide.layout, 'ishikawa-fishbone');
  assert.ok(ishikawaSlide.ishikawa, 'Must include dedicated Ishikawa Fishbone slide');
  assert.equal(ishikawaSlide.ishikawa.topBranches.length, 3);
  assert.equal(ishikawaSlide.ishikawa.bottomBranches.length, 3);
  assert.equal(ishikawaSlide.ishikawa.effectTitle, 'Sai lệch khối lượng bánh');
  assert.equal(ishikawaSlide.ishikawa.originalImageUrl, './images/kido_pdf/hinh_3_1_ishikawa.png');

  // Verify all mandatory PDF diagrams & 5S/ATTP photos are included
  const diagramUrls = slidesData.flatMap((s) => s.diagram?.items.map((i) => i.imageUrl) ?? []);
  for (const requiredImg of [
    './images/kido_pdf/hinh_1_1_pdca.png',
    './images/kido_pdf/hinh_2_2_qcms.png',
    './images/kido_pdf/hinh_2_3_qa_qc.png',
    './images/kido_pdf/hinh_2_4_co_cau_qa.png',
    './images/kido_pdf/hinh_2_5_so_do_van_hanh.png',
    './images/kido_pdf/hinh_2_6_5s_sap_xep.jpg',
    './images/kido_pdf/hinh_2_7_fpd_su_co.png',
    './images/kido_pdf/hinh_2_8_khieu_nai_tra_hang.png',
    './images/kido_pdf/hinh_3_2_coq.png',
    './images/kido_pdf/hinh_b1_thap_attp.png',
    './images/kido_pdf/hinh_b2_phan_loai_tai_lieu.png',
    './images/kido_pdf/hinh_b3_5s_sach_se.jpg',
    './images/kido_pdf/hinh_b4_5s_san_soc.jpg',
    './images/kido_pdf/hinh_b5_5s_san_sang.jpg',
  ]) {
    assert.ok(diagramUrls.includes(requiredImg), `Missing required PDF figure: ${requiredImg}`);
  }

  // Slide 21 — 90-Day Pilot Timeline + 2 operational forms
  const pilotSlide = slidesData[20];
  assert.equal(pilotSlide.layout, 'process-timeline');
  assert.equal(pilotSlide.timeline?.steps.length, 4);
  assert.equal(pilotSlide.timeline?.formsSummary?.length, 2);

  // Slide 22 — Closing slide with 4 management lessons and 6 Nhóm 6 members
  const closingSlide = slidesData[21];
  assert.equal(closingSlide.layout, 'closing-qa');
  assert.equal(closingSlide.closing?.actionPillars.length, 4);
  assert.equal(closingSlide.closing?.teamMembers.length, 6);

  // Verify exact PDF figures and strict zero FPT / Nhóm 5 leakage
  const serialized = JSON.stringify(slidesData);
  for (const keyFact of [
    '19.044',
    '9.054',
    '101%',
    '14/16',
    '0/2',
    '90 ngày',
    '84 vụ',
    '2.301',
    '36 vụ',
    '6,21%',
    '1,77 tỷ USD',
    '6,81%',
    '300 tấn',
    '450.000',
  ]) {
    assert.ok(serialized.includes(keyFact), `Missing verified PDF figure: ${keyFact}`);
  }
  assert.equal(/\bFPT\b|Nhóm 5\b|Nhom 5\b/i.test(serialized), false, 'Deck must not contain FPT or Nhóm 5');

  // Verify zero on-slide duration timestamps (excluding speakerNotes and KIDO's "5 phút làm 3S" program name)
  const visibleWithoutNotes = slidesData.map(({ speakerNotes: _notes, ...rest }) => rest);
  const visibleSerialized = JSON.stringify(visibleWithoutNotes).replace(/5\s*phút\s*làm\s*3S/giu, '');
  assert.equal(
    /\b\d+[.,]?\d*\s*phút\b|phút\s*\d+/iu.test(visibleSerialized),
    false,
    'Slide surfaces must never display duration timestamps (keep timing cues in speakerNotes only)'
  );

  // Verify speakerNotes word budget for 17-minute presentation (2,200 - 2,500 Vietnamese words)
  let totalNoteWords = 0;
  for (const s of slidesData) {
    assert.ok(s.speakerNotes.length >= 2, `Slide ${s.id} should include structured speakerNotes`);
    totalNoteWords += s.speakerNotes.join(' ').trim().split(/\s+/).filter(Boolean).length;
  }
  assert.ok(
    totalNoteWords >= 2200 && totalNoteWords <= 2500,
    `Total speakerNotes words should be 2200-2500 for 17-min pacing, got ${totalNoteWords}`
  );
});

test('parseAnimatedValue and formatAnimatedStep handle Vietnamese KPI numbers cleanly', () => {
  const rev = parseAnimatedValue('70.112.825 triệu đồng');
  assert.equal(rev.canAnimate, true);
  assert.equal(rev.target, 70112825);
  assert.equal(rev.useThousandsDot, true);
  assert.equal(formatAnimatedStep(rev, 1), '70.112.825 triệu đồng');
  assert.ok(formatAnimatedStep(rev, 0.5).includes('triệu đồng'));

  const neg = parseAnimatedValue('−701.128 triệu');
  assert.equal(neg.canAnimate, true);
  assert.equal(neg.prefix, '−');
  assert.equal(neg.target, 701128);
  assert.equal(formatAnimatedStep(neg, 1), '−701.128 triệu');

  const cagr = parseAnimatedValue('+18,4%/năm');
  assert.equal(cagr.canAnimate, true);
  assert.equal(cagr.decimals, 1);
  assert.equal(formatAnimatedStep(cagr, 1), '+18,4%/năm');

  const range = parseAnimatedValue('26,7% – 28,7%');
  assert.equal(range.canAnimate, false);
  assert.equal(formatAnimatedStep(range, 0.5), '26,7% – 28,7%');
});

test('mergeSlidesWithOverrides and parseDeckOverridesJson persist and validate slide edits', () => {
  const editedSlide = { ...slidesData[1], title: 'Tiêu đề tùy chỉnh' };
  const merged = mergeSlidesWithOverrides(slidesData, { [editedSlide.id]: editedSlide });
  assert.equal(merged[1].title, 'Tiêu đề tùy chỉnh');
  assert.equal(merged[0].title, slidesData[0].title);

  const json = JSON.stringify({
    2: editedSlide,
    999: { id: 999, title: 'Out of bounds', layout: 'big-kpi' },
  });
  const parsed = parseDeckOverridesJson(json);
  assert.ok(parsed);
  assert.equal(parsed[2]?.title, 'Tiêu đề tùy chỉnh');
  assert.equal(parsed[999], undefined);
  assert.equal(parseDeckOverridesJson('not-json'), null);
});

test('clampSlideIndex keeps index strictly within bounds', () => {
  assert.equal(clampSlideIndex(-5, 56), 0);
  assert.equal(clampSlideIndex(24, 56), 24);
  assert.equal(clampSlideIndex(99, 56), 55);
  assert.equal(clampSlideIndex(0, 0), 0);
});

test('computeChartScale computes clean ticks including negative values', () => {
  const scale = computeChartScale([-1013604, -701128, 109949], true);
  assert.ok(scale.min <= -1013604);
  assert.ok(scale.max >= 109949);
  assert.ok(scale.ticks.includes(0));
  assert.ok(scale.ticks.length >= 3);
});

test('formatViNumber formats decimals using Vietnamese locale', () => {
  const formatted = formatViNumber(70112.82, 2);
  assert.ok(formatted.includes('70') && formatted.includes('112'));
});

test('smartSlideEngine parses Word/Excel tables, analyzes trends, recommends charts, and balances layouts', () => {
  // Vietnamese number parsing
  assert.equal(parseViNumberString('70.112.825'), 70112825);
  assert.equal(parseViNumberString('16,02%'), 16.02);
  assert.equal(parseViNumberString('−1.446.699'), -1446699);
  assert.equal(parseViNumberString('+23,42%'), 23.42);
  assert.equal(parseViNumberString('N/A'), null);

  // Word/Excel TSV paste -> ChartConfig + MatrixTable
  const pasted = [
    'Chỉ tiêu (triệu đồng)\t2021\t2022\t2023\t2024\t2025',
    'Doanh thu thuần\t35.657.263\t44.009.528\t52.617.901\t62.848.794\t70.112.825',
    'Lợi nhuận sau thuế\t5.349.301\t6.491.343\t7.788.050\t9.427.423\t11.232.339',
  ].join('\n');
  const parsed = parseTabularPaste(pasted);
  assert.ok(parsed, 'Should parse Vietnamese Word/Excel TSV table');
  assert.equal(parsed.chartConfig.labels.length, 5);
  assert.equal(parsed.chartConfig.series.length, 2);
  assert.equal(parsed.chartConfig.series[0].values[4], 70112825);
  assert.equal(parsed.chartConfig.yAxisUnit, 'triệu đồng');
  assert.equal(parsed.matrixTable.rows.length, 2);

  // Financial trend analysis (CAGR, peak/trough, insights)
  const analysis = analyzeFinancialData(parsed.chartConfig);
  assert.equal(analysis.isTimeSeries, true);
  assert.ok(analysis.seriesStats[0].cagr !== null && Math.abs(analysis.seriesStats[0].cagr - 18.42) < 0.2);
  assert.ok(analysis.insights.length >= 3, 'Should generate at least 3 trend/CAGR/extrema insights');

  // Chart recommendations for diverse financial data patterns
  const sensitivityRecs = recommendChartKinds({
    kind: 'grouped-bar',
    labels: ['Giảm 1% tăng trưởng DT', 'Tỷ giá JPY/USD +5%', 'Lãi suất vay +100 bps'],
    yAxisUnit: 'triệu đồng',
    series: [{ name: 'Tác động LNTT', color: '#F37021', values: [-701128, 109949, -1013604] }],
  });
  assert.equal(sensitivityRecs[0].kind, 'horizontal-bar', 'Should recommend horizontal-bar for sensitivity scenarios');
  assert.equal(sensitivityRecs.length, 3);

  const stacked100Recs = recommendChartKinds({
    kind: 'grouped-bar',
    labels: ['2021', '2025'],
    yAxisUnit: '%',
    series: [
      { name: 'Nợ phải trả', color: '#F37021', values: [60.0, 56.5] },
      { name: 'Vốn chủ sở hữu', color: '#0066B3', values: [40.0, 43.5] },
    ],
  });
  assert.equal(stacked100Recs[0].kind, 'stacked-100', 'Should recommend stacked-100 when series sum to 100%');

  const waterfallRecs = recommendChartKinds({
    kind: 'waterfall',
    labels: ['LNTT 2024', 'LN thuần HĐKD', 'Lãi thuần TC', 'LNTT 2025'],
    yAxisUnit: 'triệu đồng',
    series: [{ name: 'Cầu nối LNTT', color: '#0066B3', values: [11069667, 480197, 1180905, 13043633] }],
  });
  assert.equal(waterfallRecs[0].kind, 'waterfall', 'Should recommend waterfall for profit bridge');

  // Matrix table direct analysis
  const mxAnalysis = analyzeMatrixTable(parsed.matrixTable);
  assert.ok(mxAnalysis.chartConfig && mxAnalysis.analysis);

  // Slide composition profiling & auto-balance layout
  const syntheticChartSlide = {
    ...slidesData[1],
    layout: 'data-chart' as const,
    chart: {
      config: parsed.chartConfig,
      insights: [{ label: 'Chỉ số mẫu', value: '100%', text: 'Nhận định mẫu', accent: 'blue' as const }],
    },
  };
  assert.equal(analyzeSlideComposition(syntheticChartSlide).profile, 'data-visual');

  const driftedSlide = {
    ...slidesData[1],
    blockTransforms: { 'table-box': { dx: 48, dy: 36 } },
    textStyles: { title: { fontSize: 'xl' as const, color: '#C8102E' } },
  };
  const { balancedSlide, summary } = autoBalanceSlideLayout(driftedSlide);
  assert.deepEqual(balancedSlide.blockTransforms, {});
  assert.deepEqual(balancedSlide.textStyles, {});
  assert.ok(summary.includes('căn thẳng') || summary.includes('chuẩn hóa'));
});

test('buildPptxDeck generates a valid OOXML .pptx archive for KIDO starter slides', async () => {
  const { buildPptxDeck, formatSpeakerNotes, sanitizeHex } = await import('./exportPptx');

  assert.equal(sanitizeHex('#c8102e'), 'C8102E');
  assert.equal(sanitizeHex('invalid'), 'C8102E');
  assert.ok(formatSpeakerNotes(slidesData[0]).includes('Slide 1'));

  let progressCalls = 0;
  const pptx = buildPptxDeck(slidesData, {
    onProgress: () => {
      progressCalls += 1;
    },
  });

  assert.equal(progressCalls, slidesData.length, `Should process all ${slidesData.length} slides`);

  const raw = (await pptx.write({ outputType: 'uint8array' })) as Uint8Array;
  assert.ok(raw.byteLength > 20_000, `Expected substantial .pptx binary, got ${raw.byteLength} bytes`);
  // OOXML .pptx files are ZIP archives starting with magic bytes "PK" (0x50, 0x4B)
  assert.equal(raw[0], 0x50, 'PPTX archive must start with ZIP byte P');
  assert.equal(raw[1], 0x4b, 'PPTX archive must start with ZIP byte K');
});

test('curated KIDO bakery QC image assets exist with zero FPT references', async () => {
  const { ALL_IMAGE_KEYS, DEFAULT_IMAGE_ASSETS, getSlideVisualImages } = await import(
    '../data/assets'
  );
  assert.equal(ALL_IMAGE_KEYS.length, 8, 'Expected 8 mapped image asset keys for schema compatibility');
  for (const key of ALL_IMAGE_KEYS) {
    const asset = DEFAULT_IMAGE_ASSETS[key];
    assert.ok(asset.src.startsWith('./images/kido_'), `Asset ${key} should point to KIDO bakery imagery`);
    assert.equal(/\bfpt\b/i.test(JSON.stringify(asset)), false, `Asset ${key} must not contain FPT strings`);
  }

  const withImages = slidesData.filter((s) => getSlideVisualImages(s).length > 0);
  assert.ok(withImages.length >= 1, 'Sample content slide should have KIDO imagery attached');
});

test('editorHelpers supports lossless 11-layout switching, matrix<->chart conversion, slide CRUD, and JSON round-trip', async () => {
  const {
    convertSlideToLayout,
    createFreeformBlock,
    createNewSlideAfter,
    deleteSlideAt,
    duplicateSlideAt,
    LAYOUT_PRESETS,
    parseProjectState,
    reorderSlides,
    serializeProjectState,
    snapToGrid,
  } = await import('./editorHelpers');
  const { buildPptxDeck } = await import('./exportPptx');

  assert.equal(LAYOUT_PRESETS.length, 11, 'Should expose exactly 11 layout presets including blank canvas');
  assert.equal(snapToGrid(19, 12), 24);
  assert.equal(snapToGrid(5, 12), 0);

  // Lossless switch across all 11 presets
  const sample = slidesData[1];
  for (const preset of LAYOUT_PRESETS) {
    const converted = convertSlideToLayout(sample, preset.layout, preset.imagePosition);
    assert.equal(converted.layout, preset.layout);
    assert.equal(converted.title, sample.title);
    assert.deepEqual(converted.speakerNotes, sample.speakerNotes);
  }

  // Lossless chart -> ecosystem-matrix and ecosystem-matrix -> data-chart
  const chartSample = convertSlideToLayout(sample, 'data-chart');
  const asMatrix = convertSlideToLayout(chartSample, 'ecosystem-matrix', undefined, true);
  assert.equal(asMatrix.layout, 'ecosystem-matrix');
  assert.equal(asMatrix.hideMediaStrip, true);
  assert.ok((asMatrix.matrix?.table.rows.length ?? 0) >= 1);

  const asChart = convertSlideToLayout({ ...asMatrix, chart: undefined }, 'data-chart');
  assert.equal(asChart.layout, 'data-chart');
  assert.ok((asChart.chart?.config.series.length ?? 0) >= 1);

  // Reorder, duplicate, create, delete (also verify no FPT copy in newly created slides)
  const duped = duplicateSlideAt(slidesData, 1);
  assert.equal(duped.length, slidesData.length + 1);
  assert.ok(duped[2].title.includes('(Bản sao)'));

  const reordered = reorderSlides(duped, 0, 2);
  assert.equal(reordered[2].id, duped[0].id);

  const added = createNewSlideAfter(duped, 0);
  assert.equal(added.length, slidesData.length + 2);
  assert.equal(/\bfpt\b/i.test(JSON.stringify(added[1])), false, 'Newly created slide must not contain FPT');

  const deleted = deleteSlideAt(added, 1);
  assert.equal(deleted.length, slidesData.length + 1);

  // Freeform blocks + JSON serialization round-trip
  const blockText = createFreeformBlock('text');
  const blockImg = createFreeformBlock('image');
  const blockChart = createFreeformBlock('chart');
  assert.equal(blockChart.chartConfig?.kind, 'grouped-bar');

  const slideWithBlocks = {
    ...convertSlideToLayout(slidesData[1], 'bento-gallery'),
    freeBlocks: [blockText, blockImg, blockChart],
  };
  const photoSlide = convertSlideToLayout(slidesData[1], 'photo-showcase');
  const stacked100Slide = {
    ...chartSample,
    chart: chartSample.chart
      ? {
          ...chartSample.chart,
          config: { ...chartSample.chart.config, kind: 'stacked-100' as const },
        }
      : undefined,
  };

  const json = serializeProjectState({
    slides: [slideWithBlocks, photoSlide, stacked100Slide],
    customLogoUrl: 'data:image/png;base64,iVBORw0KGgo=',
    customImages: { campus: 'https://example.com/kido-bakery.jpg' },
  });
  const parsed = parseProjectState(json, slidesData);
  assert.ok(parsed);
  assert.equal(parsed.slides.length, 3);
  assert.equal(parsed.slides[0].freeBlocks?.length, 3);
  assert.equal(parsed.customImages.campus, 'https://example.com/kido-bakery.jpg');

  // Verify PPTX builds cleanly for bento-gallery, photo-showcase, and stacked-100 charts
  const pptx = buildPptxDeck([slideWithBlocks, photoSlide, stacked100Slide]);
  const bin = (await pptx.write({ outputType: 'uint8array' })) as Uint8Array;
  assert.equal(bin[0], 0x50);
  assert.equal(bin[1], 0x4b);
});

test('Firebase RBAC enforces 3-tier roles, email normalization, and rejects unverified emails', async () => {
  const {
    buildViewOnlyShareUrl,
    canManageEditors,
    canUserEdit,
    FIXED_ADMIN_EMAIL,
    isPresenceFresh,
    isValidEmailAddress,
    mergeCloudSlidesWithOrder,
    normalizeEmail,
    resolveUserRole,
    stripUndefinedDeep,
  } = await import('../firebase/rbac');

  assert.equal(FIXED_ADMIN_EMAIL, 'nhgb2605@gmail.com');
  assert.equal(normalizeEmail('  NHGB2605@Gmail.COM  '), 'nhgb2605@gmail.com');
  assert.equal(isValidEmailAddress('  Member.Nhom5@vanlanguni.vn '), true);
  assert.equal(isValidEmailAddress('invalid-email'), false);

  // Guest / unauthenticated -> viewer
  const guestRole = resolveUserRole(null, false);
  assert.equal(guestRole, 'viewer');
  assert.equal(canUserEdit(guestRole), false);
  assert.equal(canManageEditors(guestRole), false);

  // Unverified spoofed Admin email MUST be rejected to viewer!
  const spoofedAdmin = resolveUserRole(
    { email: 'nhgb2605@gmail.com', emailVerified: false },
    true
  );
  assert.equal(spoofedAdmin, 'viewer');

  // Verified fixed Admin -> admin (even if not in allowed_editors)
  const adminRole = resolveUserRole(
    { email: '  NHGB2605@GMAIL.COM ', emailVerified: true },
    false
  );
  assert.equal(adminRole, 'admin');
  assert.equal(canUserEdit(adminRole), true);
  assert.equal(canManageEditors(adminRole), true);

  // Verified Collaborator in allowed_editors -> editor (cannot manage editors)
  const editorRole = resolveUserRole(
    { email: 'collaborator@gmail.com', emailVerified: true },
    true
  );
  assert.equal(editorRole, 'editor');
  assert.equal(canUserEdit(editorRole), true);
  assert.equal(canManageEditors(editorRole), false);

  // Verified user NOT in allowed_editors -> viewer
  const otherSignedInRole = resolveUserRole(
    { email: 'outsider@gmail.com', emailVerified: true },
    false
  );
  assert.equal(otherSignedInRole, 'viewer');
  assert.equal(canUserEdit(otherSignedInRole), false);

  // Deep undefined stripping for Firestore native Map writes
  const cleaned = stripUndefinedDeep({
    id: 1,
    title: 'FPT',
    optional: undefined,
    nested: { keep: 'ok', drop: undefined, arr: [1, undefined, { a: 2, b: undefined }] },
  });
  assert.equal('optional' in cleaned, false);
  assert.equal('drop' in cleaned.nested, false);
  assert.equal(cleaned.nested.arr.length, 2);

  // Cloud slide merge respects slideOrder and falls back cleanly
  const customSlide2 = { ...slidesData[1], title: 'Cloud Updated Slide 2' };
  const merged = mergeCloudSlidesWithOrder(
    { '2': customSlide2 },
    ['2', '1'],
    slidesData.slice(0, 2)
  );
  assert.equal(merged.length, 2);
  assert.equal(merged[0].id, 2);
  assert.equal(merged[0].title, 'Cloud Updated Slide 2');
  assert.equal(merged[1].id, 1);

  // View-only share URL strips transient params
  assert.equal(
    buildViewOnlyShareUrl('https://fpt-deck.app/?slide=5&demoRole=admin#top'),
    'https://fpt-deck.app/?slide=5'
  );

  // Presence freshness check
  const now = 1_700_000_000_000;
  assert.equal(isPresenceFresh(now - 30_000, now, 120_000), true);
  assert.equal(isPresenceFresh(now - 200_000, now, 120_000), false);
});

test('Provisioned username/password helpers normalize identifiers, validate passwords, and block admin escalation', async () => {
  const {
    canManageEditors,
    canUserEdit,
    FIXED_ADMIN_EMAIL,
    generateStrongPassword,
    isPasswordAuthProvider,
    PROVISIONED_USER_DOMAIN,
    resolveLoginIdentifierToEmail,
    resolveUserRole,
    validateProvisionedPassword,
  } = await import('../firebase/rbac');

  // Short username -> <user>@fpt-deck.app
  const shortUser = resolveLoginIdentifierToEmail('  Nhom5_Hoang ');
  assert.deepEqual(shortUser, {
    email: `nhom5_hoang@${PROVISIONED_USER_DOMAIN}`,
    username: 'nhom5_hoang',
  });

  // Full email -> normalized lowercase
  const fullEmail = resolveLoginIdentifierToEmail('  Member.FPT@vanlanguni.vn ');
  assert.deepEqual(fullEmail, {
    email: 'member.fpt@vanlanguni.vn',
    username: 'member.fpt@vanlanguni.vn',
  });

  // Provisioned domain email maps username back to short name
  const domainEmail = resolveLoginIdentifierToEmail(`anh.thu@${PROVISIONED_USER_DOMAIN}`);
  assert.deepEqual(domainEmail, {
    email: `anh.thu@${PROVISIONED_USER_DOMAIN}`,
    username: 'anh.thu',
  });

  // Invalid identifiers rejected
  assert.equal(resolveLoginIdentifierToEmail(''), null);
  assert.equal(resolveLoginIdentifierToEmail('ab'), null);
  assert.equal(resolveLoginIdentifierToEmail('bad user!'), null);
  assert.equal(resolveLoginIdentifierToEmail('not-an@email'), null);

  // Password validation
  assert.equal(validateProvisionedPassword('12345').ok, false);
  assert.equal(validateProvisionedPassword('Fpt@2026').ok, true);
  assert.equal(validateProvisionedPassword('a'.repeat(129)).ok, false);

  // Strong password generator
  const generated = generateStrongPassword(12);
  assert.equal(generated.length, 12);
  assert.equal(validateProvisionedPassword(generated).ok, true);
  assert.equal(generateStrongPassword(4).length, 8);

  // Provider detection
  assert.equal(
    isPasswordAuthProvider({ email: 'a@fpt-deck.app', providerData: [{ providerId: 'password' }] }),
    true
  );
  assert.equal(
    isPasswordAuthProvider({ email: 'a@gmail.com', providerData: [{ providerId: 'anonymous' }] }),
    false
  );

  // Admin FIXED_ADMIN_EMAIL signing in via Firebase Email/Password -> admin!
  const passwordAdmin = resolveUserRole(
    {
      email: FIXED_ADMIN_EMAIL,
      emailVerified: false,
      providerData: [{ providerId: 'password' }],
    },
    false
  );
  assert.equal(passwordAdmin, 'admin');
  assert.equal(canUserEdit(passwordAdmin), true);
  assert.equal(canManageEditors(passwordAdmin), true);

  // Provisioned password user in allowed_editors -> editor (cannot manage editors)
  const provisionedEditor = resolveUserRole(
    {
      email: `nhom5_hoang@${PROVISIONED_USER_DOMAIN}`,
      emailVerified: false,
      providerData: [{ providerId: 'password' }],
    },
    true
  );
  assert.equal(provisionedEditor, 'editor');
  assert.equal(canUserEdit(provisionedEditor), true);
  assert.equal(canManageEditors(provisionedEditor), false);

  // Password user NOT in allowed_editors -> viewer
  const ungrantedPasswordUser = resolveUserRole(
    {
      email: `stranger@${PROVISIONED_USER_DOMAIN}`,
      emailVerified: false,
      providerData: [{ providerId: 'password' }],
    },
    false
  );
  assert.equal(ungrantedPasswordUser, 'viewer');
  assert.equal(canUserEdit(ungrantedPasswordUser), false);
});

test('Viewer export lockout blocks PDF and PPTX export functions when canEdit is false; dual-mode 16:9 PPTX works for Editors', async () => {
  const { exportSlidesToPdf } = await import('./exportPdf');
  const {
    buildVisualFidelityPptxDeck,
    buildPptxDeck,
    exportSlidesToPptx,
  } = await import('./exportPptx');
  const { createGifFreeformBlock, createIconFreeformBlock } = await import('./editorHelpers');

  // Strict function-level RBAC guard: Viewer (canEdit: false) MUST be blocked immediately
  const blockedPdf = await exportSlidesToPdf({
    slides: slidesData.slice(0, 2),
    canEdit: false,
    prepareSlideNode: async () => null,
  });
  assert.equal(blockedPdf, null, 'exportSlidesToPdf must immediately return null when canEdit is false');

  const blockedPptx = await exportSlidesToPptx(slidesData.slice(0, 2), {
    canEdit: false,
    mode: 'editable',
  });
  assert.equal(blockedPptx, null, 'exportSlidesToPptx must immediately return null when canEdit is false');

  // Mode 1: Visual-fidelity 16:9 PPTX (full-bleed rendered slide image)
  const dummyPng =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const mode1Pptx = buildVisualFidelityPptxDeck(slidesData.slice(0, 2), [dummyPng, dummyPng]);
  const mode1Raw = (await mode1Pptx.write({ outputType: 'uint8array' })) as Uint8Array;
  assert.equal(mode1Raw[0], 0x50);
  assert.equal(mode1Raw[1], 0x4b);

  // Mode 2: Editable 16:9 PPTX with Icon + GIF freeform blocks and 2x chart PNG snapshot
  const { convertSlideToLayout } = await import('./editorHelpers');
  const iconBlk = createIconFreeformBlock({
    iconKey: 'ai-chip',
    iconColor: '#C8102E',
    iconLabel: 'Kiểm soát QC KIDO',
  });
  const gifBlk = createGifFreeformBlock({
    gifUrl: dummyPng,
    imageCaption: 'Demo GIF',
  });
  const chartSlide = convertSlideToLayout(slidesData[1], 'data-chart');
  const enrichedSlide = {
    ...chartSlide,
    boxStyle: 'insight-callout' as const,
    freeBlocks: [iconBlk, gifBlk],
  };
  const mode2Pptx = buildPptxDeck([enrichedSlide], {
    capturedChartImages: { [enrichedSlide.id]: dummyPng },
    capturedFreeBlockImages: {
      [enrichedSlide.id]: {
        [iconBlk.id]: dummyPng,
        [gifBlk.id]: dummyPng,
      },
    },
  });
  const mode2Raw = (await mode2Pptx.write({ outputType: 'uint8array' })) as Uint8Array;
  assert.equal(mode2Raw[0], 0x50);
  assert.equal(mode2Raw[1], 0x4b);
});

test('ExecutiveIcons semantic matcher and 5 Corporate Box styles work deterministically', async () => {
  const { EXECUTIVE_ICON_CATALOG, pickSemanticIconForText } = await import(
    '../components/ExecutiveIcons'
  );
  const {
    BOX_STYLE_OPTIONS,
    classifyTrendDirection,
    getExecutiveBoxChrome,
  } = await import('../components/BoxStyleHelpers');

  assert.equal(EXECUTIVE_ICON_CATALOG.length, 10, 'Should provide 10 built-in executive SVG icons');
  assert.equal(pickSemanticIconForText('Cảnh báo rủi ro điểm kiểm soát CCP'), 'risk-alert');
  assert.equal(pickSemanticIconForText('Dây chuyền tự động & cảm biến truy xuất nguồn gốc'), 'ai-chip');
  assert.equal(pickSemanticIconForText('Luân chuyển tồn kho FEFO chuỗi cung ứng'), 'cash-flow');
  assert.equal(pickSemanticIconForText('Chứng nhận an toàn thực phẩm ISO 22000 và HACCP'), 'shield-check');
  assert.equal(pickSemanticIconForText('Tăng trưởng năng suất & hiệu quả sản xuất'), 'growth-trend');

  assert.equal(BOX_STYLE_OPTIONS.length, 5, 'Should expose exactly 5 corporate box styles');
  for (const opt of BOX_STYLE_OPTIONS) {
    const chrome = getExecutiveBoxChrome(opt.id, 'blue');
    assert.ok(chrome.containerClass.length > 0);
  }
  assert.equal(classifyTrendDirection('+18,4%'), 'up');
  assert.equal(classifyTrendDirection('−0,79 đ.%'), 'down');
  assert.equal(classifyTrendDirection('Ổn định 5 năm'), 'neutral');
});

test('Live collaboration helpers assign stable colors, describe editing fields, and accept remote peer edits immediately', async () => {
  const {
    describeEditingField,
    pickCollaboratorColor,
    shouldAcceptRemoteSlideUpdate,
  } = await import('../firebase/rbac');

  // Admin always receives KIDO Crimson Red; collaborators receive deterministic palette hex
  assert.equal(pickCollaboratorColor('nhgb2605@gmail.com', 'admin'), '#C8102E');
  const peerColorA = pickCollaboratorColor('member_lan@fpt-deck.app', 'editor');
  const peerColorB = pickCollaboratorColor('member_lan@fpt-deck.app', 'editor');
  assert.equal(peerColorA, peerColorB);
  assert.match(peerColorA, /^#[0-9A-Fa-f]{6}$/);

  // Human-readable Vietnamese labels for active editing fields
  assert.equal(describeEditingField('title'), 'Đang sửa Tiêu đề slide');
  assert.equal(describeEditingField('kpi-0-value'), 'Đang sửa Chỉ số KPI');
  assert.equal(describeEditingField('drag:chart-card'), 'Đang kéo vị trí khối');
  assert.equal(describeEditingField('resize:media-box'), 'Đang đổi kích thước khối');
  assert.equal(describeEditingField('drawer:chart'), 'Đang chỉnh Biểu đồ & Số liệu');
  assert.equal(describeEditingField(''), '');

  // Critical sync guarantee: edits from ANOTHER collaborator MUST NEVER be blocked by local dirty window
  const now = 1_750_000_000_000;
  const futureDirtyUntil = now + 5_000;
  assert.equal(
    shouldAcceptRemoteSlideUpdate('nhom5_lan@fpt-deck.app', 'nhgb2605@gmail.com', futureDirtyUntil, now),
    true,
    'Admin must immediately receive edits written by a collaborator even during a local dirty window'
  );
  assert.equal(
    shouldAcceptRemoteSlideUpdate('nhgb2605@gmail.com', 'nhom5_lan@fpt-deck.app', futureDirtyUntil, now),
    true,
    'Collaborator must immediately receive edits written by Admin'
  );
  // Own echo during local dirty window is safely ignored to avoid cursor jump
  assert.equal(
    shouldAcceptRemoteSlideUpdate('nhom5_lan@fpt-deck.app', 'nhom5_lan@fpt-deck.app', futureDirtyUntil, now),
    false
  );
  // Own update after dirty window expires is accepted
  assert.equal(
    shouldAcceptRemoteSlideUpdate('nhom5_lan@fpt-deck.app', 'nhom5_lan@fpt-deck.app', now - 10, now),
    true
  );
  // Guest viewer (localNormalizedEmail === null) always accepts updates immediately
  assert.equal(
    shouldAcceptRemoteSlideUpdate('nhom5_lan@fpt-deck.app', null, futureDirtyUntil, now),
    true
  );
});

test('Undo/Redo history, blank slide, table/chart insertion, element hiding, and independent per-slot images work cleanly', async () => {
  const {
    convertSlideToLayout,
    createBlankSlideAfter,
    createChartFreeformBlock,
    createInitialHistory,
    createTableFreeformBlock,
    hideSlideElement,
    MAX_HISTORY_STEPS,
    pushHistorySnapshot,
    redoHistory,
    restoreHiddenElements,
    undoHistory,
  } = await import('./editorHelpers');
  const { buildPptxDeck } = await import('./exportPptx');

  // 1. Undo/Redo history with rapid-edit coalescing & cap
  const baseSnap = {
    slides: slidesData.slice(0, 2),
    currentIndex: 0,
    customLogoUrl: null,
    customImages: {},
  };
  let hist = createInitialHistory();
  hist = pushHistorySnapshot(hist, { ...baseSnap, coalesceKey: 'edit-slide-1' }, 1000);
  // Same coalesceKey within 700ms should NOT add a duplicate stack frame
  const editedSnap1 = {
    ...baseSnap,
    slides: baseSnap.slides.map((s, i) => (i === 0 ? { ...s, title: 'T1' } : s)),
  };
  hist = pushHistorySnapshot(hist, { ...editedSnap1, coalesceKey: 'edit-slide-1' }, 1300);
  assert.equal(hist.past.length, 1, 'Rapid edits with same coalesceKey should coalesce into 1 undo step');

  // Different timestamp (>700ms) pushes a new undo frame
  const editedSnap2 = {
    ...baseSnap,
    slides: baseSnap.slides.map((s, i) => (i === 0 ? { ...s, title: 'T2' } : s)),
  };
  hist = pushHistorySnapshot(hist, { ...editedSnap1, coalesceKey: 'edit-slide-1' }, 2500);
  assert.equal(hist.past.length, 2);

  const undo1 = undoHistory(hist, editedSnap2);
  assert.ok(undo1.restored);
  assert.equal(undo1.restored.slides[0].title, 'T1');
  assert.equal(undo1.nextHistory.future.length, 1);

  const undo2 = undoHistory(undo1.nextHistory, undo1.restored);
  assert.ok(undo2.restored);
  assert.equal(undo2.restored.slides[0].title, slidesData[0].title);

  const redo1 = redoHistory(undo2.nextHistory, undo2.restored);
  assert.ok(redo1.restored);
  assert.equal(redo1.restored.slides[0].title, 'T1');

  // Cap enforcement
  let capped = createInitialHistory();
  for (let i = 0; i < MAX_HISTORY_STEPS + 15; i += 1) {
    capped = pushHistorySnapshot(capped, baseSnap, i * 1000);
  }
  assert.equal(capped.past.length, MAX_HISTORY_STEPS);

  // 2. Blank slide creation + Editable Team Roster & Blank Table + 5 Chart presets
  const withBlank = createBlankSlideAfter(slidesData.slice(0, 2), 0);
  assert.equal(withBlank.length, 3);
  assert.equal(withBlank[1].layout, 'blank');
  assert.equal(withBlank[1].title, 'Slide trắng mới');

  const rosterTable = createTableFreeformBlock('group-roster');
  assert.equal(rosterTable.kind, 'table');
  assert.equal(rosterTable.tableData?.rows.length, 4, 'Clean editable team roster template should have 4 placeholder rows');
  assert.equal(/\bfpt\b|Đặng Anh Thư/i.test(JSON.stringify(rosterTable)), false);

  const blankTable = createTableFreeformBlock('blank');
  assert.equal(blankTable.kind, 'table');
  assert.equal(blankTable.tableData?.headers.length, 4);

  const chartKinds = ['grouped-bar', 'line', 'donut', 'horizontal-bar', 'waterfall'] as const;
  const chartBlocks = chartKinds.map((k) => createChartFreeformBlock(k));
  chartBlocks.forEach((blk, idx) => {
    assert.equal(blk.kind, 'chart');
    assert.equal(blk.chartConfig?.kind, chartKinds[idx]);
    assert.equal(/\bfpt\b/i.test(JSON.stringify(blk)), false);
  });

  // 3. Element hide / restore (idempotent)
  const hiddenOnce = hideSlideElement(slidesData[1], 'split-media');
  const hiddenTwice = hideSlideElement(hiddenOnce, 'split-media');
  assert.deepEqual(hiddenTwice.hiddenElements, ['split-media']);
  const restored = restoreHiddenElements(hiddenTwice);
  assert.deepEqual(restored.hiddenElements, []);

  // 4. Independent per-slot images (mutating slot A customUrl never leaks to slot B)
  const splitBase = convertSlideToLayout(slidesData[1], 'split-image');
  const slideA = {
    ...splitBase,
    splitMedia: splitBase.splitMedia
      ? { ...splitBase.splitMedia, customImageUrl: 'https://example.com/only-slide-a.jpg' }
      : undefined,
  };
  const slideB = { ...splitBase };
  assert.equal(slideA.splitMedia?.customImageUrl, 'https://example.com/only-slide-a.jpg');
  assert.equal(slideB.splitMedia?.customImageUrl, undefined);

  // 5. PPTX export supports blank slide + native table + chart freeform blocks
  const populatedBlank = {
    ...withBlank[1],
    title: 'Bảng phân công & Biểu đồ KIDO',
    freeBlocks: [rosterTable, chartBlocks[0]],
  };
  const pptx = buildPptxDeck([populatedBlank]);
  const raw = (await pptx.write({ outputType: 'uint8array' })) as Uint8Array;
  assert.equal(raw[0], 0x50);
  assert.equal(raw[1], 0x4b);

  // 6. Legacy Firestore cloud slide heading normalization strips 3.1-style prefixes while preserving table refs
  const { normalizeCloudSlideHeadings, stripSectionNumberPrefix } = await import('../firebase/rbac');
  assert.equal(stripSectionNumberPrefix('3.1. Kiểm soát nguyên liệu · Bảng 3.1'), 'Kiểm soát nguyên liệu · Bảng 3.1');
  assert.equal(stripSectionNumberPrefix('3.1 & 3.2. Kiểm định bao bì'), 'Kiểm định bao bì');
  assert.equal(stripSectionNumberPrefix('4.5. Bảng 4.10 & 4.6. Kết luận'), 'Bảng 4.10 & Kết luận');
  assert.equal(stripSectionNumberPrefix('Mục 3.1 – 3.7'), '6 Nhóm Chỉ tiêu');
  const legacyCloudSlide = {
    ...slidesData[1],
    kicker: '3.1. Kiểm soát nguyên liệu · Bảng 3.1',
  };
  assert.equal(normalizeCloudSlideHeadings(legacyCloudSlide).kicker, 'Kiểm soát nguyên liệu');
});

test('Firestore slide codec losslessly encodes nested arrays (tables & matrices), sanitizes invalid fields, and stays within 1MB', async () => {
  const {
    decodeSlideFromFirestore,
    encodeSlideForFirestore,
    estimateFirestoreDocBytes,
    hasNestedArrays,
  } = await import('../firebase/rbac');
  const { convertSlideToLayout, createBlankSlideAfter, createChartFreeformBlock, createTableFreeformBlock } = await import(
    './editorHelpers'
  );

  // 1. Starter slides + converted matrix slide must encode cleanly with zero nested arrays
  const slidesToVerify = [...slidesData, convertSlideToLayout(slidesData[1], 'ecosystem-matrix')];
  let matrixCount = 0;
  for (const slide of slidesToVerify) {
    if (slide.matrix?.table.rows?.length) {
      matrixCount += 1;
      assert.equal(
        hasNestedArrays(slide),
        true,
        `Raw matrix slide ${slide.id} contains string[][] nested arrays`
      );
    }
    const encoded = encodeSlideForFirestore(slide);
    assert.equal(
      hasNestedArrays(encoded),
      false,
      `Encoded slide ${slide.id} must NEVER contain nested arrays for Firestore`
    );
    assert.ok(
      estimateFirestoreDocBytes(encoded) < 200_000,
      `Encoded slide ${slide.id} should be well under 1MB`
    );
    const decoded = decodeSlideFromFirestore(encoded);
    assert.deepEqual(
      decoded,
      JSON.parse(JSON.stringify(slide)),
      `Slide ${slide.id} must round-trip losslessly through Firestore codec`
    );
  }
  assert.ok(matrixCount >= 1, `Expected >= 1 matrix slide verified, got ${matrixCount}`);

  // 2. Blank slide with editable Team Roster table + blank custom table + chart block
  const blankDeck = createBlankSlideAfter(slidesData.slice(0, 1), 0);
  const rosterTable = createTableFreeformBlock('group-roster');
  const customTable = createTableFreeformBlock('blank');
  const chartBlock = createChartFreeformBlock('waterfall');
  const blankWithTables = {
    ...blankDeck[1],
    title: 'Bảng phân công & Biểu đồ KIDO',
    freeBlocks: [rosterTable, customTable, chartBlock],
  };

  assert.equal(hasNestedArrays(blankWithTables), true, 'Raw table block has string[][] rows');
  const encodedBlank = encodeSlideForFirestore(blankWithTables);
  assert.equal(hasNestedArrays(encodedBlank), false, 'Encoded table slide must have ZERO nested arrays');

  const decodedBlank = decodeSlideFromFirestore(encodedBlank);
  assert.equal(decodedBlank.freeBlocks?.length, 3);
  assert.equal(decodedBlank.freeBlocks?.[0].tableData?.rows.length, 4);
  assert.equal(decodedBlank.freeBlocks?.[1].tableData?.rows.length, 3);

  // 3. Backward compatibility: legacy unencoded Firestore doc decodes untouched
  const legacyDecoded = decodeSlideFromFirestore(slidesData[0]);
  assert.deepEqual(legacyDecoded, slidesData[0]);

  // 4. Defensive rule-bound sanitization (title <= 500, layout <= 40, NaN/Infinity -> 0, undefined stripped)
  const edgeSlide = {
    ...blankWithTables,
    title: 'A'.repeat(650),
    subtitle: undefined,
    chart: {
      config: {
        kind: 'line' as const,
        labels: ['Quý 1'],
        yAxisUnit: '%',
        series: [{ name: 'Test', color: '#C8102E', values: [Number.NaN, Number.POSITIVE_INFINITY, 42] }],
      },
      insights: [],
    },
  };
  const encodedEdge = encodeSlideForFirestore(edgeSlide);
  assert.equal((encodedEdge.title as string).length, 500);
  assert.equal('subtitle' in encodedEdge, false);
  const decodedEdge = decodeSlideFromFirestore(encodedEdge);
  assert.deepEqual(decodedEdge.chart?.config.series[0].values, [0, 0, 42]);
});

test('Viewer real-time sync accepts all Admin/Editor edits immediately, merges freeform/blank slides, and preserves active slide position', async () => {
  const {
    decodeSlideFromFirestore,
    encodeSlideForFirestore,
    FIXED_ADMIN_EMAIL,
    mergeCloudSlidesWithOrder,
    resolvePreservedSlideIndex,
    shouldAcceptRemoteSlideUpdate,
  } = await import('../firebase/rbac');
  const {
    createBlankSlideAfter,
    createChartFreeformBlock,
    createFreeformBlock,
    createTableFreeformBlock,
    hideSlideElement,
  } = await import('./editorHelpers');

  const now = 1_750_000_000_000;

  // Unauthenticated Viewer (localNormalizedEmail === null) ALWAYS accepts live edits from Admin or Editor
  assert.equal(shouldAcceptRemoteSlideUpdate(FIXED_ADMIN_EMAIL, null, now + 5000, now), true);
  assert.equal(shouldAcceptRemoteSlideUpdate('editor@fpt-deck.app', null, now + 5000, now), true);
  assert.equal(shouldAcceptRemoteSlideUpdate(undefined, null, now + 5000, now), true);

  // Logged-in non-editor Viewer (dirtyUntil === 0) also accepts live edits from Admin or Editor immediately
  assert.equal(shouldAcceptRemoteSlideUpdate(FIXED_ADMIN_EMAIL, 'guest@example.com', 0, now), true);
  assert.equal(shouldAcceptRemoteSlideUpdate('editor@fpt-deck.app', 'guest@example.com', 0, now), true);

  // Admin edits Slide 1 with freeform table + chart + text + hidden element, and adds a new Blank Slide after Slide 1
  const baseTwo = slidesData.slice(0, 2);
  const editedSlide1 = hideSlideElement(
    {
      ...baseTwo[0],
      title: 'Tiêu đề vừa sửa trực tiếp bởi Admin',
      freeBlocks: [
        createTableFreeformBlock('group-roster'),
        createChartFreeformBlock('donut'),
        createFreeformBlock('text'),
      ],
    },
    'cover-hero'
  );
  const withBlank = createBlankSlideAfter([editedSlide1, baseTwo[1]], 0);
  const newBlankSlide = {
    ...withBlank[1],
    title: 'Slide trắng mới đồng bộ trực tiếp',
    freeBlocks: [createTableFreeformBlock('blank')],
  };

  // Round-trip both edited slides through Firestore codec as Cloud would deliver to Viewer
  const cloudMap = {
    [String(editedSlide1.id)]: decodeSlideFromFirestore(encodeSlideForFirestore(editedSlide1)),
    [String(newBlankSlide.id)]: decodeSlideFromFirestore(encodeSlideForFirestore(newBlankSlide)),
  };
  const nextOrder = [
    String(editedSlide1.id),
    String(newBlankSlide.id),
    String(baseTwo[1].id),
  ];

  const viewerSlides = mergeCloudSlidesWithOrder(cloudMap, nextOrder, baseTwo);
  assert.equal(viewerSlides.length, 3);
  assert.equal(viewerSlides[0].title, 'Tiêu đề vừa sửa trực tiếp bởi Admin');
  assert.equal(viewerSlides[0].freeBlocks?.length, 3);
  assert.equal(viewerSlides[0].freeBlocks?.[0].tableData?.rows.length, 4);
  assert.ok(viewerSlides[0].hiddenElements?.includes('cover-hero'));
  assert.equal(viewerSlides[1].layout, 'blank');
  assert.equal(viewerSlides[1].title, 'Slide trắng mới đồng bộ trực tiếp');
  assert.equal(viewerSlides[1].freeBlocks?.length, 1);

  // Viewer was watching baseTwo[1] (index 1). After Admin inserts newBlankSlide at index 1, Viewer stays on baseTwo[1] (now index 2)!
  const preservedIdx = resolvePreservedSlideIndex(baseTwo, viewerSlides, 1);
  assert.equal(preservedIdx, 2);
  assert.equal(viewerSlides[preservedIdx].id, baseTwo[1].id);

  // If the slide Viewer was watching gets deleted, index clamps safely within bounds
  const afterDelete = [viewerSlides[0], viewerSlides[1]];
  assert.equal(resolvePreservedSlideIndex(viewerSlides, afterDelete, 2), 1);
  assert.equal(resolvePreservedSlideIndex(viewerSlides, [], 2), 0);
});

test('FMCG Tinh Hoa text sanitizer strips 100% of raw PDF/table/figure references across all 22 slides while preserving verified KIDO figures', async () => {
  const { INITIAL_DECK_SANITIZE_STATS } = await import('../data/slidesData');
  const {
    RAW_SOURCE_REFERENCE_REGEX,
    sanitizeDeck,
    sanitizeSlideText,
  } = await import('./textSanitizer');

  // 1. Unit checks on representative raw source-document reference strings
  assert.equal(
    sanitizeSlideText('LỊCH SỬ TẬP ĐOÀN KIDO (TR. 8 PDF)').text,
    'LỊCH SỬ TẬP ĐOÀN KIDO'
  );
  assert.equal(
    sanitizeSlideText('Cơ cấu tổ chức (Hình 2.1, tr. 9 PDF)').text,
    'Cơ cấu tổ chức'
  );
  assert.equal(
    sanitizeSlideText('Nguồn: Bảng 3.4 & Sơ đồ 2.2 — trang 34 PDF').text,
    ''
  );
  assert.equal(
    sanitizeSlideText('Kiểm soát nguyên liệu · Mục 3.1 · slide 41').text,
    'Kiểm soát nguyên liệu'
  );
  assert.equal(
    sanitizeSlideText('Giữ nguyên 19.044 nhân sự và tỷ lệ đạt 14/16 tiêu chí (101% kế hoạch)').text,
    'Giữ nguyên 19.044 nhân sự và tỷ lệ đạt 14/16 tiêu chí (101% kế hoạch)'
  );

  // 2. Clean 22-slide seed deck starts with 0 raw reference tokens
  assert.equal(slidesData.length, 22);
  assert.equal(
    INITIAL_DECK_SANITIZE_STATS.totalRemoved,
    0,
    `22-slide seed must be authored 100% clean, got ${INITIAL_DECK_SANITIZE_STATS.totalRemoved} removed`
  );

  // 3. Re-sanitizing the exported slidesData must be idempotent with 0 remaining leaks
  const recheck = sanitizeDeck(slidesData);
  assert.equal(recheck.totalRemoved, 0, 'Exported slidesData must have 0 remaining reference leaks');

  const fullDeckText = JSON.stringify(slidesData);
  RAW_SOURCE_REFERENCE_REGEX.lastIndex = 0;
  assert.equal(
    RAW_SOURCE_REFERENCE_REGEX.test(fullDeckText),
    false,
    'No raw PDF/Bảng/Hình/Sơ đồ/Phụ lục/mục/trang chiếu source-reference pattern may remain in slidesData'
  );
  assert.equal(fullDeckText.includes('$1'), false, 'Sanitizer must never emit literal regex tokens');

  // 4. Verified KIDO metrics remain 100% intact after sanitization
  for (const metric of ['19.044', '9.054', '101%', '14/16', '0/2', '90 ngày', '84 vụ', '1,77 tỷ USD']) {
    assert.ok(fullDeckText.includes(metric), `Verified KIDO figure "${metric}" must be preserved`);
  }
});


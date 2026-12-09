// @file web/app.js
// @brief Client-side workbench engine for FFXIV 8.0 Evercold stock score and FPS estimates, upgrade comparison, GPU lookup, and public measurements.

(() => {
  "use strict";

  const MODEL = window.EVERCOLD_MODEL;
  if (!MODEL) {
    document.body.innerHTML = "<p style='padding:2rem;color:#f3f5f8;background:#060709;font-family:sans-serif'>Model bundle (model.js) failed to load.</p>";
    return;
  }

  const GPU_MAP = new Map(MODEL.gpus.map((g) => [g.name, g]));
  const RES_ORDER = ["1080p", "1440p", "UWQHD", "4K"];
  const HZ_TARGETS = [60, 120, 144, 240];
  const RECORDS = MODEL.measurements;
  const RECORD_PAGE_SIZE = 100;
  const FINDER_SCORES = [20000, 15000, 11000, 8000, 6000];
  const FINDER_FPS = [60, 90, 120, 144, 240];

  const I18N = {
    ko: {
      noticeTitle: "예측 결과 안내",
      noticeCopy: "이용자가 공유한 벤치마크 결과를 바탕으로 점수와 평균 FPS를 추정합니다. 세부 그래픽 옵션, CPU 오버클럭, 메모리 클럭, CPU·GPU 간 병목은 개별 시스템별로 반영하지 않아 실제 결과와 큰 차이가 날 수 있습니다. 예상 성능을 가늠하는 참고값으로 사용해 주세요. 최고품질·고품질 프리셋과 게임 기본 FSR·DLSS 기준이며, DLSS 파일 교체나 개별 옵션 변경은 반영하지 않습니다.",
      rangeNote: "실측의 약 70%가 이 범위 안에 들어옵니다",
      reportIssue: "오류 제보 · GitHub",
      noticeContinue: "확인",
      noticeHideToday: "오늘 하루 보지 않기",
      recordsPages: "결과 페이지",
      recordsPage: "{n} 페이지",
      pageTitle: "FF14 사양측정기",
      skipToMain: "본문으로 바로가기",
      appTitle: "FF14 사양측정기",
      tabEstimator: "사양 예측",
      tabUpgrade: "업그레이드 비교",
      tabFinder: "GPU 추천",
      estInputEyebrow: "HARDWARE SPEC",
      estInputTitle: "PC 사양 선택",
      labelGpu: "GPU (그래픽카드)",
      labelGpuShort: "GPU",
      labelCpu: "CPU (프로세서)",
      labelCpuShort: "CPU",
      labelResolution: "출력 해상도",
      labelResolutionShort: "해상도",
      labelPreset: "그래픽 프리셋",
      labelPresetShort: "프리셋",
      labelUpscaler: "업스케일러",
      filterAll: "전체",
      scopeAll: "전체 모델",
      scopeDesktop: "데스크톱",
      scopeLaptop: "노트북 · 내장",
      phSearchGpu: "GPU 검색 (예: 4080 Super, 5070 Ti, 9070 XT)",
      phSearchCpu: "CPU 검색 또는 프리셋 선택 (예: 9800X3D, 14700K)",
      presetMax: "최고품질",
      presetHigh: "고품질(데스크톱)",
      presetStd: "표준",
      recordsAll: "전체",
      recordsEmpty: "표시할 실측이 없습니다.",
      nearbyNoExact: "5개 조건이 모두 같은 실측이 없습니다.",
      nearbyTier: "유사한 성능의 GPU",
      nearbySame: "동일 GPU·해상도",
      nearbyExact: "5개 조건 일치",
      measuredLoad: "로딩 시간",
      measuredFps: "실측 평균 FPS",
      measuredScore: "실측 점수",
      settingsEvidence: "조건",
      recordedScale: "기재 배율",
      modeConflict: "설정 상충",
      modeModified: "변경 사항 기재",
      modeFixed: "고정",
      mode60: "DLSS 60 FPS 미만",
      mode30: "DLSS 30 FPS 미만",
      modeThreshold: "DLSS 임계값",
      modeAlways: "DLSS 상시",
      modeOff: "동적 OFF",
      modeDynamic: "동적 ON",
      modeUnknown: "동적 설정 미기재",
      recordsNote: "벤치마크에 기록된 실제 값입니다. 평균 FPS나 로딩 시간이 없으면 미기재로 표시합니다.",
      recordsResult: "검색 결과 {n}건",
      nearbyNote: "GPU · CPU · 해상도 · 프리셋 · 업스케일러 일치 순",
      nearbyTitle: "유사 사양 실측",
      recordsTitle: "유저 벤치마크",
      presetCustom: "커스텀",
      presetHighUnspecified: "고품질(유형 미기재)",
      presetHighLaptop: "노트북 고품질",
      ptsUnit: "PTS",
      pts: "점",
      estAvgFpsLabel: "예상 평균 FPS",
      fpsRangePrefix: "예상 FPS 구간",
      hzMet: "충족",
      hzClose: "근접",
      resCompareEyebrow: "RESOLUTION SCALING",
      resCompareTitle: "동일 GPU 해상도별 예상 점수 · 평균 FPS",
      primaryScoreLabel: "예상 점수",
      rangeModel: "예측 구간",
      upgEyebrow: "SPEC DIFF BENCHMARK",
      upgTitle: "사양 비교",
      specATitle: "현재 사양",
      specBTitle: "변경 사양",
      upgDeltaLabel: "예상 변화량",
      tierMaintained: "등급 유지",
      tierUp: "등급 상승",
      tierDown: "등급 하락",
      finderEyebrow: "REVERSE HARDWARE LOOKUP",
      finderTitle: "목표 충족 GPU",
      finderCpuClass: "CPU 등급",
      finderTarget: "목표",
      finderGroupTier: "등급 · 점수",
      finderGroupFps: "평균 FPS",
      finderCustomScore: "목표 점수",
      finderCustomFps: "목표 평균 FPS",
      finderBrand: "제조사",
      finderDesktopOnly: "데스크톱 GPU만 표시",
      finderStrictLow: "하한 예측치(보수적) 기준 충족만",
      finderTableCaption: "목표 충족 GPU (낮은 점수 순)",
      finderMatchCount: "충족 GPU",
      finderNoMatch: "조건 충족 GPU 없음",
      finderThresh: "목표 {score}점 · 평균 {fps} FPS",
      target20k: "20,000+ 여유 고프레임",
      target15k: "15,000+ 굉장히 쾌적",
      target11k: "11,000+ 아주 쾌적",
      target8k: "8,000+ 쾌적",
      target6k: "6,000+ 약간 쾌적",
      targetCustom: "직접 입력",
      colGpu: "GPU",
      colPredScore: "예상 점수",
      colPredFps: "예상 평균 FPS",
      colRange: "예측 구간",
      colTier: "공식 등급",
      colAction: "적용",
      btnApplyToEst: "예측기 적용",
      hwGroups: {
        coreGen: "{n}세대 Core",
        coreOld: "4세대 이하 Core",
        intelIgpu: "Intel 내장 그래픽",
        radeonIgpu: "Radeon 내장 그래픽",
        other: "기타",
      },
      cpuHighend: "하이엔드 일반 (Ryzen 7000/9000 · Core 13/14/Ultra)",
      cpuX3d9000: "X3D 최신 (9800X3D · 9950X3D)",
      cpuX3d7000: "X3D 7000 (7800X3D · 7950X3D)",
      cpuX3d5000: "X3D AM4 (5800X3D · 5700X3D)",
      cpuMainstream: "메인스트림 (i5 · Ryzen 5000)",
      cpuOlder: "구형 · 보급형 · 모바일",
      btnClear: "지우기",
      disclaimer: "비공식 커뮤니티 통계 도구 · SQUARE ENIX Co., Ltd.와 무관하며 FINAL FANTASY XIV는 SQUARE ENIX의 등록상표입니다.",
      noGpuMatch: "지원 GPU 목록에 일치하는 항목이 없습니다. 아래 결과는 기존 선택 기준입니다.",
      noCpuMatch: "일치 CPU 없음 · 표시된 계층 사용",
      unknownInput: "미확인",
      recordMissing: "미기재",
    },
    en: {
      noticeTitle: "About these estimates",
      noticeCopy: "Scores and average FPS are estimated from benchmarks shared by players. The estimate does not account for detailed graphics options, CPU overclocking, memory speed, or CPU and GPU bottlenecks on individual systems. Actual performance can differ substantially. Based on Maximum/High presets with the game's stock FSR/DLSS. Swapped DLSS files and individual option changes are not reflected.",
      rangeNote: "About 70% of measured results fall within this range",
      reportIssue: "Report an issue · GitHub",
      noticeContinue: "OK",
      noticeHideToday: "Don't show again today",
      recordsPages: "Result pages",
      recordsPage: "Page {n}",
      pageTitle: "FF14 Spec Estimator",
      skipToMain: "Skip to main content",
      appTitle: "FF14 Spec Estimator",
      tabEstimator: "Performance Estimate",
      tabUpgrade: "Upgrade Diff",
      tabFinder: "GPU Recommendations",
      estInputEyebrow: "HARDWARE SPEC",
      estInputTitle: "PC Specification",
      labelGpu: "GPU (Graphics Card)",
      labelGpuShort: "GPU",
      labelCpu: "CPU (Processor)",
      labelCpuShort: "CPU",
      labelResolution: "Output Resolution",
      labelResolutionShort: "Res",
      labelPreset: "Graphics Preset",
      labelPresetShort: "Preset",
      labelUpscaler: "Upscaler",
      filterAll: "All",
      scopeAll: "All Models",
      scopeDesktop: "Desktop",
      scopeLaptop: "Laptop / iGPU",
      phSearchGpu: "Search GPU (e.g. 4080 Super, 5070 Ti, 9070 XT)",
      phSearchCpu: "Search CPU or pick preset (e.g. 9800X3D, 14700K)",
      presetMax: "Maximum",
      presetHigh: "High (Desktop)",
      presetStd: "Standard",
      recordsAll: "All",
      recordsEmpty: "No measured runs to show.",
      nearbyNoExact: "No measurements match all five fields.",
      nearbyTier: "GPUs with similar performance",
      nearbySame: "Same GPU and resolution",
      nearbyExact: "All five fields match",
      measuredLoad: "Loading time",
      measuredFps: "Measured average FPS",
      measuredScore: "Measured score",
      settingsEvidence: "Settings",
      recordedScale: "Recorded scale",
      modeConflict: "Conflicting settings",
      modeModified: "Modification reported",
      modeFixed: "Fixed",
      mode60: "DLSS below 60 FPS",
      mode30: "DLSS below 30 FPS",
      modeThreshold: "DLSS threshold",
      modeAlways: "DLSS always on",
      modeOff: "Dynamic off",
      modeDynamic: "Dynamic on",
      modeUnknown: "Dynamic setting unreported",
      recordsNote: "Values come from benchmark runs. Missing average FPS and loading times are marked as unreported.",
      recordsResult: "{n} results",
      nearbyNote: "Sorted by GPU, CPU, resolution, preset, and upscaler match",
      nearbyTitle: "Comparable measured runs",
      recordsTitle: "Player Benchmarks",
      presetCustom: "Custom",
      presetHighUnspecified: "High (type unspecified)",
      presetHighLaptop: "High (Laptop)",
      ptsUnit: "PTS",
      pts: "pts",
      estAvgFpsLabel: "Estimated Avg FPS",
      fpsRangePrefix: "Est. FPS range",
      hzMet: "Met",
      hzClose: "Near",
      resCompareEyebrow: "RESOLUTION SCALING",
      resCompareTitle: "Estimated Score & Avg FPS Across Resolutions",
      primaryScoreLabel: "Estimated Score",
      rangeModel: "Estimate range",
      upgEyebrow: "SPEC DIFF BENCHMARK",
      upgTitle: "Compare Current Spec vs Target Spec",
      specATitle: "Current Spec",
      specBTitle: "Target Spec",
      upgDeltaLabel: "Estimated Change",
      tierMaintained: "Same Tier",
      tierUp: "Tier Up",
      tierDown: "Tier Down",
      finderEyebrow: "REVERSE HARDWARE LOOKUP",
      finderTitle: "GPUs Meeting Target",
      finderCpuClass: "CPU Tier",
      finderTarget: "Target",
      finderGroupTier: "Tier / Score",
      finderGroupFps: "Average FPS",
      finderCustomScore: "Target score",
      finderCustomFps: "Target avg FPS",
      finderBrand: "Vendor",
      finderDesktopOnly: "Desktop GPUs only",
      finderStrictLow: "Meet target with lower bound (conservative)",
      finderTableCaption: "Qualifying GPUs (lowest score first)",
      finderMatchCount: "Matching GPUs",
      finderNoMatch: "No matching GPUs",
      finderThresh: "Target {score} pts · avg {fps} FPS",
      target20k: "20,000+ High Headroom",
      target15k: "15,000+ Extremely High",
      target11k: "11,000+ Very High",
      target8k: "8,000+ High",
      target6k: "6,000+ Fairly High",
      targetCustom: "Custom",
      colGpu: "GPU",
      colPredScore: "Est. Score",
      colPredFps: "Est. Avg FPS",
      colRange: "Range",
      colTier: "Official Tier",
      colAction: "Action",
      btnApplyToEst: "Load Spec",
      hwGroups: {
        coreGen: "{n}th Gen Core",
        coreOld: "4th Gen & older Core",
        intelIgpu: "Intel integrated",
        radeonIgpu: "Radeon integrated",
        other: "Other",
      },
      cpuHighend: "Modern High-End (Ryzen 7000/9000 · Core 13/14/Ultra)",
      cpuX3d9000: "X3D Latest (9800X3D · 9950X3D)",
      cpuX3d7000: "X3D 7000 (7800X3D · 7950X3D)",
      cpuX3d5000: "X3D AM4 (5800X3D · 5700X3D)",
      cpuMainstream: "Mainstream (Core i5 · Ryzen 5000)",
      cpuOlder: "Older / Budget / Mobile",
      btnClear: "Clear",
      disclaimer: "Unofficial community statistical tool · Not affiliated with SQUARE ENIX Co., Ltd. FINAL FANTASY XIV is a registered trademark of SQUARE ENIX.",
      noGpuMatch: "No supported GPUs match. Results still reflect the selected GPU.",
      noCpuMatch: "No CPU match · using displayed tier",
      unknownInput: "Unknown",
      recordMissing: "Unreported",
    },
    ja: {
      noticeTitle: "予測結果について",
      noticeCopy: "利用者が共有したベンチマーク結果からスコアと平均 FPS を推定しています。細かなグラフィック設定、CPU のオーバークロック、メモリクロック、CPU と GPU のボトルネックは個別に考慮していないため、実際の結果と大きく異なる場合があります。目安としてご利用ください。最高品質・高品質プリセットとゲーム標準のFSR・DLSSが基準です。DLSSファイルの差し替えや個別設定の変更は反映されません。",
      rangeNote: "実測の約70%がこの範囲に収まります",
      reportIssue: "不具合の報告 · GitHub",
      noticeContinue: "確認",
      noticeHideToday: "今日は表示しない",
      recordsPages: "結果ページ",
      recordsPage: "{n} ページ",
      pageTitle: "FF14 スペック測定ツール",
      skipToMain: "メインコンテンツへスキップ",
      appTitle: "FF14 スペック測定ツール",
      tabEstimator: "構成予測",
      tabUpgrade: "構成比較",
      tabFinder: "GPU 推奨",
      estInputEyebrow: "HARDWARE SPEC",
      estInputTitle: "PC構成を選択",
      labelGpu: "GPU (グラフィックボード)",
      labelGpuShort: "GPU",
      labelCpu: "CPU (プロセッサー)",
      labelCpuShort: "CPU",
      labelResolution: "出力解像度",
      labelResolutionShort: "解像度",
      labelPreset: "グラフィック設定",
      labelPresetShort: "設定",
      labelUpscaler: "アップスケール",
      filterAll: "すべて",
      scopeAll: "全モデル",
      scopeDesktop: "デスクトップ",
      scopeLaptop: "ノート · 内蔵",
      phSearchGpu: "GPU検索 (例: 4080 Super, 5070 Ti, 9070 XT)",
      phSearchCpu: "CPU検索またはプリセット選択 (例: 9800X3D, 14700K)",
      presetMax: "最高品質",
      presetHigh: "高品質（デスクトップ）",
      presetStd: "標準品質",
      recordsAll: "すべて",
      recordsEmpty: "表示できる実測はありません。",
      nearbyNoExact: "5 項目すべてが一致する実測はありません。",
      nearbyTier: "同等性能の GPU",
      nearbySame: "同じ GPU と解像度",
      nearbyExact: "5 項目一致",
      measuredLoad: "ロード時間",
      measuredFps: "実測平均 FPS",
      measuredScore: "実測スコア",
      settingsEvidence: "設定",
      recordedScale: "記載スケール",
      modeConflict: "設定の不一致",
      modeModified: "変更の記載あり",
      modeFixed: "固定",
      mode60: "DLSS 60 FPS 未満",
      mode30: "DLSS 30 FPS 未満",
      modeThreshold: "DLSS しきい値",
      modeAlways: "DLSS 常時適用",
      modeOff: "動的オフ",
      modeDynamic: "動的オン",
      modeUnknown: "動的設定の記載なし",
      recordsNote: "ベンチマークの実測値です。平均 FPS とロード時間がない場合は未記載と表示します。",
      recordsResult: "検索結果 {n}件",
      nearbyNote: "GPU・CPU・解像度・プリセット・アップスケールの一致順",
      nearbyTitle: "近い構成の実測",
      recordsTitle: "ユーザーベンチマーク",
      presetCustom: "カスタム",
      presetHighUnspecified: "高品質（種類未記載）",
      presetHighLaptop: "高品質（ノート）",
      ptsUnit: "PTS",
      pts: "点",
      estAvgFpsLabel: "予測平均FPS",
      fpsRangePrefix: "予測FPS区間",
      hzMet: "達成",
      hzClose: "近似",
      resCompareEyebrow: "RESOLUTION SCALING",
      resCompareTitle: "同一GPU 解像度別スコア · 平均FPS予測",
      primaryScoreLabel: "予測スコア",
      rangeModel: "予測区間",
      upgEyebrow: "SPEC DIFF BENCHMARK",
      upgTitle: "構成比較",
      specATitle: "現在構成",
      specBTitle: "変更構成",
      upgDeltaLabel: "予測変化量",
      tierMaintained: "評価維持",
      tierUp: "評価アップ",
      tierDown: "評価ダウン",
      finderEyebrow: "REVERSE HARDWARE LOOKUP",
      finderTitle: "目標を満たすGPU",
      finderCpuClass: "CPUクラス",
      finderTarget: "目標",
      finderGroupTier: "評価 · スコア",
      finderGroupFps: "平均FPS",
      finderCustomScore: "目標スコア",
      finderCustomFps: "目標平均FPS",
      finderBrand: "メーカー",
      finderDesktopOnly: "デスクトップGPUのみ表示",
      finderStrictLow: "下限予測値(保守的)で目標達成のみ",
      finderTableCaption: "目標を満たすGPU（低スコア順）",
      finderMatchCount: "該当GPU",
      finderNoMatch: "該当GPUなし",
      finderThresh: "目標 {score}点 · 平均 {fps} FPS",
      target20k: "20,000+ 余裕の高フレーム",
      target15k: "15,000+ 非常に快適",
      target11k: "11,000+ とても快適",
      target8k: "8,000+ 快適",
      target6k: "6,000+ やや快適",
      targetCustom: "直接入力",
      colGpu: "GPU",
      colPredScore: "予測スコア",
      colPredFps: "予測平均FPS",
      colRange: "予測区間",
      colTier: "公式評価",
      colAction: "適用",
      btnApplyToEst: "予測に適用",
      hwGroups: {
        coreGen: "第{n}世代 Core",
        coreOld: "第4世代以前 Core",
        intelIgpu: "Intel 内蔵GPU",
        radeonIgpu: "Radeon 内蔵GPU",
        other: "その他",
      },
      cpuHighend: "現行ハイエンド一般 (Ryzen 7000/9000 · Core 13/14/Ultra)",
      cpuX3d9000: "X3D 最新 (9800X3D · 9950X3D)",
      cpuX3d7000: "X3D 7000 (7800X3D · 7950X3D)",
      cpuX3d5000: "X3D AM4 (5800X3D · 5700X3D)",
      cpuMainstream: "メインストリーム (Core i5 · Ryzen 5000)",
      cpuOlder: "旧世代 · エントリー · ノート",
      btnClear: "クリア",
      disclaimer: "非公式コミュニティ統計ツール · 株式会社スクウェア・エニックスとは無関係です。FINAL FANTASY XIVはスクウェア・エニックスの登録商標です。",
      noGpuMatch: "対応GPUに一致しません。結果は選択中のGPUを示します。",
      noCpuMatch: "一致するCPUなし・表示中の階層を使用",
      unknownInput: "不明",
      recordMissing: "未記載",
    },
  };

  const browserLanguages = navigator.languages.length ? navigator.languages : [navigator.language];
  const preferredLanguage = browserLanguages
    .map((locale) => locale.toLowerCase().split("-")[0])
    .find((language) => Object.hasOwn(I18N, language));

  const state = {
    lang: preferredLanguage ?? "en",
    activeTab: "tab-estimator",
    recordsPage: 0,
    est: {
      gpu: GPU_MAP.has("RTX 5070 Ti") ? "RTX 5070 Ti" : MODEL.gpus[0].name,
      brand: "ALL",
      scope: "ALL",
      gpuQuery: "",
      cpuName: "Ryzen 7 9800X3D",
      cpuTier: "x3d_9000",
      cpuQuery: "",
      res: "1440p",
      preset: "max",
      upscaler: "FSR",
    },
    upg: {
      a: { gpu: "RTX 4060", cpuName: "i5-12400F", cpuTier: "mainstream", res: "1080p", preset: "max", upscaler: "FSR" },
      b: { gpu: "RTX 5070 Ti", cpuName: "Ryzen 7 9800X3D", cpuTier: "x3d_9000", res: "1440p", preset: "max", upscaler: "FSR" },
    },
    finder: {
      upscaler: "FSR",
      res: "1440p",
      preset: "max",
      cpuTier: "highend_modern",
      target: "score:15000",
      customScore: 15000,
      brand: "ALL",
      desktopOnly: false,
      strictLow: false,
    },
  };

  const t = (key) => I18N[state.lang][key] ?? I18N.ko[key] ?? key;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fmtNum(n) {
    return Math.round(n).toLocaleString("en-US");
  }

  function fmtFps(fps) {
    if (!Number.isFinite(fps) || fps <= 0) return "0.0";
    return fps.toFixed(1);
  }

  function fmtSigned(n) {
    const r = Math.round(n);
    return (r > 0 ? "+" : "") + r.toLocaleString("en-US");
  }

  function fmtSignedFps(n) {
    return `${n > 0 ? "+" : ""}${n.toFixed(1)}`;
  }

  function fmtSignedPct(p) {
    return `${p > 0 ? "+" : ""}${p.toFixed(1)}%`;
  }

  // Empirical Score <-> Avg FPS conversion (derived directly in scripts/train_estimator.py)
  function scoreToFps(score, exp = "8.0") {
    if (!Number.isFinite(score) || score <= 0) return 0;
    const fc = exp === "7.0_v11" ? MODEL.fps_conversion.dawntrail_70_v11 : MODEL.fps_conversion.evercold_80;
    if (fc.preferred_mode === "linear") {
      return Math.max(0, fc.linear_slope * score + fc.linear_intercept);
    }
    return Math.max(0, score / fc.score_per_fps_median);
  }

  function fpsToScore80(targetFps) {
    if (!Number.isFinite(targetFps) || targetFps <= 0) return 500;
    const fc = MODEL.fps_conversion.evercold_80;
    if (fc.preferred_mode === "linear") {
      return Math.max(500, Math.round((targetFps - fc.linear_intercept) / fc.linear_slope));
    }
    return Math.max(500, Math.round(targetFps * fc.score_per_fps_median));
  }

  function getTier(score) {
    const idx = MODEL.tiers.findIndex((tier) => score >= tier.min);
    const resolvedIdx = idx >= 0 ? idx : MODEL.tiers.length - 1;
    const item = MODEL.tiers[resolvedIdx];
    return { index: resolvedIdx, ...item, label: item[state.lang] };
  }

  function tierCrestIconSvg(tierIndex) {
    if (tierIndex === 0) {
      return `<svg class="tier-crest-icon" width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <polygon points="7,1 13,7 7,13 1,7" stroke="currentColor" stroke-width="1.2" fill="rgba(200,168,107,0.22)" />
        <circle cx="7" cy="7" r="1.7" fill="currentColor" />
      </svg>`;
    }
    return `<svg class="tier-crest-icon" width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <polygon points="6,1.5 10.5,6 6,10.5 1.5,6" stroke="currentColor" stroke-width="1.2" />
    </svg>`;
  }

  // Shared stock score and interval for prediction, upgrades, and lookup.
  function estimateSpec(spec) {
    const { gpu, cpuTier } = spec;
    const g = GPU_MAP.get(gpu);
    const predict = window.EVERCOLD_INFERENCE.score;
    const score = predict(spec);
    if (score === null) return null;
    const [low, high] = window.EVERCOLD_INFERENCE.interval(cpuTier, score).map(Math.round);
    const modelScore = Math.round(score);

    return {
      gpu: g,
      modelScore, modelLow: low, modelHigh: high, modelFps: scoreToFps(modelScore),
    };
  }

  function presetName(preset) {
    return t({
      max: "presetMax", high: "presetHigh", std: "presetStd", high_laptop: "presetHighLaptop",
      high_unspecified: "presetHighUnspecified", custom: "presetCustom",
    }[preset] ?? "unknownInput");
  }

  function recordSetting({ mode, scale_pct: scale }) {
    const label = t({ unknown: "modeUnknown", fixed: "modeFixed", modified: "modeModified",
      conflict: "modeConflict", dynamic: "modeDynamic", dynamic_off: "modeOff",
      dynamic_always: "modeAlways", dynamic_threshold: "modeThreshold", dynamic_30: "mode30", dynamic_60: "mode60"
    }[mode] ?? "modeUnknown");
    const value = scale === null ? "" : ` · ${t("recordedScale")} ${scale}%`;
    return label + value;
  }

  function renderRecordTable(title, captionId, rows) {
    if (!rows.length) return `<p class="empty-state">${escapeHtml(t("recordsEmpty"))}</p>`;
    const columns = ["GPU", "CPU", t("labelResolution"), t("labelPreset"), t("labelUpscaler"),
      t("measuredScore"), t("measuredFps"), t("measuredLoad"), t("settingsEvidence")];
    const body = rows.map((r) => {
      const missing = t("recordMissing");
      const values = [r.cpu, r.res, presetName(r.preset), r.upscaler === "unknown" ? missing : r.upscaler,
        fmtNum(r.score), r.avg_fps === null ? missing : `${r.avg_fps.toFixed(2)} FPS`,
        r.load_sec === null ? missing : `${r.load_sec.toFixed(3)} s`, recordSetting(r)];
      return `<tr><th scope="row">${escapeHtml(r.gpu)}</th>${values.map((v, i) =>
        `<td data-label="${escapeHtml(columns[i + 1])}">${escapeHtml(v)}</td>`).join("")}</tr>`;
    }).join("");
    return `<div class="table-wrapper record-scroll" tabindex="0" role="region" aria-labelledby="${captionId}">
      <table class="data-table record-table">
        <caption id="${captionId}">${escapeHtml(title)}</caption>
        <thead><tr>${columns.map((col) => `<th scope="col">${escapeHtml(col)}</th>`).join("")}</tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>`;
  }

  function renderNearbyRecords(spec, est) {
    const cpu = spec.cpuName.replace(/^Core (?=i[3579]-)/i, "");
    const fields = [
      ["gpu", spec.gpu, "GPU"], ["cpu", cpu, "CPU"], ["res", spec.res, t("labelResolution")],
      ["preset", spec.preset, t("labelPreset")], ["upscaler", spec.upscaler, t("labelUpscaler")],
    ];
    const differences = (r) => fields.filter(([field, selected]) => r[field] !== selected).map(([, , label]) => label);
    const same = RECORDS.filter((r) => r.gpu === spec.gpu && r.res === spec.res)
      .sort((a, b) => differences(a).length - differences(b).length
        || Number(b.settings_proof === "detail") - Number(a.settings_proof === "detail"));
    const exact = same.filter((r) => differences(r).length === 0);
    const other = same.filter((r) => differences(r).length > 0);
    const core = window.EVERCOLD_INFERENCE.score;
    const reference = core({ ...spec, upscaler: "FSR" });
    const distance = new Map(MODEL.gpus.filter((g) => g.name !== spec.gpu && g.laptop === est.gpu.laptop)
      .map((g) => [g.name, Math.abs(Math.log(core({ ...spec, gpu: g.name, upscaler: "FSR" }) / reference))]));
    const nearby = RECORDS.filter((r) => r.res === spec.res && distance.get(r.gpu) <= Math.log(1.20))
      .sort((a, b) => differences(a).length - differences(b).length || distance.get(a.gpu) - distance.get(b.gpu));
    const groups = [
      exact.length ? renderRecordTable(`${t("nearbyExact")} (${exact.length})`, "nearby-exact", exact.slice(0, 4)) :
        `<p class="field-hint" id="nearby-no-exact">${escapeHtml(t("nearbyNoExact"))}</p>`,
      other.length ? renderRecordTable(t("nearbySame"), "nearby-same", other.slice(0, 3)) : "",
      nearby.length ? renderRecordTable(t("nearbyTier"), "nearby-tier", nearby.slice(0, 3)) : "",
    ];
    if (!exact.length && !other.length && !nearby.length) {
      groups.push(`<p class="empty-state">${escapeHtml(t("recordsEmpty"))}</p>`);
    }
    document.getElementById("nearby-records").innerHTML = groups.join("");
  }

  function renderRecords(refreshOptions = false) {
    const gpu = document.getElementById("records-gpu").value.trim().toLowerCase();
    const cpu = document.getElementById("records-cpu").value.trim().toLowerCase().replace(/^core (?=i[3579]-)/, "");
    const res = document.getElementById("records-res");
    const preset = document.getElementById("records-preset");
    if (refreshOptions) {
      const setOptions = (el, values, label) => {
        const selected = el.value;
        el.replaceChildren(new Option(t("recordsAll"), ""), ...values.map((v) => new Option(label(v), v)));
        el.value = selected;
      };
      const resolutions = [...new Set(RECORDS.map((r) => r.res))];
      setOptions(res, [...RES_ORDER, ...resolutions.filter((r) => !RES_ORDER.includes(r)).sort()], (r) => r);
      setOptions(preset, [...new Set(RECORDS.map((r) => r.preset))], presetName);
    }
    const rows = RECORDS.filter((r) => r.gpu.toLowerCase().includes(gpu) && r.cpu.toLowerCase().includes(cpu) &&
      (!res.value || r.res === res.value) && (!preset.value || r.preset === preset.value));
    const start = state.recordsPage * RECORD_PAGE_SIZE;
    const end = Math.min(start + RECORD_PAGE_SIZE, rows.length);
    const count = t("recordsResult").replace("{n}", fmtNum(rows.length));
    document.getElementById("records-count").textContent = rows.length ? `${count} · ${start + 1}–${end}` : count;
    const pages = document.getElementById("records-pages");
    pages.setAttribute("aria-label", t("recordsPages"));
    const pageCount = Math.ceil(rows.length / RECORD_PAGE_SIZE);
    pages.innerHTML = pageCount > 1 ? Array.from({ length: pageCount }, (_, i) => {
      const label = escapeHtml(t("recordsPage").replace("{n}", fmtNum(i + 1)));
      return `<button type="button" class="btn-secondary compact" data-page="${i}"
        aria-label="${label}"${i === state.recordsPage ? ' aria-current="page"' : ""}>${fmtNum(i + 1)}</button>`;
    }).join("") : "";
    document.getElementById("records-list").innerHTML =
      renderRecordTable(t("recordsTitle"), "records-table-title", rows.slice(start, end));
  }

  // Inline SVG: Same-GPU Resolution Comparison Horizontal Telemetry Chart (Score + Avg FPS)
  function renderResolutionBarsSvg(gpu, preset, upscaler, cpuTier, activeRes, cpuName) {
    const items = RES_ORDER.map((res) => {
      const est = estimateSpec({ gpu, res, preset, upscaler, cpuTier, cpuName });
      return {
        res,
        score: est.modelScore,
        fps: est.modelFps,
        low: est.modelLow,
        high: est.modelHigh,
      };
    });

    const maxVal = Math.max(20000, ...items.map((d) => d.high)) * 1.08;
    const W = 620;
    const H = 176;
    const padL = 66;
    const padR = 148;
    const padT = 20;
    const plotW = W - padL - padR;
    const rowH = 35;

    const x = (v) => padL + (Math.min(v, maxVal) / maxVal) * plotW;

    const refLines = [
      { v: 11000, label: "11k", color: "#343B48" },
      { v: 15000, label: "15k", color: "#8E774D" },
    ]
      .filter((r) => r.v <= maxVal)
      .map(
        (r) => `<line x1="${x(r.v).toFixed(1)}" y1="${padT - 4}" x2="${x(r.v).toFixed(1)}" y2="${padT + rowH * 4 - 6}" stroke="${r.color}" stroke-dasharray="2 3" stroke-width="1" />
        <text x="${x(r.v).toFixed(1)}" y="${padT - 8}" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9" fill="${r.color === "#8E774D" ? "#C8A86B" : "#6E7685"}">${r.label}</text>`
      )
      .join("");

    const rowsSvg = items
      .map((d, i) => {
        const y = padT + i * rowH;
        const isAct = d.res === activeRes;
        const barW = Math.max(4, x(d.score) - padL);
        const loX = x(d.low);
        const hiX = x(d.high);
        const barFill = isAct ? "#7CC8EC" : "#3E4756";
        const barOpacity = isAct ? "0.85" : "0.55";
        return `<g>
          <text x="${padL - 10}" y="${y + 18}" text-anchor="end" font-family="ui-monospace,monospace" font-size="11.5" font-weight="${isAct ? "700" : "500"}" fill="${isAct ? "#7CC8EC" : "#8891A0"}">${d.res}</text>
          <rect x="${padL}" y="${y + 6}" width="${plotW}" height="15" rx="3" fill="#13161B" stroke="#1E232C" stroke-width="1" />
          <rect x="${padL}" y="${y + 6}" width="${barW.toFixed(1)}" height="15" rx="3" fill="${barFill}" fill-opacity="${barOpacity}" />
          <line x1="${loX.toFixed(1)}" y1="${y + 13.5}" x2="${hiX.toFixed(1)}" y2="${y + 13.5}" stroke="#F3F5F8" stroke-width="1.4" stroke-opacity="0.72" />
          <line x1="${loX.toFixed(1)}" y1="${y + 10}" x2="${loX.toFixed(1)}" y2="${y + 17}" stroke="#F3F5F8" stroke-width="1.2" stroke-opacity="0.72" />
          <line x1="${hiX.toFixed(1)}" y1="${y + 10}" x2="${hiX.toFixed(1)}" y2="${y + 17}" stroke="#F3F5F8" stroke-width="1.2" stroke-opacity="0.72" />
          <text x="${padL + plotW + 10}" y="${y + 18}" font-family="ui-monospace,monospace" font-size="11.5" font-weight="${isAct ? "700" : "500"}" fill="${isAct ? "#F3F5F8" : "#C2CAD6"}">${fmtNum(d.score)}</text>
          <text x="${W - 4}" y="${y + 18}" text-anchor="end" font-family="ui-monospace,monospace" font-size="11" fill="${isAct ? "#7CC8EC" : "#8891A0"}">${fmtFps(d.fps)} FPS</text>
        </g>`;
      })
      .join("");

    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Resolution comparison bars">${refLines}${rowsSvg}</svg>`;
  }

  // ---------- Picker Grouping ----------
  // Vendor/generation group for a GPU or CPU, decided from the model name alone.
  // block orders vendors (GPU: NVIDIA, AMD, Intel; CPU: Ryzen X3D, Intel, Ryzen), gen orders newest first.
  function hardwareGroup(name) {
    const labels = I18N[state.lang].hwGroups;
    let m;
    if ((m = name.match(/^(RTX|GTX) (\d{3,4})\b/))) {
      return m[2].length === 4
        ? { block: 0, gen: Number(m[2].slice(0, 2)), label: `${m[1]} ${m[2].slice(0, 2)}` }
        : { block: 0, gen: Number(m[2][0]), label: `${m[1]} ${m[2][0]}00` };
    }
    if ((m = name.match(/^RX (\d{3,4})\b/))) {
      return { block: 1, gen: Number(m[1][0]), label: `RX ${m[1][0]}${"0".repeat(m[1].length - 1)}` };
    }
    if (/^AMD Radeon Graphics$/.test(name)) return { block: 1, gen: 0, label: labels.radeonIgpu };
    if ((m = name.match(/^Intel Arc ([A-Z])\d{3}\b/))) return { block: 2, gen: m[1].charCodeAt(0), label: `Arc ${m[1]}` };
    if (/^Intel (Iris|Arc Graphics$|UHD)/.test(name)) return { block: 2, gen: 0, label: labels.intelIgpu };
    if ((m = name.match(/^Core Ultra \d (\d)\d{2}/))) return { block: 10, gen: 100 + Number(m[1]), label: `Core Ultra ${m[1]}00` };
    if ((m = name.match(/^(?:Core )?i[3579]-(\d{4,5})/))) {
      // 5 digits (10700K) or mobile 4 digits starting with 1 (1340P) carry a two-digit generation.
      const gen = m[1].length === 5 || m[1][0] === "1" ? Number(m[1].slice(0, 2)) : Number(m[1][0]);
      // 4th gen and older have too few models to stand alone; sub keeps newer generations first inside the merged group.
      return gen >= 5 ? { block: 10, gen, label: labels.coreGen.replace("{n}", gen) } : { block: 10, gen: 4, sub: gen, label: labels.coreOld };
    }
    if ((m = name.match(/^Ryzen \d (\d)\d{3}/))) {
      const series = Number(m[1]);
      if (/X3D/.test(name)) return { block: 9, gen: series, label: `Ryzen ${series}000 X3D` };
      return { block: 12, gen: series, label: `Ryzen ${series}000` };
    }
    return { block: 99, gen: 0, label: labels.other };
  }

  const gpuPerf = (g) => Number(g.coef) || 0;
  const cpuPerf = (c) => (Number(MODEL.coefficients?.cpu?.[c.tier]) || 0) + (Number(c.cpuOffset) || 0);

  // CPU class digit (Ryzen 9/7/5/3, Core i9/i7/i5/i3, Core Ultra 9/7/5); 0 for GPUs and unmatched names.
  const cpuClass = (name) => Number(name.match(/^(?:Ryzen |Core Ultra |(?:Core )?i)(\d)[ -]/)?.[1] ?? 0);

  // Higher first among the same model number: desktop suffixes, then laptop ones. Unlisted suffixes go last.
  const CPU_SUFFIXES = ["X3D2", "X3D", "XT", "X", "KS", "K", "KF", "", "GT", "G", "F", "HX", "H", "HS", "P", "U"];

  // Laptop flag (H, HX, HS, P, U suffixes), model number without the generation digits (i5-14600K: 600,
  // Ryzen 7 9800X3D: 800) and suffix position; zeros for GPUs.
  function cpuModel(name) {
    const m = name.match(/^(?:Ryzen \d |Core Ultra \d |(?:Core )?i\d-)(\d+)([A-Z0-9]*)$/);
    if (!m) return { laptop: 0, number: 0, rank: 0 };
    const genDigits = /i\d-/.test(name) && (m[1].length === 5 || m[1][0] === "1") ? 2 : 1;
    const rank = CPU_SUFFIXES.indexOf(m[2]);
    return { laptop: Number(/^[HPU]/.test(m[2])), number: Number(m[1].slice(genDigits)), rank: rank < 0 ? CPU_SUFFIXES.length : rank };
  }

  // Groups ordered by vendor then newest generation. CPUs inside a group go by generation (merged groups only),
  // class, desktop before laptop, model number, then suffix; GPUs have none of these and go by performance.
  // Name breaks remaining ties.
  function groupByHardware(items, perf) {
    const groups = items.reduce((map, item) => {
      const g = hardwareGroup(item.name);
      const key = `${g.block}|${g.gen}|${g.label}`;
      if (!map.has(key)) map.set(key, { ...g, items: [] });
      map.get(key).items.push(item);
      return map;
    }, new Map());
    return Array.from(groups.values())
      .sort((a, b) => a.block - b.block || b.gen - a.gen)
      .map((g) => ({
        label: g.label,
        items: g.items.sort((a, b) => {
          const [ma, mb] = [cpuModel(a.name), cpuModel(b.name)];
          return (hardwareGroup(b.name).sub ?? 0) - (hardwareGroup(a.name).sub ?? 0) || cpuClass(b.name) - cpuClass(a.name) ||
            ma.laptop - mb.laptop || mb.number - ma.number ||ma.rank - mb.rank || perf(b) - perf(a) || a.name.localeCompare(b.name);
        }),
      }));
  }

  // The generic old/budget preset stays in the model data but is not offered in the CPU pickers.
  const LISTED_CPUS = MODEL.cpu_presets.filter((c) => c.brand !== "Other");

  // ---------- TAB 1: Estimator Rendering ----------
  function renderGpuList() {
    const listEl = document.getElementById("est-gpu-list");
    const q = state.est.gpuQuery.trim().toLowerCase();
    const filtered = MODEL.gpus.filter((g) => {
      if (state.est.brand !== "ALL" && g.brand !== state.est.brand) return false;
      if (state.est.scope === "DESKTOP" && g.laptop) return false;
      if (state.est.scope === "LAPTOP" && !g.laptop) return false;
      if (q && !g.name.toLowerCase().includes(q) && !g.series.toLowerCase().includes(q)) return false;
      return true;
    });

    document.getElementById("est-gpu-count").textContent = `${filtered.length} / ${MODEL.gpus.length}`;

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="mono-meta" style="padding:0.65rem">${escapeHtml(t("noGpuMatch"))}</div>`;
      return;
    }

    listEl.innerHTML = groupByHardware(filtered, gpuPerf)
      .map((group) => {
        const opts = group.items
          .map((g) => `<button type="button" class="gpu-option" role="option" aria-selected="${g.name === state.est.gpu}" data-gpu="${escapeHtml(g.name)}">
          <span class="gpu-opt-name">${escapeHtml(g.name)}</span>
        </button>`)
          .join("");
        return `<div class="gpu-group" role="group" aria-label="${escapeHtml(group.label)}"><div class="gpu-group-label" aria-hidden="true">${escapeHtml(group.label)}</div>${opts}</div>`;
      })
      .join("");
  }

  function renderCpuSelects() {
    const q = state.est.cpuQuery.trim().toLowerCase();
    const estSel = document.getElementById("est-cpu-select");
    const available = LISTED_CPUS;
    const matching = available.filter((c) => !q || c.name.toLowerCase().includes(q) || c.tier.toLowerCase().includes(q));
    const listToShow = matching.length > 0 ? matching : available;

    estSel.innerHTML = groupByHardware(listToShow, cpuPerf)
      .map((group) => {
        const opts = group.items
          .map(
            (c) =>
              `<option value="${escapeHtml(c.name)}" ${c.name === state.est.cpuName ? "selected" : ""}>${escapeHtml(c.name)}</option>`
          )
          .join("");
        return `<optgroup label="${escapeHtml(group.label)}">${opts}</optgroup>`;
      })
      .join("");

    const curOpt = listToShow.find((c) => c.name === state.est.cpuName) || listToShow[0];
    if (curOpt) {
      state.est.cpuName = curOpt.name;
      state.est.cpuTier = curOpt.tier;
      estSel.value = curOpt.name;
    }

    const badgeRow = document.getElementById("est-cpu-badge-row");
    badgeRow.innerHTML = q && !matching.length ? `<span class="pill">${escapeHtml(t("noCpuMatch"))}</span>` : "";
  }

  function renderEstimator() {
    const dlssButton = document.querySelector('#est-upscaler-group [data-val="DLSS"]');
    dlssButton.disabled = !state.est.gpu.startsWith("RTX ");
    if (dlssButton.disabled && state.est.upscaler === "DLSS") {
      state.est.upscaler = "FSR";
      syncSegButtons();
    }
    const res = estimateSpec(state.est);
    if (!res) return;

    const scoreVal = document.getElementById("est-score-value");
    const rangeVal = document.getElementById("est-range-value");
    const tierBadge = document.getElementById("est-tier-badge");

    rangeVal.textContent = `${t("rangeModel")} · ${fmtNum(res.modelLow)} ~ ${fmtNum(res.modelHigh)}`;
    renderNearbyRecords(state.est, res);

    const presetLabel = presetName(state.est.preset);
    document.getElementById("est-spec-summary").textContent = `${state.est.gpu}  /  ${state.est.cpuName}  /  ${state.est.res} · ${presetLabel} · ${state.est.upscaler}`;

    // Dual Primary Readouts: Score & Avg FPS
    scoreVal.textContent = fmtNum(res.modelScore);
    document.getElementById("est-fps-value").textContent = fmtFps(res.modelFps);
    document.getElementById("est-fps-range").textContent = `${t("fpsRangePrefix")}: ${fmtFps(scoreToFps(res.modelLow))} ~ ${fmtFps(scoreToFps(res.modelHigh))} FPS`;

    // Official Tier Crest (with FF14 Brass on 15,000+ 굉장히 쾌적)
    const tier = getTier(res.modelScore);
    tierBadge.className = `tier-crest tier-t${tier.index}`;
    tierBadge.innerHTML = `${tierCrestIconSvg(tier.index)}<span>${escapeHtml(tier.label)} (${tier.min > 0 ? `${fmtNum(tier.min)}+` : "<1,000"})</span>`;

    // Monitor Refresh Rate Readiness Pills (60Hz / 120Hz / 144Hz / 240Hz)
    document.getElementById("est-hz-badges").innerHTML = HZ_TARGETS.map((hz) => {
      const met = res.modelFps >= hz;
      const close = !met && res.modelFps >= hz * 0.92;
      const cls = met ? "met" : close ? "close" : "";
      const mark = met ? "✓" : close ? "~" : "·";
      return `<span class="hz-pill ${cls}" title="${hz}Hz ${met ? t("hzMet") : close ? t("hzClose") : ""}">${mark} ${hz}Hz</span>`;
    }).join("");


    // Resolution comparison bars
    document.getElementById("est-res-chart-sub").textContent = `${state.est.gpu} · ${state.est.upscaler}`;
    document.getElementById("est-res-bars").innerHTML = renderResolutionBarsSvg(
      state.est.gpu,
      state.est.preset,
      state.est.upscaler,
      state.est.cpuTier,
      state.est.res,
      state.est.cpuName
    );
  }

  // ---------- TAB 2: Upgrade Simulator ----------
  function populateUpgradeSelects() {
    const gpuOpts = groupByHardware(MODEL.gpus.slice(), gpuPerf)
      .map((group) => `<optgroup label="${escapeHtml(group.label)}">${group.items
        .map((g) => `<option value="${escapeHtml(g.name)}">${escapeHtml(g.name)}</option>`)
        .join("")}</optgroup>`)
      .join("");
    const available = [state.upg.a, state.upg.b].reduce((options, spec) =>
      options.some((c) => c.name === spec.cpuName) ? options : [...options, { name: spec.cpuName, tier: spec.cpuTier }],
    LISTED_CPUS);
    const cpuOpts = groupByHardware(available.slice(), cpuPerf)
      .map((group) => `<optgroup label="${escapeHtml(group.label)}">${group.items
        .map((c) => `<option value="${escapeHtml(c.name)}" data-tier="${escapeHtml(c.tier)}">${escapeHtml(c.name)}</option>`)
        .join("")}</optgroup>`)
      .join("");

    ["a", "b"].forEach((side) => {
      const gEl = document.getElementById(`upg-${side}-gpu`);
      const cEl = document.getElementById(`upg-${side}-cpu`);
      gEl.innerHTML = gpuOpts;
      cEl.innerHTML = cpuOpts;
      gEl.value = GPU_MAP.has(state.upg[side].gpu) ? state.upg[side].gpu : MODEL.gpus[0].name;
      cEl.value = state.upg[side].cpuName;
      document.getElementById(`upg-${side}-res`).value = state.upg[side].res;
      document.getElementById(`upg-${side}-preset`).value = state.upg[side].preset;
      document.getElementById(`upg-${side}-up`).value = state.upg[side].upscaler;
    });
  }

  function renderUpgrade() {
    const a = state.upg.a;
    const b = state.upg.b;
    for (const [side, spec] of Object.entries(state.upg)) {
      const selector = document.getElementById(`upg-${side}-up`);
      selector.querySelector('[value="DLSS"]').disabled = !spec.gpu.startsWith("RTX ");
      if (!spec.gpu.startsWith("RTX ") && spec.upscaler === "DLSS") {
        spec.upscaler = "FSR";
        selector.value = "FSR";
      }
    }
    const ea = estimateSpec(a);
    const eb = estimateSpec(b);
    if (!ea || !eb) return;

    const sa = ea.modelScore;
    const sb = eb.modelScore;
    const fa = ea.modelFps;
    const fb = eb.modelFps;
    const diff = sb - sa;
    const fpsDiff = fb - fa;
    const pct = (diff / sa) * 100;
    const ta = getTier(sa);
    const tb = getTier(sb);

    document.getElementById("upg-score-a").textContent = fmtNum(sa);
    document.getElementById("upg-fps-a").textContent = `${fmtFps(fa)} FPS`;
    document.getElementById("upg-tier-a").className = `tier-crest compact tier-t${ta.index}`;
    document.getElementById("upg-tier-a").innerHTML = `${tierCrestIconSvg(ta.index)}<span>${escapeHtml(ta.label)}</span>`;
    document.getElementById("upg-range-a").textContent = `${t("rangeModel")} · ${fmtNum(ea.modelLow)} ~ ${fmtNum(ea.modelHigh)}`;

    document.getElementById("upg-score-b").textContent = fmtNum(sb);
    document.getElementById("upg-fps-b").textContent = `${fmtFps(fb)} FPS`;
    document.getElementById("upg-tier-b").className = `tier-crest compact tier-t${tb.index}`;
    document.getElementById("upg-tier-b").innerHTML = `${tierCrestIconSvg(tb.index)}<span>${escapeHtml(tb.label)}</span>`;
    document.getElementById("upg-range-b").textContent = `${t("rangeModel")} · ${fmtNum(eb.modelLow)} ~ ${fmtNum(eb.modelHigh)}`;

    const deltaEl = document.getElementById("upg-delta-num");
    deltaEl.textContent = `${fmtSigned(diff)} ${t("pts")}`;
    deltaEl.className = `upg-delta-val ${diff > 0 ? "pos" : diff < 0 ? "neg" : ""}`;
    document.getElementById("upg-delta-fps").textContent = `${fmtSignedFps(fpsDiff)} FPS`;
    document.getElementById("upg-delta-pct").textContent = fmtSignedPct(pct);

    const tcEl = document.getElementById("upg-tier-change");
    if (tb.index < ta.index) {
      tcEl.textContent = `${t("tierUp")}: ${ta.label} → ${tb.label}`;
    } else if (tb.index > ta.index) {
      tcEl.textContent = `${t("tierDown")}: ${ta.label} → ${tb.label}`;
    } else {
      tcEl.textContent = `${t("tierMaintained")} (${tb.label})`;
    }

  }

  // ---------- TAB 3: Reverse GPU Finder ----------
  function renderFinderTargets() {
    const group = (label, options) => {
      const el = document.createElement("optgroup");
      el.label = label;
      el.append(...options);
      return el;
    };
    const select = document.getElementById("fnd-target");
    select.replaceChildren(
      group(t("finderGroupTier"), FINDER_SCORES.map((score) =>
        new Option(`${t(`target${score / 1000}k`)} (≈ ${fmtFps(scoreToFps(score))} FPS)`, `score:${score}`))),
      group(t("finderGroupFps"), FINDER_FPS.map((fps) =>
        new Option(`${fps} FPS (≈ ${fmtNum(fpsToScore80(fps))} ${t("pts")})`, `fps:${fps}`))),
      group(t("targetCustom"), [
        new Option(t("finderCustomScore"), "custom:score"),
        new Option(t("finderCustomFps"), "custom:fps"),
      ]),
    );
    select.value = state.finder.target;
  }

  // Score and average FPS share one conversion, so every target resolves to a single score threshold.
  function finderTargetScore() {
    const [kind, value] = state.finder.target.split(":");
    if (kind === "custom") return state.finder.customScore;
    return kind === "fps" ? fpsToScore80(Number(value)) : Number(value);
  }

  function syncFinderCustomInput() {
    const custom = state.finder.target.startsWith("custom:");
    document.getElementById("fnd-custom-wrap").hidden = !custom;
    if (!custom) return;

    const fps = state.finder.target === "custom:fps";
    const input = document.getElementById("fnd-custom-value");
    document.getElementById("fnd-custom-label").textContent = t(fps ? "finderCustomFps" : "finderCustomScore");
    input.min = fps ? "1" : "1000";
    input.step = fps ? "any" : "1";
    input.inputMode = fps ? "decimal" : "numeric";
    input.value = fps ? fmtFps(scoreToFps(state.finder.customScore)) : String(state.finder.customScore);
  }

  function renderFinder() {
    const f = state.finder;
    const targetScore = finderTargetScore();
    document.getElementById("fnd-threshold-pill").textContent = t("finderThresh")
      .replace("{score}", fmtNum(targetScore))
      .replace("{fps}", fmtFps(scoreToFps(targetScore)));

    // Sync responsive-table mobile card labels
    const table = document.getElementById("finder-table");
    table.style.setProperty("--label-2", `"${t("colPredScore")}"`);
    table.style.setProperty("--label-3", `"${t("colPredFps")}"`);
    table.style.setProperty("--label-4", `"${t("colRange")}"`);
    table.style.setProperty("--label-5", `"${t("colTier")}"`);
    table.style.setProperty("--label-6", `"${t("colAction")}"`);

    const repCpu = MODEL.cpu_presets.find((c) => c.tier === f.cpuTier);
    const repCpuName = repCpu ? repCpu.name : undefined;
    const rows = MODEL.gpus
      .filter((g) => {
        if (f.brand !== "ALL" && g.brand !== f.brand) return false;
        if (f.desktopOnly && g.laptop) return false;
        return true;
      })
      .map((g) =>
        estimateSpec({
          gpu: g.name,
          res: f.res,
          preset: f.preset,
          upscaler: f.upscaler,
          cpuTier: f.cpuTier,
          cpuName: repCpuName,
        })
      )
      .filter((est) => est && (f.strictLow ? est.modelLow : est.modelScore) >= targetScore)
      .sort((x, y) => x.modelScore - y.modelScore);

    document.getElementById("fnd-count-badge").textContent = `${t("finderMatchCount")}: ${rows.length} / ${MODEL.gpus.length}`;

    const tbody = document.getElementById("finder-tbody");
    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:1.5rem;color:var(--ink-subtle)">${escapeHtml(t("finderNoMatch"))}</td></tr>`;
      return;
    }

    tbody.innerHTML = rows
      .map((est) => {
        const tier = getTier(est.modelScore);
        return `<tr>
          <th scope="row">${escapeHtml(est.gpu.name)}</th>
          <td class="num"><strong style="color:var(--ink)">${fmtNum(est.modelScore)}</strong></td>
          <td class="num fps-cell">${fmtFps(est.modelFps)} FPS</td>
          <td class="num">${fmtNum(est.modelLow)} ~ ${fmtNum(est.modelHigh)}</td>
          <td><span class="tier-crest compact tier-t${tier.index}">${tierCrestIconSvg(tier.index)}<span>${escapeHtml(tier.label)}</span></span></td>
          <td><button type="button" class="btn-secondary compact finder-apply-btn" data-gpu="${escapeHtml(est.gpu.name)}">${escapeHtml(t("btnApplyToEst"))}</button></td>
        </tr>`;
      })
      .join("");
  }

  function applySpecToEstimator(gpu, res, preset, upscaler, cpuTier) {
    if (window.EVERCOLD_INFERENCE.score({ gpu, res, preset, upscaler, cpuTier }) === null) return;
    state.est.gpu = gpu;
    state.est.res = res;
    state.est.preset = preset;
    state.est.upscaler = upscaler;
    const presetCpu = MODEL.cpu_presets.find((c) => c.tier === cpuTier);
    if (presetCpu) {
      state.est.cpuName = presetCpu.name;
      state.est.cpuTier = presetCpu.tier;
    }
    state.est.gpuQuery = "";
    state.est.cpuQuery = "";
    document.getElementById("est-cpu-search").value = "";
    state.est.brand = "ALL";
    state.est.scope = "ALL";
    document.getElementById("est-gpu-search").value = "";
    syncFilterButtons();
    syncSegButtons();
    renderGpuList();
    renderCpuSelects();
    renderEstimator();
    activateTab(document.getElementById("tab-estimator"), true);
  }

  // ---------- i18n Application ----------
  function applyI18n() {
    document.documentElement.lang = state.lang;
    document.title = t("pageTitle");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (I18N[state.lang][key]) el.textContent = I18N[state.lang][key];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.dataset.i18nPlaceholder;
      if (I18N[state.lang][key]) el.placeholder = I18N[state.lang][key];
    });
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === state.lang));
    });

    syncSegButtons();
    renderGpuList();
    renderCpuSelects();
    renderEstimator();
    populateUpgradeSelects();
    renderUpgrade();
    renderFinderTargets();
    syncFinderCustomInput();
    renderFinder();
    renderRecords(true);
  }

  // ---------- Accessible Tabs (modern-web-guidance: tabs) ----------
  const tabButtons = Array.from(document.querySelectorAll('[role="tab"]'));
  const tabPanels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

  function activateTab(tabBtn, moveFocus = false) {
    state.activeTab = tabBtn.id;
    tabButtons.forEach((btn) => {
      const selected = btn === tabBtn;
      btn.setAttribute("aria-selected", String(selected));
      btn.tabIndex = selected ? 0 : -1;
      btn.toggleAttribute("focusgroupstart", selected);
    });
    tabPanels.forEach((panel) => {
      const isTarget = panel.id === tabBtn.dataset.panel;
      panel.hidden = isTarget ? false : "until-found";
    });
    tabBtn.scrollIntoView({ block: "nearest", inline: "nearest", container: "nearest" });
    if (moveFocus) tabBtn.focus();
  }

  tabButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => activateTab(btn, false));
    btn.addEventListener("keydown", (ev) => {
      let next = null;
      if (ev.key === "ArrowRight") next = tabButtons[(idx + 1) % tabButtons.length];
      else if (ev.key === "ArrowLeft") next = tabButtons[(idx - 1 + tabButtons.length) % tabButtons.length];
      else if (ev.key === "Home") next = tabButtons[0];
      else if (ev.key === "End") next = tabButtons[tabButtons.length - 1];
      if (next) {
        ev.preventDefault();
        activateTab(next, true);
      }
    });
  });

  tabPanels.forEach((panel) => {
    panel.addEventListener("beforematch", () => {
      const owner = document.getElementById(panel.getAttribute("aria-labelledby"));
      if (owner) activateTab(owner, false);
    });
  });

  // Scrollability fade fallback when scroll-driven animations are unsupported (modern-web-guidance: tabs)
  if (!CSS.supports("animation-timeline", "scroll()")) {
    const tablist = document.querySelector(".tablist");
    if (tablist && tablist.firstElementChild && tablist.lastElementChild) {
      const [first, last] = [tablist.firstElementChild, tablist.lastElementChild];
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach(({ target, intersectionRatio }) => {
            tablist.classList.toggle(target === first ? "more-start" : "more-end", intersectionRatio < 1);
          });
        },
        { root: tablist, threshold: 1, rootMargin: "1px" }
      );
      obs.observe(first);
      obs.observe(last);
    }
  }

  // ---------- Event Wiring ----------
  function syncFilterButtons() {
    document.querySelectorAll("#est-gpu-brand-filters .chip-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.brand === state.est.brand);
    });
    document.querySelectorAll("#est-gpu-scope-filters .chip-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.scope === state.est.scope);
    });
  }

  function syncSegButtons() {
    document.querySelectorAll("#est-res-group .seg-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.classList.toggle("active", b.dataset.val === state.est.res))));
    document.querySelectorAll("#est-preset-group .seg-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.classList.toggle("active", b.dataset.val === state.est.preset))));
    document.querySelectorAll("#est-upscaler-group .seg-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.classList.toggle("active", b.dataset.val === state.est.upscaler))));
  }

  ["records-gpu", "records-cpu", "records-res", "records-preset"].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener(el.tagName === "SELECT" ? "change" : "input", () => {
      state.recordsPage = 0;
      renderRecords();
    });
  });
  document.getElementById("records-pages").addEventListener("click", (ev) => {
    const button = ev.target.closest("button[data-page]");
    if (!button) return;
    state.recordsPage = Number(button.dataset.page);
    renderRecords();
    document.querySelector('#records-pages [aria-current="page"]').focus();
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lang = btn.dataset.lang;
      applyI18n();
    });
  });

  document.getElementById("est-gpu-brand-filters").addEventListener("click", (ev) => {
    const btn = ev.target.closest(".chip-btn");
    if (!btn) return;
    state.est.brand = btn.dataset.brand;
    syncFilterButtons();
    renderGpuList();
  });

  document.getElementById("est-gpu-scope-filters").addEventListener("click", (ev) => {
    const btn = ev.target.closest(".chip-btn");
    if (!btn) return;
    state.est.scope = btn.dataset.scope;
    syncFilterButtons();
    renderGpuList();
  });

  document.getElementById("est-gpu-search").addEventListener("input", (ev) => {
    state.est.gpuQuery = ev.target.value;
    renderGpuList();
  });

  document.getElementById("est-gpu-list").addEventListener("click", (ev) => {
    const opt = ev.target.closest(".gpu-option");
    if (!opt) return;
    state.est.gpu = opt.dataset.gpu;
    renderGpuList();
    renderEstimator();
  });

  document.getElementById("est-cpu-search").addEventListener("input", (ev) => {
    state.est.cpuQuery = ev.target.value;
    renderCpuSelects();
    renderEstimator();
  });

  document.getElementById("est-cpu-select").addEventListener("change", (ev) => {
    const found = MODEL.cpu_presets.find((c) => c.name === ev.target.value);
    if (found) {
      state.est.cpuName = found.name;
      state.est.cpuTier = found.tier;
      renderCpuSelects();
      renderEstimator();
    }
  });

  document.getElementById("est-res-group").addEventListener("click", (ev) => {
    const btn = ev.target.closest(".seg-btn");
    if (!btn) return;
    state.est.res = btn.dataset.val;
    syncSegButtons();
    renderEstimator();
  });

  document.getElementById("est-preset-group").addEventListener("click", (ev) => {
    const btn = ev.target.closest(".seg-btn");
    if (!btn) return;
    state.est.preset = btn.dataset.val;
    syncSegButtons();
    renderEstimator();
  });

  document.getElementById("est-upscaler-group").addEventListener("click", (ev) => {
    const btn = ev.target.closest(".seg-btn");
    if (!btn) return;
    state.est.upscaler = btn.dataset.val;
    syncSegButtons();
    renderEstimator();
  });

  // Tab 2 events
  ["a", "b"].forEach((side) => {
    document.getElementById(`upg-${side}-gpu`).addEventListener("change", (ev) => {
      state.upg[side].gpu = ev.target.value;
      renderUpgrade();
    });
    document.getElementById(`upg-${side}-cpu`).addEventListener("change", (ev) => {
      state.upg[side].cpuName = ev.target.value;
      state.upg[side].cpuTier = ev.target.selectedOptions[0].dataset.tier;
      renderUpgrade();
    });
    document.getElementById(`upg-${side}-res`).addEventListener("change", (ev) => {
      state.upg[side].res = ev.target.value;
      renderUpgrade();
    });
    document.getElementById(`upg-${side}-preset`).addEventListener("change", (ev) => {
      state.upg[side].preset = ev.target.value;
      renderUpgrade();
    });
    document.getElementById(`upg-${side}-up`).addEventListener("change", (ev) => {
      state.upg[side].upscaler = ev.target.value;
      renderUpgrade();
    });
  });


  // Tab 3 events
  document.getElementById("fnd-res").addEventListener("change", (ev) => { state.finder.res = ev.target.value; renderFinder(); });
  document.getElementById("fnd-preset").addEventListener("change", (ev) => { state.finder.preset = ev.target.value; renderFinder(); });
  document.getElementById("fnd-upscaler").addEventListener("change", (ev) => { state.finder.upscaler = ev.target.value; renderFinder(); });
  document.getElementById("fnd-cpu-tier").addEventListener("change", (ev) => { state.finder.cpuTier = ev.target.value; renderFinder(); });
  document.getElementById("fnd-target").addEventListener("change", (ev) => {
    if (ev.target.value.startsWith("custom:")) state.finder.customScore = finderTargetScore();
    state.finder.target = ev.target.value;
    syncFinderCustomInput();
    renderFinder();
  });
  document.getElementById("fnd-custom-value").addEventListener("input", (ev) => {
    const value = ev.target.valueAsNumber;
    if (!Number.isFinite(value) || value <= 0) return;
    const score = state.finder.target === "custom:fps" ? fpsToScore80(value) : Math.round(value);
    state.finder.customScore = Math.max(1000, score);
    renderFinder();
  });
  document.getElementById("fnd-brand").addEventListener("change", (ev) => { state.finder.brand = ev.target.value; renderFinder(); });
  document.getElementById("fnd-desktop-only").addEventListener("change", (ev) => { state.finder.desktopOnly = ev.target.checked; renderFinder(); });
  document.getElementById("fnd-strict-low").addEventListener("change", (ev) => { state.finder.strictLow = ev.target.checked; renderFinder(); });

  document.getElementById("finder-tbody").addEventListener("click", (ev) => {
    const btn = ev.target.closest(".finder-apply-btn");
    if (!btn) return;
    applySpecToEstimator(btn.dataset.gpu, state.finder.res, state.finder.preset, state.finder.upscaler, state.finder.cpuTier);
  });

  // Local calendar date; storage can be blocked (private mode), in which case the notice shows every time.
  // The key is prefixed because every project page on the same github.io account shares one origin.
  const NOTICE_KEY = "ff14-spec-checker.noticeHiddenOn";
  const today = () => new Date().toLocaleDateString("sv-SE");
  const noticeHiddenToday = () => {
    try {
      return localStorage.getItem(NOTICE_KEY) === today();
    } catch {
      return false;
    }
  };
  document.getElementById("estimate-notice-hide-today").addEventListener("click", () => {
    try {
      localStorage.setItem(NOTICE_KEY, today());
    } catch {
      // Not saved: the dialog still closes and returns on the next visit.
    }
  });

  // Initial Boot
  applyI18n();
  if (!noticeHiddenToday()) document.getElementById("estimate-notice").showModal();
})();

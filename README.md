<h1 align="center">FF14 사양측정기</h1>

<p align="center">
  <strong>PC 사양별 파이널판타지14 패치 8.0(Evercold) 벤치마크 점수와 평균 FPS를 예측하는 무설치 정적 웹 도구</strong>
</p>

<p align="center">
  <a href="https://forultraplayer.github.io/ff14-spec-checker/"><img src="https://img.shields.io/badge/Live-GitHub%20Pages-22c55e" alt="Live Demo"></a>
  <img src="https://img.shields.io/badge/Stack-Static%20Web%20%C2%B7%20Zero%20CDN-0078D4" alt="Static Web Zero CDN">
  <img src="https://img.shields.io/badge/i18n-KO%20%C2%B7%20EN%20%C2%B7%20JP-555555" alt="Languages KO EN JP">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue" alt="License: MIT"></a>
</p>

<p align="center">
  한국어 · <a href="README.en.md">English</a><br>
  <a href="#특징">특징</a> ·
  <a href="#사용">사용</a> ·
  <a href="#세부-레퍼런스">세부 레퍼런스</a> ·
  <a href="#로컬-실행">로컬 실행</a> ·
  <a href="#라이선스">라이선스</a>
</p>

---

커뮤니티가 공유한 **파이널판타지14 패치 8.0(Evercold)** 벤치마크 데이터를 바탕으로 GPU · CPU · 해상도 · 프리셋 · 업스케일러 조합별 예상 점수와 평균 FPS를 브라우저에서 즉시 계산합니다.

외부 CDN이나 서버 요청 없이 HTML · CSS · JavaScript와 내장 모델 번들만으로 동작하며, 한국어 · 영어 · 일본어 전환을 지원합니다.

```text
웹 페이지: https://forultraplayer.github.io/ff14-spec-checker/
입력 예시: RTX 5070 Ti / Ryzen 7 9800X3D / 1440p · 최고품질 · FSR
출력 항목: 예상 점수 + 70% 예측 구간(PI70) + 공식 등급
           예상 평균 FPS + FPS 구간 + 주사율 충족(60/120/144/240Hz)
           유사 사양 실측 비교 + 동일 GPU 해상도별 비교 차트
```

> [!NOTE]
> **비공식 참고 도구 및 지원 범위**: SQUARE ENIX Co., Ltd.와 무관한 비공식 커뮤니티 통계 도구이며 FINAL FANTASY XIV는 SQUARE ENIX의 등록상표입니다. **최고품질** · **고품질(데스크톱)** 프리셋과 게임 기본 **FSR** · **DLSS**(RTX GPU 전용) 기준이며, 개별 그래픽 옵션 조정, DLSS 파일 교체, CPU 오버클럭, 메모리 클럭, 시스템별 병목은 반영하지 않습니다. 예상 성능을 가늠하는 참고값으로 사용해 주세요.

## 특징

- **사양 예측**: GPU(79종: 데스크톱 62종, 노트북 · 내장 17종)와 CPU(선택 목록 169종, 6개 등급)를 검색 · 필터링해 예상 점수, PI70 예측 구간, 공식 벤치마크 등급, 예상 평균 FPS, 60/120/144/240Hz 주사율 충족 여부를 확인합니다. 유사 사양 실측(5개 조건 일치 → 동일 GPU · 해상도 → 유사 성능 GPU 순)과 동일 GPU 해상도별 인라인 SVG 차트를 함께 제공합니다.
- **업그레이드 비교**: 현재 사양과 변경 사양의 GPU · CPU · 해상도 · 프리셋 · 업스케일러를 나란히 비교해 점수 변화량, 평균 FPS 변화량, 증감률(%), 공식 등급 변화를 표시합니다.
- **GPU 추천(역추적)**: 목표 등급 · 점수 또는 목표 평균 FPS(직접 입력 가능)를 고르면 해상도 · 프리셋 · 업스케일러 · CPU 등급 조건을 만족하는 GPU를 낮은 점수 순으로 정렬합니다. 제조사 필터, 데스크톱 전용 필터, 보수적 하한 예측치(PI70 하한) 충족 필터와 **예측기 적용** 버튼을 지원합니다.
- **유저 벤치마크 검색**: 실측 벤치마크 **1,081건**을 GPU · CPU · 해상도 · 프리셋으로 필터링하고 페이지당 100건씩 조회합니다. 미기재된 평균 FPS · 로딩 시간은 미기재로 표시합니다.
- **무의존 정적 앱 · 다국어**: 외부 CDN이나 백엔드 API 없이 동작하며 브라우저 언어에 맞춰 **KO** · **EN** · **JP**를 자동 선택합니다(미지원 언어는 영어 기본). 초기 안내 창의 **오늘 하루 보지 않기** 설정만 `localStorage`(`ff14-spec-checker.noticeHiddenOn`)에 저장합니다.

## 사용

1. [FF14 사양측정기 웹 페이지](https://forultraplayer.github.io/ff14-spec-checker/)를 엽니다.
2. **사양 예측** 탭에서 GPU 제조사 · 폼팩터 · 검색어와 CPU를 고르고 출력 해상도(`1080p` · `1440p` · `UWQHD` · `4K`), 그래픽 프리셋(**최고품질** / **고품질(데스크톱)**), 업스케일러(**FSR** / **DLSS**)를 선택합니다.
3. 다른 조합과 비교하려면 **업그레이드 비교** 탭을, 목표 점수 · FPS에 맞는 그래픽카드를 찾으려면 **GPU 추천** 탭을, 원본 실측을 보려면 **유저 벤치마크** 탭을 엽니다.
4. 오류 제보나 데이터 이상 신고는 [GitHub Issues](https://github.com/ForUltraplayer/ff14-spec-checker/issues)에 남겨 주세요.

## 세부 레퍼런스

<details>
<summary><strong>데이터셋 · 모델 · 검증 요약 (schema 3.0.0)</strong></summary>

- **생성 시각**: `2026-12-09T06:41:11+00:00`
- **데이터셋**: Evercold 전체 수집 1,221건(적격 1,122건, 학습 1,087건), 브라우저 표시 실측 **1,081건**, 고유 GPU **79종**(NVIDIA · AMD · Intel), `model.json` CPU 프리셋 170개(선택 목록은 일반 `Other` 1개를 제외한 **169종**), 참고용 Dawntrail 7.0 v11 비교 데이터 634건
- **예측 모델**: `evercold_stock_observed_huber` 로그 점수 모델과 부드러운 CPU 상한(`ceiling_power = 4`), CPU 등급별 교차검증 잔차로 보정한 PI70 예측 구간(실측의 약 70% 포함 목표)
- **CPU 등급(6개)**: `x3d_9000`, `x3d_7000`, `x3d_5000`, `highend_modern`, `mainstream`, `older_budget_mobile`
- **점수 → 평균 FPS 변환**: Evercold 8.0 동반 실측(`n = 50`) 기반 선형 회귀(`R² = 0.9976`, 선형 MAE 1.32 FPS)
- **5-Fold 교차검증(`cv5_evercold`, `n = 587`)**: `R² = 0.848`, 중앙값 절대백분율오차(median APE) `6.84%`, 공식 등급 정확도 `81.94%`, PI70 포함률 `70.19%`

</details>

<details>
<summary><strong>공식 벤치마크 등급 기준</strong></summary>

| 기준 점수 | 한국어 | English | 日本語 |
|---:|---|---|---|
| 15,000+ | 굉장히 쾌적 | Extremely High | 非常に快適 |
| 11,000+ | 아주 쾌적 | Very High | とても快適 |
| 8,000+ | 쾌적 | High | 快適 |
| 6,000+ | 약간 쾌적 | Fairly High | やや快適 |
| 4,000+ | 보통 | Standard | 普通 |
| 2,500+ | 설정 변경 필요 | Slightly Low | 設定変更を推奨 |
| 1,000+ | 설정 변경 권장 | Low | 設定変更が必要 |
| &lt; 1,000 | 동작 곤란 | Insufficient | 動作困難 |

</details>

<details>
<summary><strong>저장소 파일 구성</strong></summary>

| 파일 | 역할 |
|---|---|
| `index.html` | 4개 탭, 언어 전환, 안내 다이얼로그, 푸터 마크업 |
| `style.css` | 다크 워크벤치 스타일(외부 글꼴 · CDN 미사용) |
| `inference.js` | 점수 · PI70 구간 계산 공용 모듈(`window.EVERCOLD_INFERENCE`) |
| `app.js` | 사양 예측 · 업그레이드 비교 · GPU 추천 · 유저 벤치마크 UI 및 다국어(KO/EN/JP) 로직 |
| `model.js` | 브라우저 로딩용 내장 모델 번들(`window.EVERCOLD_MODEL`) |
| `model.json` | 모델 계수 · GPU/CPU 메타데이터 · 실측 데이터 원본 JSON |

</details>

## 로컬 실행

빌드 단계나 패키지 설치가 필요 없습니다. 저장소를 내려받아 `index.html`을 직접 열거나 정적 서버로 띄웁니다.

```powershell
git clone https://github.com/ForUltraplayer/ff14-spec-checker.git
cd ff14-spec-checker
python -m http.server 8000
```

브라우저에서 `http://localhost:8000`을 열면 GitHub Pages와 동일하게 동작합니다.

## 라이선스

[MIT](LICENSE) 라이선스로 배포합니다.

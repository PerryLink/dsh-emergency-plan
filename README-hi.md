# dsh-emergency-plan

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन स्थानीय केवल-पढ़ने वाला प्लगइन
<!-- automd:compat -->

> **P0 नियामक अद्यतन चेतावनी (2026-05-01)**: खतरनाक रसायन आपातकालीन योजना खंडों को 1 मई 2026 से प्रभावी *खतरनाक रसायन सुरक्षा कानून* (राष्ट्रपति आदेश सं. 64) के अनुरूप होना चाहिए।

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **4,934** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-emergency-plan); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-emergency-plan` सुरक्षा प्रबंधकों और आपातकालीन योजना लेखकों के लिए DeepSeek Harness (DSH) का एक ऑफ़लाइन, केवल-पढ़ने वाला चेकिंग प्लगइन है। यह JSON, YAML, Markdown या प्लेन-टेक्स्ट रूपरेखा पढ़ता है और **GB/T 29639-2020** पर आधारित 9 डेटा-संचालित नियम (`EP-001` से `EP-009`) लागू करता है।

![dsh-emergency-plan tool card screenshot](docs/assets/dsh-emergency-plan-tool-card-2026-12-14.png)

## त्वरित शुरुआत

### 1. प्लगइन इंस्टॉल करें

```bash
dsh plugin --profile <name> add dsh-emergency-plan
```

या Git चैनल से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-emergency-plan
```

### 2. ऑफ़लाइन त्वरित जांच चलाएँ

पैकेज बनाएँ और बंडल किया गया नमूना (`samples/quickstart/input/EP-001-unsafe.json`) चलाएँ:

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

अपेक्षित सारांश आउटपुट: `emergency_plan: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 5`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. DSH सत्र के अंदर चलाएँ

अपने योजना दस्तावेज़ पर `emergency_plan` चलाने के लिए DeepSeek Harness से कहें:

```text
Run emergency_plan on samples/quickstart/input/EP-001-unsafe.json.
```

## मुख्य क्षमताएँ

- **प्रकार-विशिष्ट GB/T 29639-2020 तत्व जांच**: विशेष (`EP-001`, 7.1–7.4), व्यापक (`EP-002`, 6.1–6.5, वर्तमान 5 मुख्य तत्व) और ऑन-साइट निपटान योजनाओं (`EP-003`, 8.1–8.4) का मूल्यांकन करता है।
- **तीन-चरणीय शीर्षक मिलान और पृष्ठ/पंक्ति लोकेटर**: सामान्यीकरण, कंटेनमेंट और एडिट दूरी से उपनामों का मिलान करता है।
- **डेटा-संचालित नियम पैक और उद्धरण सुरक्षा**: तत्व चेकलिस्ट और सीमाएँ `rules/emergency-plan.yaml` में सहेजता है।
- **वैकल्पिक अनुलग्नक और संस्करण जांच**: स्पष्ट रूप से सक्षम होने तक `EP-009` (`requireAttachments: false`) और `EP-008` (`versionPatterns`) को `skipped[]` में रखता है।

## यह कैसे काम करता है

![dsh-emergency-plan workflow diagram](docs/assets/dsh-emergency-plan-flow-v5-light.svg)

1. `file` या इनलाइन `material` से आपातकालीन योजना का विश्लेषण करता है।
2. `planType` से सक्रिय चेकलिस्ट चुनता है और गैर-रिक्त अनुभाग सत्यापित करता है।
3. क्रॉस-कटिंग जांच (`EP-004`–`EP-009`) चलाकर `issues[]` और `skipped[]` अलग करता है।
4. संरचित `markdown` रिपोर्ट, `reportJson`, `summary` और `warnings` लौटाता है।

## कमांड, टूल और UI

प्लगइन DeepSeek Harness में 1 केवल-पढ़ने वाला (`R0`) टूल पंजीकृत करता है:

| टूल नाम | अनुमति स्तर | उद्देश्य |
| --- | --- | --- |
| `emergency_plan` | `R0` (केवल-पढ़ने के लिए) | स्थानीय आपातकालीन योजना पढ़ता है और पृष्ठ/पंक्ति लोकेटर के साथ GB/T 29639-2020 पूर्णता जांचता है |

पूर्ण पैरामीटर और सभी 9 नियमों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

मुख्य प्लगइन कॉन्फ़िगरेशन विकल्प नीचे सारांशित हैं:

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/emergency-plan.yaml` | प्लगइन रूट के सापेक्ष YAML नियम पैक का पथ |
| `disabledRules` | `string[]` | `[]` | अक्षम किए जाने वाले नियम ID (`skipped` में सूचीबद्ध) |
| `onlyRules` | `string[]` | `[]` | चलाने वाले नियम ID की अनुमति सूची; खाली होने पर सभी चलते हैं |
| `skipNotes` | `string` | `""` | प्रत्येक `skipped` कारण में जोड़ा गया वैकल्पिक नोट |
| `timeoutMs` | `number` | `120000` | मिलीसेकंड में सहयोगी टाइमआउट बजट |

नियम-स्तरीय विकल्पों (`elements`, `minPageRatio`, `versionPatterns`, `requireAttachments`) के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **केवल-पढ़ने के लिए और ऑफ़लाइन**: डिस्क पर नहीं लिखता, नेटवर्क एक्सेस नहीं करता और कोई बाहरी मॉडल कॉल नहीं करता।
- **केवल सलाहकार विसंगतियाँ**: GB/T 29639-2020 एक स्वैच्छिक राष्ट्रीय मानक है, इसलिए `error` के बजाय `warn` उत्सर्जित करता है।
- **पृष्ठ संख्या केवल सूचनात्मक**: `EP-005` और `EP-006` `info` पर सीमित हैं।
- **प्रारूपण बनाम मूल्यांकन मानक**: **GB/T 29639-2020** के तहत प्रारूपण जांचता है; मूल्यांकन दिशानिर्देश को **YJ/T 9011-2019** (पूर्व में AQ/T 9011-2019) के रूप में पुनः क्रमांकित किया गया है।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (शुद्ध ESM)
- **संदर्भ मानक**: GB/T 29639-2020 और SAWS आदेश सं. 88 (MEM आदेश सं. 2 द्वारा संशोधित)

## विस्तार और उन्नत उपयोग

- **स्थानीय शीर्षक उपनाम जोड़ें**: `rules/emergency-plan.yaml` कॉपी करें और `rulesFile` इंगित करें।
- **अनुलग्नक और संस्करण ऑडिट सक्षम करें**: `EP-009` पर `requireAttachments: true` और `EP-008` पर `versionPatterns` भरें।
- **अनइंस्टॉल**: `dsh plugin --profile <name> remove dsh-emergency-plan` चलाएँ।

## सामान्य प्रश्न

**1. `EP-002` पुराने "8 तत्वों" के बजाय 5 शीर्ष-स्तरीय तत्व क्यों जांचता है?**  
आठ-तत्वों की सूची पुराने GB/T 29639—2013 से आई थी। वर्तमान **GB/T 29639-2020** 5 शीर्ष-स्तरीय तत्व (6.1–6.5) निर्दिष्ट करता है।

**2. `EP-008` और `EP-009` डिफ़ॉल्ट रूप से `skipped` में क्यों हैं?**  
कॉलर अक्सर अनुलग्नकों के बिना केवल मुख्य भाग पास करते हैं और संस्करण टैग संगठन के अनुसार भिन्न होते हैं।

**3. क्या मैं बिना पृष्ठ संख्या वाली Markdown योजना जांच सकता हूँ?**  
हाँ। पार्सर पंक्ति संख्याओं पर वापस लौटता है और `EP-006` केवल `info` नोट देता है।

## पारिस्थितिकी तंत्र और अंतरसंचालनीयता

यह प्लगइन PerryLink DSH प्लगइन परिवार का हिस्सा है और `dsh-drill-script-check`, `dsh-hidden-risk-map` और `dsh-rulefile-check` के साथ जुड़ता है। [docs/family.md](docs/family.md) में सभी 99 प्लगइन देखें।

## विकास और लाइसेंस

### स्थानीय विकास और सत्यापन

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है।

### लाइसेंस

[Apache-2.0](LICENSE) लाइसेंस के तहत।

<!-- automd:footer -->

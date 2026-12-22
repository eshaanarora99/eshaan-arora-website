# AUDIO_LICENSING.md — Legally Reusable Native-Speaker Spanish Audio Research

Retoma defaults to offline-capable browser Web Speech API synthesis so the core application ships with zero external runtime dependencies and minimal static bundle size. However, synthetic TTS lacks the prosodic variability, vowel reduction, elision, and regional cadence of authentic native Spanish speech.

This document evaluates legally reusable, open-licensed native-speaker Spanish audio corpora compatible with static hosting at `https://eshaanarora.com/lab/retoma/` at zero recurring infrastructure cost.

---

## 1. Candidate Open-Licensed Corpora

| Source | License | Regional Coverage | Attribution / Legal Obligations | Suitability for Retoma |
|---|---|---|---|---|
| **Mozilla Common Voice (Spanish)** (Scripted Speech v26–28 & Spontaneous Speech v5 via Mozilla Data Collective) | **CC0-1.0** (Public Domain Dedication) | Validated subsets tagged by self-reported accent: Mexico, Caribbean, Rioplatense, Andean/Colombia, Peninsular Spain, Central America | No legal attribution required under CC0 (good-faith credit recommended). No ShareAlike requirement. | **Primary recommended source** for authentic regional connected speech, spontaneous monologues, and dictation clips. |
| **Lingua Libre** (Wikimédia France / Wikimedia Commons) | **CC-BY-SA 4.0** (most recordings; select CC0) | Wide Spanish contributor coverage across Spain and Latin America | Requires author credit, license link, and ShareAlike notice for redistributed audio files. Does not require open-sourcing unrelated app code, only derivative audio works. | **Strong source for isolated lexical pronunciation** (500-lemma vocabulary deck audio). |
| **LibriVox** (via Internet Archive) | **Public Domain Mark 1.0** (US public domain donation) | Diverse volunteer Spanish narrators (Spain, Argentina, Mexico, Colombia) | Territorial caveat: LibriVox recordings are public domain in the US, but underlying text/sound-recording terms can differ in non-US jurisdictions. Restrict excerpts to authors unambiguously in the global public domain (>70+ yrs post-mortem). | **Good source for longer literary/historical listening passages** (B2–C1). |
| **Tatoeba Audio** | **Mixed per contributor** (text defaults to CC-BY 2.0 FR; audio includes CC-BY 4.0, CC-BY-NC 4.0, and **unlicensed** clips) | Mixed Spanish dialects | **High compliance risk if bulk-imported:** many audio rows lack an explicit license or carry non-commercial (`NC`) clauses. Must filter strictly per-row to explicit `CC0` or `CC-BY` licenses with contributor attribution. | **Use only with strict per-clip license verification**; lower priority than Common Voice CC0. |

---

## 2. Static Hosting Budget & Offline Storage Architecture

Shipping raw audio for 50 listening activities directly inside the mandatory Service Worker precache would bloat initial install size (e.g., 50 × 200 KB MP3/Opus = ~10 MB). Instead, Retoma's architecture supports **optional progressive audio caching**:

1. **Manifest-Driven Audio Metadata:** Each `ListeningActivity` record supports an optional `audioAsset` object:
   ```ts
   interface LicensedAudioAsset {
     url: string;           // Relative static path under /lab/retoma/audio/ or user-hosted static mirror
     codec: 'audio/ogg; codecs=opus' | 'audio/mpeg';
     durationSeconds: number;
     speakerRegion: DialectPreference;
     sourceName: 'Mozilla Common Voice' | 'Lingua Libre' | 'LibriVox';
     license: 'CC0-1.0' | 'CC-BY-SA-4.0' | 'Public-Domain-US';
     attribution: string;
     sourceUrl: string;
   }
   ```
2. **Opus Compression Target:** Voice-only 24 kbps Opus (`audio/ogg; codecs=opus`, with AAC/MP3 fallback for older iOS Safari) delivers crisp speech at ~180 KB per minute (~60–90 KB for a 20–30 second listening clip).
3. **On-Demand Cache API Storage:** Never force all audio clips into `sw.js` `install` precache. Cache individual clips on first playback (or via an explicit "Download Listening Pack for Offline" toggle), falling back automatically to Web Speech API TTS whenever a clip is absent or offline.

---

## 3. Current Phase 2 Implementation Status

- **Audio Playback Architecture:** `ListeningStudioView` and `FluencyStudioView` are built to play a licensed native `audioAsset` via HTML5 `<audio>` (with `playbackRate` controls `0.75×–1.25×` and visible license/attribution badge) whenever attached, and degrade seamlessly to offline Web Speech API TTS with dialect selection when no audio binary is bundled.
- **No Unlicensed Audio Committed:** Phase 2 commits zero third-party audio binaries until specific CC0 Common Voice / Lingua Libre clips are individually audited, transcribed, and matched to curriculum items with verified checksums and attribution records.

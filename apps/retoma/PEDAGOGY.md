# PEDAGOGY.md — Evidence Base, Learning Science, and Assumptions

Retoma is designed around established empirical findings in cognitive psychology and second-language acquisition (SLA). In keeping with scientific rigor, this document distinguishes between **well-replicated empirical principles**, **implementation heuristics**, and **unresolved assumptions / limitations**. No citations are invented, and no heuristic is represented as a formally validated psychometric instrument.

---

## 1. Evidence Pillars & Primary Literature

### 1.1 Retrieval Practice (Testing Effect)
- **Primary evidence:** Roediger & Karpicke (2006a, *Psychological Science*, 17(3), 249–255; 2006b, *Perspectives on Psychological Science*, 1(3), 181–210) demonstrated that active recall produces substantially stronger long-term retention than repeated restudying (e.g., 61% vs. 40% passage recall after one week in their 2006 experiment), even though learners often misjudge restudying as more effective.
- **Theoretical framing:** Bjork & Bjork (1992; 2011; 2020) distinguish **storage strength** (how deeply entrenched a representation is in long-term memory) from **retrieval strength** (how readily accessible it is right now). Effortful retrieval under "desirable difficulties" (Bjork, 1994) produces larger increments in storage strength than easy recognition.
- **Implementation in Retoma:**
  - Minimize multiple-choice recognition once an item has been seen; escalate to unaided recall (`recall`), contextual cloze/sentence construction (`production`), and audio-only recognition (`listening`).
  - Provide immediate feedback after retrieval attempts so failed retrievals become productive learning events rather than dead ends.
- **Limitation:** Pure retrieval practice is ineffective if the learner has zero prior representation of an item (retrieval fails without encoding). Retoma therefore introduces novel B2/C1 lexemes in meaningful reading/listening contexts first before scheduling unaided production.

### 1.2 Spaced Repetition & Memory Dynamics
- **Primary evidence:** Cepeda, Pashler, Vul, Wixted, & Rohrer (2006, *Psychological Bulletin*, 132(3), 354–380) synthesized 254 studies in a meta-analysis confirming that distributed (spaced) practice consistently outperforms massed practice for verbal recall, with optimal inter-study intervals scaling with the desired retention interval.
- **Algorithmic foundation:** Ye, Su, & Cao (2022, *Proceedings of the 28th ACM SIGKDD Conference*, pp. 4381–4390) introduced the DSR (Difficulty–Stability–Retrievability) memory model and stochastic shortest-path scheduling framework underlying **FSRS** (Free Spaced Repetition Scheduler), trained on large-scale empirical review logs.
- **Implementation in Retoma:**
  - Integrates `ts-fsrs` directly for card scheduling, tracking stability ($S$), difficulty ($D$), and real-time retrievability ($R$).
  - Tracks separate knowledge facets (`recognition`, `recall`, `production`, `listening`) because receptive recognition decays differently from active production.
  - **Anti-backlog triage:** If a learner returns after weeks away, overdue reviews are capped per session (e.g., 12–25 cards depending on time/energy) and prioritized by highest reactivation leverage rather than overwhelming the user with an unmanageable queue.
- **Limitation:** Default FSRS parameters reflect population averages from general flashcard decks, not a specific learner's Spanish attrition profile. Personal parameter optimization requires substantial individual review history (hundreds to thousands of reviews), which Retoma logs in raw form for future offline re-fitting.

### 1.3 Interleaved Practice
- **Primary evidence:** Rohrer & Taylor (2007) and Taylor & Rohrer (2010, *Applied Cognitive Psychology*, 24, 837–848) showed that mixing problem types improves discriminative selection on delayed tests compared to blocked practice (e.g., 63% vs. 20% in the foundational 2007 math study). Pan (2015) reviewed interleaving across domains.
- **SLA nuance & boundary conditions:** Field and lab studies in L2 grammar (e.g., Spanish past-tense and verb-morphology contrasts) indicate that interleaving is most beneficial when learners must **discriminate** between confusable categories (*preterite vs. imperfect*, *por vs. para*, *ser vs. estar*, *indicative vs. subjunctive*), whereas brand-new morphosyntactic paradigms can benefit from brief initial blocked exposure before interleaving.
- **Implementation in Retoma:**
  - Grammar Lab lets learners inspect a single contrastive concept with examples/counterexamples (brief blocked orientation), while Adaptive Daily Sessions intentionally **interleave** confusable grammar categories, vocabulary retrieval, and reading/listening tasks.

### 1.4 Comprehensible Input, Interaction, and Pushed Output
- **Primary evidence:**
  - Krashen (1982, 1985) articulated the **Input Hypothesis** (comprehension of language slightly beyond current competence supports acquisition), though decades of SLA research demonstrated that comprehensible input alone is insufficient for native-like morphosyntactic accuracy (as documented in Canadian French immersion studies).
  - Swain (1985, 1995, 2005) proposed the **Output Hypothesis**, identifying three functions of pushed output: (1) *noticing* gaps between what one wants to say and can say, (2) *hypothesis testing*, and (3) *metalinguistic reflection*.
  - Long (1985, 1996) formulated the **Interaction Hypothesis**, showing that negotiated interaction and communicative breakdowns direct learner attention to linguistic form in context.
- **Implementation in Retoma:**
  - Reading & Listening Studio provides adult-interest Spanish passages calibrated to B1/B2/C1 with interactive word lookups and sentence-level glosses to maintain comprehension (~95–98% coverage target, per Hu & Nation, 2000; Nation, 2006).
  - Every passage pairs comprehension with **pushed output** (written or spoken summaries), and Conversation mode pairs interactive turns with form-focused feedback.

### 1.5 Corrective Feedback (CF)
- **Primary evidence:**
  - Li (2010, *Language Learning*, meta-analysis of 33/34 studies) found medium, durable positive effects of corrective feedback on L2 morphosyntax, with explicit feedback often showing stronger immediate effects and implicit feedback holding well on delayed tests.
  - Lyster & Saito (2010, *Studies in Second Language Acquisition*) found medium, durable classroom gains from oral CF, with prompts (eliciting self-correction) often outperforming recasts when learners have prior declarative knowledge to draw upon.
  - Lyster, Saito, & Sato (2013, *Language Teaching*) and Kang & Han (2015, written CF meta-analysis) emphasize tailoring CF explicitness to learner proficiency and communicative goal so feedback informs without shutting down fluency.
- **Implementation in Retoma:**
  - Three explicit user-selectable conversation modes: **Immersion** (delayed post-conversation feedback to protect fluency), **Balanced** (targeted recasts + brief notes on objective errors), and **Intensive** (detailed morphosyntactic and lexical analysis).
  - Strict separation between objective errors (conjugation, agreement, preposition, lexical mismatch) and **valid alternatives / regional variations** (never penalized).

### 1.6 Contextual Vocabulary Acquisition & Depth of Processing
- **Primary evidence:**
  - Nation (2001, 2006, *Learning Vocabulary in Another Language*) distinguishes form, meaning, and use (including collocations, constraints, and grammatical functions) and notes that fluent unassisted reading typically requires ~95–98% lexical coverage (Hu & Nation, 2000).
  - Laufer & Hulstijn (2001) proposed the **Involvement Load Hypothesis (ILH)**: incidental vocabulary retention increases with task-induced *need*, *search*, and *evaluation*.
  - Laufer & Nation (1999) documented the systematic gap between receptive and productive vocabulary size.
- **Implementation in Retoma:**
  - Vocabulary entries store lemma, gender, inflected forms, collocations, register, regional notes, and full sentence contexts rather than isolated L1–L2 word pairs.
  - Vocabulary extraction from reading/conversation links directly to spaced contextual production prompts (higher involvement load than passive lookup).

### 1.7 Language Attrition, Maintenance, and Recovery ("Rust")
- **Primary evidence:**
  - Bardovi-Harlig & Stringer (2010, *Studies in Second Language Acquisition*) and Schmid & Mehotcheva (2012) reviewed L2/foreign-language attrition, noting that proficiency level at onset, frequency of use, and lexical vs. grammatical domain strongly modulate decay.
  - Schmid & Köpke (2004, 2009, 2017, 2019) emphasize that much apparent attrition reflects **reduced accessibility** rather than permanent erasure ("attrition without loss"), paralleling Bjork & Bjork's (1992) distinction between preserved storage strength and decayed retrieval strength. Productive vocabulary and low-frequency inflectional morphology typically show rust earlier than receptive reading comprehension.
- **Implementation in Retoma:**
  - **Rust Recovery Mode** activates after extended inactivity (`>= 7` days by default), running a short recalibration probe rather than resetting progress.
  - Items that were previously strong are reactivated rapidly via retrieval cues and high-leverage review plans ("savings" relearning), explicitly respecting prior B1 foundation.

### 1.8 CEFR Proficiency Descriptors & Action-Oriented Assessment
- **Primary evidence:** Council of Europe (2001; *CEFR Companion Volume*, 2020) defines proficiency through action-oriented "can-do" descriptors spanning **Reception** (reading, listening), **Production** (spoken, written), **Interaction**, and **Mediation** across A1–C2.
- **Implementation in Retoma:**
  - Skill estimates are mapped transparently to CEFR bands (A1–C1) per modality rather than collapsing everything into a single opaque score.
  - Every UI surface displaying CEFR estimates includes an explicit disclaimer that Retoma provides **informal diagnostic estimates**, not formal CEFR certification (e.g., DELE or SIELE).

### 1.9 Task-Based & Task-Supported Language Learning
- **Primary evidence:** Ellis (2003, *Task-based Language Learning and Teaching*, Oxford University Press), Skehan (1998), Samuda & Bygate (2008), and Long (2015) distinguish **Task-Based Language Teaching (TBLT)** from **Task-Supported Language Teaching (TSLT)**, demonstrating how meaning-focused real-world communicative tasks promote fluency, complexity, and accuracy when paired with focus on form.
- **Implementation in Retoma:**
  - Retoma adopts a pragmatic **hybrid (TSLT + targeted focus-on-form)**: real-world scenarios (negotiating rent, discussing macroeconomic trends, debating urban zoning, summarizing an astrophysics article) sit alongside explicit grammar contrasts and FSRS retrieval practice.

---

## 2. Explicit Distinction: Evidence vs. Implementation Heuristics

| Component | Grounding | Status / Limitation |
|---|---|---|
| FSRS memory decay & interval scheduling (`ts-fsrs`) | Ye et al. (2022); Cepeda et al. (2006) | Empirically motivated population defaults; not yet personalized via per-user MLE optimization until sufficient review logs accrue. |
| Ability estimation (Bayesian 1PL Rasch v2.0 grid posterior) | Dichotomous 1PL IRT / EAP with Gaussian prior $\mathcal{N}(0, 1.15^2)$ (`rasch-1pl-v2.0`) | Uses strictly dichotomous verified outcomes $y \in \{0,1\}$, repeated-item diminishing weights ($0.45^k$), same-day/concept cluster dampening ($0.88^c$), and inactivity decay (>14d) separating **current accessibility** from **historical baseline**. **Item difficulties ($b_i$) and CEFR logit cutoffs remain provisional and uncalibrated** until anchored against external DELE/SIELE data. |
| Exercise grading strategies | Explicit ordered multi-blank, morphological conjugation, polarity & target-sequence checks | Eliminates bag-of-words false accepts and preserves `ñ` as a distinct letter; offline open-ended writing/speaking reports communicative task completion, structural observations, and optional self-ratings (`verifiedCorrect: null`, Rasch weight `0`). |
| Energy-mode session shaping (`Low` / `Normal` / `Intensive`) | Cognitive load & adherence considerations | Product heuristic designed to sustain engagement without burnout; not an empirically standardized clinical protocol. |
| Inactivity recovery threshold (`7+` days) & triage cap | Bardovi-Harlig & Stringer (2010); Bjork (1992) | Heuristic threshold and cap (`<= 25` due cards/session) chosen to prevent overwhelm; customizable by user. |
| Offline deterministic Spanish error analyzer | Positive-match morphosyntactic & lexical rules with explicit abstention | Covers targeted B1–C1 contrasts (*ser/estar* physical event venues, *por/para*, verb regimes, irregular stems, gender/number agreement, homophones) while abstaining when semantic context is required (embedded interrogative *si*, adverbial *en*-PPs, activity *ser cansado*, noun *poni*, non-venue event+*estar* such as *en marcha*, *en silencio*, *en mi calendario*, *en Spotify*). Cannot capture all pragmatic or open-ended semantic errors offline. |

### 2.1 Phase 2 Psychometric Investigation: Fractional Rasch Outcomes & Historical vs. Current Proficiency

1. **Why Fractional Partial Credit Violates Monotonicity under 1PL Rasch:**
   In a pseudo-Bernoulli log-likelihood $\ell_i(\theta) = w_i \left[y_i \log p_i(\theta) + (1 - y_i)\log(1 - p_i(\theta))\right]$ where $p_i(\theta) = \sigma(\theta - b_i)$, the score contribution is $\frac{\partial \ell_i}{\partial \theta} = w_i (y_i - p_i(\theta))$. If an exercise receives an **incorrect** verdict (`verifiedCorrect: false`) yet passes a fractional partial-credit value $y_i \in (0, 1)$ (for example $y_i = 0.25$ on a hard C1 item with $b_i = +1.7$ where $p_i(0) = 0.154$), then $y_i - p_i(0) = +0.096 > 0$, causing an incorrect answer to **increase** $\hat{\theta}$! Under `rasch-1pl-v2.0`, Retoma preserves fractional `score` values in immutable raw `LearningEvent` logs for potential future polytomous Graded Response / Partial Credit models, but feeds strictly **dichotomous outcomes $y_i \in \{0, 1\}$** into 1PL Rasch estimation so every incorrect verdict has $y_i - p_i(\theta) = -p_i(\theta) < 0$ (strictly decreasing $\hat{\theta}$) and every correct verdict has $1 - p_i(\theta) > 0$ (strictly increasing $\hat{\theta}$).
2. **Repeated-Item Exposure & Correlated Evidence:**
   Answering the exact same item repeatedly does not yield independent psychometric information. `rasch-1pl-v2.0` applies a per-repeat weight decay ($0.45^k$ for the $k$-th repeat of `itemId`) and mild same-day/concept cluster dampening ($0.88^c$), reporting both total verified responses and `uniqueItemCount`.
3. **Current Accessible Proficiency vs. Historical Baseline:**
   Following Bjork & Bjork's (1992) storage strength vs. retrieval strength distinction and L2 attrition literature (Bardovi-Harlig & Stringer, 2010), Retoma computes both `historicalTheta` (all-time verified baseline without recency decay) and current `theta` (applying gradual accessibility decay toward the prior and widening posterior SD after $>14$ days without verified practice in that skill). Historical evidence is never erased.
4. **Communicative Task Completion vs. Verified Proficiency:**
   Offline open-ended writing and speaking responses (`limited_heuristic`), FSRS self-ratings (`self_rated_fsrs`), and shadowing/completion logs (`activity_completion`) carry **zero weight** in verified Rasch $\theta$. They are tracked transparently alongside verified responses rather than conflated with objective proficiency.

---

## 3. Unresolved Assumptions & Open Research Questions

1. **Cross-linguistic transfer (English + Hindi → Spanish):** The target learner has conversational Hindi alongside native English. While Spanish shares Latinate cognates with English (helping receptive reading in economics/science) and some phonological/aspectual intuitions with Hindi (e.g., unaspirated stops, aspectual contrasts), formal transfer effects are not explicitly modeled yet.
2. **TTS / STT fidelity & Open-Licensed Native Audio:** Browser Web Speech API voices vary across iOS Safari, macOS, and Windows. Retoma Phase 2 introduces a `LicensedAudioAsset` schema and documents legally reusable native Spanish audio corpora (`AUDIO_LICENSING.md`: Mozilla Common Voice CC0-1.0, Lingua Libre CC-BY-SA 4.0, LibriVox US Public Domain) for progressive optional native audio caching without recurring hosting cost.
3. **Self-graded vs. automatically scored production:** Free-form spoken/written tasks in offline mode report task completion, deterministic structural observations, and learner self-assessment without fabricating semantic correctness scores.
4. **Human Linguistic Review Status:** All Phase 2 curriculum assets pass automated 9-check linguistic, deduplication, and grading QA (`CURRICULUM_INVENTORY.md`), and are explicitly marked `automated_qa_only_pending_native_review` until independent native-speaker editorial review occurs.

---

## 4. Reference List

- Bardovi-Harlig, K., & Stringer, D. (2010). Variables in second language attrition: Advancing the state of the art. *Studies in Second Language Acquisition*, 32(1), 1–45.
- Bjork, R. A. (1994). Memory and metamemory considerations in the training of human beings. In J. Metcalfe & A. P. Shimamura (Eds.), *Metacognition: Knowing about knowing* (pp. 185–205). MIT Press.
- Bjork, R. A., & Bjork, E. L. (1992). A new theory of disuse and an old theory of stimulus fluctuation. In A. Healy, S. Kosslyn, & R. Shiffrin (Eds.), *From learning processes to cognitive processes: Essays in honor of William K. Estes* (Vol. 2, pp. 35–67). Erlbaum.
- Bjork, R. A., & Bjork, E. L. (2020). Desirable difficulties in theory and practice. *Journal of Applied Research in Memory and Cognition*, 9(4), 475–479.
- Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin*, 132(3), 354–380.
- Council of Europe. (2001). *Common European Framework of Reference for Languages: Learning, teaching, assessment*. Cambridge University Press.
- Council of Europe. (2020). *Common European Framework of Reference for Languages: Learning, teaching, assessment — Companion volume*. Council of Europe Publishing.
- Ellis, R. (2003). *Task-based language learning and teaching*. Oxford University Press.
- Hu, M., & Nation, I. S. P. (2000). Unknown vocabulary density and reading comprehension. *Reading in a Foreign Language*, 13(1), 403–430.
- Kang, E., & Han, Z. (2015). The efficacy of written corrective feedback in improving L2 written accuracy: A meta-analysis. *The Modern Language Journal*, 99(1), 1–18.
- Krashen, S. D. (1985). *The input hypothesis: Issues and implications*. Longman.
- Laufer, B., & Hulstijn, J. (2001). Incidental vocabulary acquisition in a second language: The construct of task-induced involvement. *Applied Linguistics*, 22(1), 1–26.
- Laufer, B., & Nation, P. (1999). A vocabulary-size test of controlled productive ability. *Language Testing*, 16(1), 33–51.
- Li, S. (2010). The effectiveness of corrective feedback in SLA: A meta-analysis. *Language Learning*, 60(2), 309–365.
- Long, M. H. (1996). The role of the linguistic environment in second language acquisition. In W. C. Ritchie & T. K. Bhatia (Eds.), *Handbook of second language acquisition* (pp. 413–468). Academic Press.
- Long, M. H. (2015). *Second language acquisition and task-based language teaching*. Wiley-Blackwell.
- Lyster, R., & Saito, K. (2010). Oral feedback in classroom SLA: A meta-analysis. *Studies in Second Language Acquisition*, 32(2), 265–302.
- Lyster, R., Saito, K., & Sato, M. (2013). Oral corrective feedback in second language classrooms. *Language Teaching*, 46(1), 1–40.
- Nation, I. S. P. (2001). *Learning vocabulary in another language*. Cambridge University Press.
- Nation, I. S. P. (2006). How large a vocabulary is needed for reading and listening? *Canadian Modern Language Review*, 63(1), 59–82.
- Pan, S. C. (2015). The interleaving effect: Mixing it up boosts learning. *Scientific American* (reviewing interleaving literature).
- Roediger, H. L., III, & Karpicke, J. D. (2006a). Test-enhanced learning: Taking memory tests improves long-term retention. *Psychological Science*, 17(3), 249–255.
- Roediger, H. L., III, & Karpicke, J. D. (2006b). The power of testing memory: Basic research and implications for educational practice. *Perspectives on Psychological Science*, 1(3), 181–210.
- Rohrer, D., & Taylor, K. (2007). The shuffling of mathematics problems improves learning. *Instructional Science*, 35(6), 481–498.
- Samuda, V., & Bygate, M. (2008). *Tasks in second language learning*. Palgrave Macmillan.
- Schmid, M. S., & Köpke, B. (2017). The relevance of first language attrition to theories of bilingual development. *Linguistic Approaches to Bilingualism*, 7(6), 637–667.
- Schmid, M. S., & Mehotcheva, T. H. (2012). Foreign language attrition. *Dutch Journal of Applied Linguistics*, 1(1), 102–124.
- Skehan, P. (1998). *A cognitive approach to language learning*. Oxford University Press.
- Swain, M. (1985). Communicative competence: Some roles of comprehensible input and comprehensible output in its development. In S. Gass & C. Madden (Eds.), *Input in second language acquisition* (pp. 235–253). Newbury House.
- Swain, M. (1995). Three functions of output in second language learning. In G. Cook & B. Seidlhofer (Eds.), *Principle and practice in applied linguistics* (pp. 125–144). Oxford University Press.
- Taylor, K., & Rohrer, D. (2010). The effects of interleaved practice. *Applied Cognitive Psychology*, 24(6), 837–848.
- Ye, J., Su, J., & Cao, Y. (2022). A stochastic shortest path algorithm for optimizing spaced repetition scheduling. *Proceedings of the 28th ACM SIGKDD Conference on Knowledge Discovery and Data Mining (KDD '22)*, 4381–4390.

# slop-guard rules: plain summary for agents

Generated from `docs/rules/*.md` (which are HTML-heavy). Read this file
first; open a rule's code file only when you need its exact word or phrase list.
Default penalties and thresholds: `src/slop_guard/rules/assets/default.jsonl`.

## Word rules

### Slop Word (`slop_word`)
Detect overused AI-associated slop words.
  - FLAG: "This is a crucial, groundbreaking paradigm for modern teams." (Uses stacked hype words instead of concrete claims.)
  - FLAG: "We can seamlessly leverage a robust framework to unlock outcomes." (Uses multiple stock verbs and adjectives common in template prose.)
  - pass: "This patch removes an O(n^2) loop in the tokenizer." (Specific technical claim with no hype vocabulary.)
  - pass: "P95 latency dropped from 180 ms to 95 ms after batching writes." (Concrete measurement, not promotional phrasing.)
  - Severity: Low to medium per hit; repeated hits are stronger evidence of generic language and accumulate penalty quickly.
  - Code: `src/slop_guard/rules/word/slop_word.py` (word and phrase lists live there)

## Sentence rules

### AI Disclosure (`ai_disclosure`)
Detect direct AI self-disclosure statements.
  - FLAG: "As an AI language model, I cannot browse the web." (Explicitly discloses model identity and capability limits.)
  - FLAG: "I am just an AI, so I do not have personal experience." (First-person model disclaimer breaks authorial voice.)
  - pass: "The report uses only the provided dataset." (States scope directly without AI identity disclosure.)
  - pass: "I do not have evidence for that claim." (Epistemic limitation without model-specific boilerplate.)
  - Severity: High; disclosure phrases are strong and explicit AI-origin signals.
  - Code: `src/slop_guard/rules/sentence/ai_disclosure.py` (word and phrase lists live there)

### Contrast Pair (`contrast_pair`)
Detect repeated contrast constructions that stage a binary opposition.
  - FLAG: "This is focus, not frenzy." (Uses the targeted "A, not B" shape.)
  - FLAG: "The platform is not only fast but also reliable." (Uses the staged "not only X but Y" frame.)
  - pass: "This approach prioritizes focus over speed." (Contrast exists, but not in the repetitive pattern form.)
  - pass: "The design reduces complexity while improving clarity." (Balanced comparison without slogan-like structure.)
  - Severity: Low per instance, medium when repeated frequently in one passage.
  - Code: `src/slop_guard/rules/sentence/contrast_pair.py` (word and phrase lists live there)

### Intrasentence Keyword Bold (`intrasentence_keyword_bold`)
Detect short, mid-sentence keyword bold spans (LLM emphasis tic).
  - FLAG: "We need to carefully consider all the options before deciding." (Mid-sentence bold span used as arbitrary keyword emphasis.)
  - FLAG: "The system must remain highly available during peak hours." (Two-word emphasis inserted into otherwise normal prose.)
  - pass: "Note: make sure to back up your data first." (Bold acts as a labeled lead-in at the start of the line.)
  - pass: "## A section heading without inline emphasis" (Markdown heading line with no inline bold.)
  - pass: "The release shipped on schedule and the team celebrated." (Plain prose without any bold formatting.)
  - Severity: Low per instance, medium when repeated frequently in one passage.
  - Code: `src/slop_guard/rules/sentence/intrasentence_keyword_bold.py` (word and phrase lists live there)

### Pithy Fragment (`pithy_fragment`)
Detect short evaluative pivot fragments.
  - FLAG: "Simple, but powerful." (Short evaluative fragment with pivot conjunction.)
  - FLAG: "Fast, yet reliable." (Compact slogan-like pivot pattern.)
  - pass: "The service is simple to run but expensive at peak load." (Full sentence with concrete tradeoff detail.)
  - pass: "It is fast and reliable in this benchmark." (Plain claim without fragment-style punch line.)
  - Severity: Low to medium; mostly stylistic alone, stronger when clustered.
  - Code: `src/slop_guard/rules/sentence/pithy_fragment.py` (word and phrase lists live there)

### Placeholder (`placeholder`)
Detect unfinished placeholder markers.
  - FLAG: "[insert source citation]" (Placeholder was left unresolved in final prose.)
  - FLAG: "Contact: [your email here]" (Template token is present instead of real content.)
  - pass: "Contact: security@example.com" (Real value is present and complete.)
  - pass: "The appendix lists all citations." (No unresolved placeholder syntax.)
  - Severity: High for publication quality; placeholders are explicit unfinished content and should generally be fixed before release.
  - Code: `src/slop_guard/rules/sentence/placeholder.py` (word and phrase lists live there)

### Setup Resolution (`setup_resolution`)
Detect setup-resolution rhetorical flips.
  - FLAG: "This is not about tooling. It is about discipline." (Classic setup then immediate reframing resolution.)
  - FLAG: "It is not random; it is deliberate." (Same flip pattern with compressed punctuation.)
  - pass: "The problem is tooling and team discipline." (States both ideas directly without staged reversal.)
  - pass: "This approach emphasizes discipline over tooling." (Comparative statement without setup-resolution cadence.)
  - Severity: Medium; repeated occurrences strongly suggest formulaic generation.
  - Code: `src/slop_guard/rules/sentence/setup_resolution.py` (word and phrase lists live there)

### Slop Phrase (`slop_phrase`)
Detect stock slop phrases and transition templates.
  - FLAG: "It's worth noting that reliability matters." (Uses a canned setup phrase instead of stating the claim directly.)
  - FLAG: "If you want, I can adapt this into a checklist." (Uses assistant-menu phrasing that breaks authored prose voice.)
  - pass: "Reliability matters because retries hide partial failures." (Direct assertion with rationale and no framing template.)
  - pass: "The next section covers deployment constraints." (Legitimate transition written in plain style.)
  - Severity: Medium; each hit is a strong indicator of templated writing style.
  - Code: `src/slop_guard/rules/sentence/slop_phrase.py` (word and phrase lists live there)

### Tone Marker (`tone`)
Detect AI-style tone markers and opener tells.
  - FLAG: "Would you like me to provide a shorter version?" (Meta-conversation phrasing is an AI tell in authored prose.)
  - FLAG: "Certainly, this approach works in most environments." (Formulaic opener pattern used by assistant responses.)
  - pass: "This approach works in most environments." (Same claim without assistant-style framing.)
  - pass: "The failure occurred after the second retry." (Neutral narration without scripted dramatic setup.)
  - Severity: Medium to high; often a strong signal of assistant-authored tone.
  - Code: `src/slop_guard/rules/sentence/tone_marker.py` (word and phrase lists live there)

### Weasel Phrase (`weasel`)
Detect unattributed weasel phrases.
  - FLAG: "Many believe this framework is the future." (Uses anonymous consensus instead of evidence.)
  - FLAG: "Studies show the feature improves trust." (Claims research support without any citation context.)
  - pass: "A 2024 ACM paper reports a 12 percent error reduction." (Provides concrete source context.)
  - pass: "We expect lower error rates based on last quarter's logs." (Owns the claim and basis directly.)
  - Severity: Medium; each hit indicates weak attribution and rhetorical padding.
  - Code: `src/slop_guard/rules/sentence/weasel_phrase.py` (word and phrase lists live there)

## Paragraph rules

### Blockquote Density (`structural`)
Detect excessive thesis-style blockquote usage.
  - FLAG: Multiple consecutive lines starting with ">" for key arguments. (Heavy quote styling replaces integrated prose argumentation.)
  - FLAG: Repeated pull-quote sections throughout a short document. (Presentation style becomes formulaic.)
  - pass: One short quotation used to cite a source. (Quote usage is limited and justified.)
  - pass: Code blocks and normal paragraphs without blockquote overuse. (Structural emphasis remains balanced.)
  - Severity: Medium; usually indicates a style issue rather than factual error.
  - Code: `src/slop_guard/rules/paragraph/blockquote_density.py` (word and phrase lists live there)

### Bold Term Bullet Run (`structural`)
Detect runs of bullets that start with bold terms.
  - FLAG: "- Reliability ...\n- Scalability ...\n- Security ..." (Consecutive bold-term bullets create rigid templated structure.)
  - FLAG: Numbered items where each starts with a bold label. (Repetitive lead-term pattern dominates the section.)
  - pass: A short list with plain bullet text and no bold lead labels. (List exists without the specific template shape.)
  - pass: Paragraph text with occasional inline bold for emphasis. (Bold usage is not tied to repetitive bullet starts.)
  - Severity: Medium to high when long runs appear in the same section.
  - Code: `src/slop_guard/rules/paragraph/bold_term_bullet_run.py` (word and phrase lists live there)

### Bullet Density (`structural`)
Detect bullet-heavy document formatting.
  - FLAG: A section where most lines begin with "-", "*", or numbered bullets. (High bullet ratio indicates list dominance.)
  - FLAG: A long checklist with minimal paragraph text. (Formatting overwhelms narrative flow.)
  - pass: One short bullet list embedded in otherwise normal prose. (Bullets are used sparingly for clarity.)
  - pass: Paragraph-only explanatory text. (No list dominance.)
  - Severity: Medium to high depending on how much of the passage is list-form.
  - Code: `src/slop_guard/rules/paragraph/bullet_density.py` (word and phrase lists live there)

### Horizontal Rule Overuse (`structural`)
Detect overuse of horizontal rule separators.
  - FLAG: Repeated "---" lines between many short sections. (Divider count exceeds reasonable editorial use.)
  - FLAG: Alternating headers and horizontal rules throughout a brief note. (Layout feels scaffolded rather than authored.)
  - pass: One divider between two major sections. (Limited structural use is acceptable.)
  - pass: Sectioning done with headings and paragraph transitions only. (No excessive visual separators.)
  - Severity: Low to medium; mostly a formatting signal unless heavily repeated.
  - Code: `src/slop_guard/rules/paragraph/horizontal_rule_overuse.py` (word and phrase lists live there)

### Structural Pattern (`structural`)
Detect listicle-like structural patterns in paragraphs.
  - FLAG: "Problem: ... Solution: ... Result: ..." (Repeated bold-header blocks produce rigid listicle framing.)
  - FLAG: "Reliable, scalable, and maintainable." (Triadic pattern used repeatedly creates synthetic cadence.)
  - pass: "The section opens with one heading followed by normal paragraphs." (Uses structure, but not repetitive patterning.)
  - pass: "The system is reliable and maintainable at this workload." (Natural phrasing without triadic slogan cadence.)
  - Severity: Medium to high when multiple structural signals co-occur.
  - Code: `src/slop_guard/rules/paragraph/structural_pattern.py` (word and phrase lists live there)

## Passage rules

### Closing Aphorism (`closing_aphorism`)
Detect moralizing or generalizing closing sentences.
  - FLAG: "Ultimately, it is our choices that define the system we build." (Abstract generalization that wraps up abstractly with "ultimately".)
  - FLAG: "That's the real challenge in any distributed system." ("That's the X" closing flourish.)
  - pass: "The build finished in 4.2 seconds." (Specific and concrete - no moral framing.)
  - pass: "We shipped it on Friday." (Concrete action, not an abstraction.)
  - Severity: Low; fires at most once per passage on the closing sentence only.
  - Code: `src/slop_guard/rules/passage/closing_aphorism.py` (word and phrase lists live there)

### Colon Density (`colon_density`)
Detect elaboration-colon overuse in prose passages.
  - FLAG: "Key point: we should retry: then back off: then log." (Multiple prose colons create a formulaic explanatory cadence.)
  - FLAG: Repeated mid-sentence "X: y..." patterns throughout one passage. (Elaboration punctuation becomes excessive.)
  - pass: "https://example.com:443" and JSON snippets in code fences. (Technical colons are excluded from scoring logic.)
  - pass: Occasional colon in a heading-like sentence. (Limited use remains within normal prose style.)
  - Severity: Low to medium; punctuation style signal that compounds with others.
  - Code: `src/slop_guard/rules/passage/colon_density.py` (word and phrase lists live there)

### Copula Chain (`copula_chain`)
Detect high copula-sentence density - an encyclopedic AI chain pattern.
  - FLAG: "Python is a language. Lists are mutable. Dicts are mappings. Sets are (unordered. Tuples are immutable. Generators are lazy." Over half the sentences open with a copula verb.)
  - pass: "Python handles this with generators. You can use a list comprehension. (This avoids materialising the whole sequence." Copula density stays well below the threshold.)
  - Severity: Medium; a single passage-level flag with concentrated penalty.
  - Code: `src/slop_guard/rules/passage/copula_chain.py` (word and phrase lists live there)

### Em Dash Density (`em_dash`)
Detect overuse of em dashes across a passage.
  - FLAG: "The plan works -- quickly -- and scales -- in production." (Multiple dash interruptions in a short span.)
  - FLAG: Frequent " -- " or unicode em dash usage above configured density. (Dash rate exceeds expected prose baseline.)
  - pass: Occasional em dash used once for emphasis in a long section. (Stylistic punctuation remains moderate.)
  - pass: Punctuation primarily uses commas and periods with clear sentence flow. (No overreliance on dash cadence.)
  - Severity: Low to medium; stylistic alone, but meaningful when persistent.
  - Code: `src/slop_guard/rules/passage/em_dash_density.py` (word and phrase lists live there)

### Extreme Sentence (`extreme_sentence`)
Detect extremely long run-on sentences.
  - FLAG: A single sentence of 90 words chaining subordinate clause after subordinate (clause with commas and conjunctions. The sheer length signals generated rather than drafted prose.)
  - pass: "The update shipped on Tuesday." - short, direct sentence. ()
  - pass: A passage where every sentence stays under 40 words. ()
  - Severity: Medium; each hit adds structural evidence of generated text.
  - Code: `src/slop_guard/rules/passage/extreme_sentence.py` (word and phrase lists live there)

### Paragraph Balance (`paragraph_balance`)
Detect suspiciously uniform paragraph lengths.
  - FLAG: A multi-paragraph essay where every paragraph is 40-50 words. (Both rules would flag the near-identical lengths.)
  - pass: A passage with one two-sentence paragraph and one eight-sentence sprawl. (The high length variance passes both rules cleanly.)
  - Severity: Low to medium; stronger when combined with other rhythm signals.
  - Code: `src/slop_guard/rules/passage/paragraph_rhythm.py` (word and phrase lists live there)

### Paragraph CV (`paragraph_cv`)
Detect suspiciously uniform paragraph lengths.
  - FLAG: A multi-paragraph essay where every paragraph is 40-50 words. (Both rules would flag the near-identical lengths.)
  - pass: A passage with one two-sentence paragraph and one eight-sentence sprawl. (The high length variance passes both rules cleanly.)
  - Severity: Low to medium; stronger when combined with other rhythm signals.
  - Code: `src/slop_guard/rules/passage/paragraph_rhythm.py` (word and phrase lists live there)

### Phrase Reuse (`phrase_reuse`)
Detect repeated long n-gram phrase reuse.
  - FLAG: Repeating "at the end of the day" many times in one document. (Same phrase recurs instead of varied expression.)
  - FLAG: Reusing a 4-8 word clause across multiple paragraphs. (Long repeated n-grams suggest copy-pattern generation.)
  - pass: Repeating short stopword-heavy fragments like "in the end". (Common function phrases are filtered or suppressed.)
  - pass: Using related ideas with different wording across sections. (Semantic repetition without lexical cloning is acceptable.)
  - Severity: Medium to high; repeated long phrases are strong formulaicity signals.
  - Code: `src/slop_guard/rules/passage/phrase_reuse.py` (word and phrase lists live there)

### Rhythm (`rhythm`)
Detect monotonous sentence-length rhythm.
  - FLAG: A long paragraph where nearly every sentence has similar token length. (Low variation creates flat, synthetic rhythm.)
  - FLAG: Five to ten sentences all around the same size and pacing. (Statistical variance falls below the configured threshold.)
  - pass: Mixed sentence lengths with short emphatic lines and longer explanation. (Natural rhythm diversity is present.)
  - pass: A concise note with too few sentences for robust rhythm inference. (Rule does not apply when sample size is small.)
  - Severity: Medium; a useful style signal that is stronger with other findings.
  - Code: `src/slop_guard/rules/passage/rhythm.py` (word and phrase lists live there)

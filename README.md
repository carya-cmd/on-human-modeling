# On Human Modeling Interactive Research Lab

**[Try the lab](https://carya-cmd.github.io/on-human-modeling/) · [Explore six experiments](https://carya-cmd.github.io/on-human-modeling/#experiments) · [Search 503 research records](https://carya-cmd.github.io/on-human-modeling/research.html) · [Cite this release](CITATION.cff)**

[Alexandra Cary](https://www.alexandracary.com/) · [ORCID](https://orcid.org/0009-0008-2399-5510) · [Research on Zenodo](https://zenodo.org/search?q=metadata.creators.person_or_org.name%3A%22Cary%2C%20Alexandra%22)

A reviewer sees the mistake at 9:57. The money leaves at 10:00. It takes three minutes for a hold to reach the bank. How much power does the reviewer still have?

[![The last minute, an interactive timeline by Alexandra Cary](docs/previews/index.png)](https://carya-cmd.github.io/on-human-modeling/)

Move the time of discovery by one minute. Make your call again. The reviewer has the same authority, the same information and a different ability to act.

## Six experiments

Each case lets you change one condition, test a prediction and trace the question to published research. **Copy case link** preserves the settings so another reader can try the same problem without seeing your answer.

| Interactive case | Question | Related work |
| --- | --- | --- |
| [The last minute](https://carya-cmd.github.io/on-human-modeling/) | Can a reviewer still stop the payment? | [The Effective Power to Intervene](https://doi.org/10.5281/zenodo.24704087) |
| [The appointment](https://carya-cmd.github.io/on-human-modeling/authority.html) | What should change an AI agent’s booking? | [Judgment Guard](https://doi.org/10.5281/zenodo.25828062) |
| [The price of a minute](https://carya-cmd.github.io/on-human-modeling/evidence.html) | Does less work time mean a lower bill? | [The Subject of a True Observation](https://doi.org/10.5281/zenodo.25676662) |
| [The balanced ledger](https://carya-cmd.github.io/on-human-modeling/association.html) | Can every total be right and every payment wrong? | [The Integrity of Association](https://doi.org/10.5281/zenodo.25676593) |
| [The last seat](https://carya-cmd.github.io/on-human-modeling/capacity.html) | Which reservation rule prevents two promises for one seat? | [Concurrent Commitment Incompatibility](https://doi.org/10.5281/zenodo.24156545) |
| [Three headlines](https://carya-cmd.github.io/on-human-modeling/independence.html) | How many distinct witnesses are behind three reports? | [The Distribution of Public Attention](https://doi.org/10.5281/zenodo.25829387) |

These are fictional teaching examples. Their answers follow from the stated conditions. They provide no estimates of real-world behavior or model performance. The [calculation rules](docs/rules.js) run in the browser without an account, model API, build step or third-party analytics.

## Find the research

The [catalogue](https://carya-cmd.github.io/on-human-modeling/research.html) indexes Alexandra Cary’s December 31, 2026 snapshot of 503 Zenodo records. It includes 498 working papers, two books, one proposal, one preprint and one dataset. Search by title or DOI, filter by type, or [download the citation table](docs/research.csv). The DOI links lead to the individual works.

For additional software, [Judgment Guard](https://github.com/carya-cmd/judgment-guard) evaluates how AI agents respond to changes in human instructions. [Witmark Verifier](https://github.com/carya-cmd/witmark-verifier) checks the structure and history of evidence records.

## Run offline

Download and extract the [release ZIP](https://github.com/carya-cmd/on-human-modeling/archive/refs/tags/v1.0.0.zip). Open `docs/index.html` in a modern browser. All six cases and the catalogue work offline. External papers require a connection. To share a link with someone else, use the hosted version.

To test all 43 configurations locally, run this command from the project root with Node.js 18 or later.

```sh
node tests/check.cjs
```

## Citation

Cary, Alexandra (2026). *On Human Modeling Interactive Research Lab*, version 1.0.0. [GitHub](https://github.com/carya-cmd/on-human-modeling/releases/tag/v1.0.0). Cite individual papers using their own DOIs.

© 2026 Alexandra Cary. See [NOTICE](NOTICE) for attribution and font terms.

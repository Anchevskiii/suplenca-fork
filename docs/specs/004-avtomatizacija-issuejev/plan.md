# Načrt izvedbe

- `AGENTS.md` določa izvedbo glede na klasifikacijo issueja. Pullfrog sprejema omembe in odpira PR-je.
- `pullfrog.yml` je vstopna točka izvajalca. `zanka-agenta.yml` iz privzete veje bere GitHubove podatke, izvede ločeno oceno diff-a in uveljavi pravila. Oba agenta imata ločeno vlogo in ločen zagon.
- `zanka-agenta.cjs` veže stanje pregleda na SHA, beleži poskuse in pred združitvijo znova preveri dejansko stanje. Nastavi status `agent-policy`.
- `ci-cd.yml` izvede preverjanja tudi na `merge_group`. Na trenutnem osebnem repozitoriju se samodejne združitve izvajajo posamično z obveznim svežim CI.

## Vklop

1. Združi nastavitveni PR v `main`. Namesti [Pullfrog](https://pullfrog.com/start) samo za ta repozitorij in v konzoli poveži svojo naročnino Codex. Izberi **Verify manual installation**.
2. V Pullfrogovi konzoli vklopi **Mentions** samo za vzdrževalce z dovoljenjem za pisanje. Izklopi **Review PRs**, **Address reviews**, **Fix CI failures**, samodejno obdelavo novih issuejev ter Pullfrogovo lastno odobravanje in združevanje. Ločen pregled in popravke od tu vodi GitHub Actions. Uporabi omejen shell in omejeno potiskanje kode. Po želji nastavi repozitorijsko spremenljivko `PULLFROG_REVIEW_MODEL` na drug razpoložljiv model.
3. V prijavljenem `gh` zaženi `node .github/scripts/vklopi-zanko.cjs --pullfrog --samodejno`. Skripta ohrani pravilo `main-pipeline` in doda obvezni status `agent-policy`. Z izpuščenim `--samodejno` lahko najprej preveriš pregled brez samodejne združitve. Spremenljivka `PULLFROG_SAMODEJNA_ZDRUZITEV=false` kadarkoli ustavi samodejne združitve.
4. V issuejih #9, #10 in #11 dodaj komentar `@pullfrog implementiraj ta issue`. Za zaporedno demonstracijo najprej dokončaj #9, nato #10 in #11. Na PR-jih preveri izid CI, komentar pregleda za isti SHA in status `agent-policy`. Pri #11 naj vzdrževalec v **Files changed → Review changes** odobri zadnji commit. Za ponovni preračun lahko uporabi komentar `/agent-gate`.

Na GitHubovem osebnem računu ima `main` obvezno svežo vejo in samodejne združitve tečejo zaporedno prek Actions. Druga veja se po spremembi `main` po potrebi posodobi in znova preveri. Če se repozitorij prenese v organizacijo, lahko administrator za `main` vklopi **Require merge queue** z največ enim PR-jem na skupino. Cevovod sprejme `merge_group`, zanka pa uporabi GitHubovo vrsto, ko zazna ustrezno pravilo. [Razpoložljivost Merge Queue](https://docs.github.com/en/enterprise-cloud@latest/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue).

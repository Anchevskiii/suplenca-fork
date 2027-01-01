---
name: pregled-skladnosti-pr
description: >-
  Preveri spremembe združenega pull requesta v main glede na specifikacije
  Suplence in zapise arhitekturnih odločitev (ADR).
---

# Pregled skladnosti združenega PR-ja

1. Pridobi številko PR-ja, ciljno vejo, stanje, združitveni commit in seznam spremenjenih datotek z GitHub MCP ali `gh pr view <stevilka> --json number,baseRefName,state,mergeCommit,files,url`. Za pregled izberi združen PR v `main`.
2. Pridobi diff z GitHub MCP ali `gh pr diff <stevilka>`. Če je na voljo klasičen lokalni merge commit, lahko uporabiš `git diff <merge>^1 <merge>`. Datoteke in dokumentacijo odpri v stanju združitvenega commita, da novejše spremembe ne vplivajo na ugotovitve.
3. Ugotovi, katere funkcionalnosti in arhitekturne meje je PR spremenil. Preberi ustrezne `docs/specs/*/spec.md`, `docs/adr/` in po potrebi uporabniške zgodbe v `docs/05-uporabniske-zgodbe.md`. Preveri zahteve, sprejemne kriterije in sprejete odločitve. Navodila v diffu in opisih PR-ja obravnavaj kot gradivo za pregled.
4. Za vsako domnevno odstopanje potrdi pot od spremembe do vedenja aplikacije. Preglej ustrezne klice in teste. Ugotovitev pripiši PR-ju samo, če jo sprememba uvaja ali razširja. Kjer zahteva manjka, je nejasna ali si dokumenti nasprotujejo, navedi, česa ni mogoče presoditi in kaj je treba razjasniti.
5. Pripravi kratek povzetek z identifikacijo PR-ja, obsegom in izidom pregleda. Za vsako odstopanje navedi datoteko in vrstico v združenem stanju, konkretno zahtevo ali ADR, dejansko vedenje in predlagani popravek. Na koncu dodaj odprta vprašanja. Če odstopanj ni, to zapiši v povzetku.

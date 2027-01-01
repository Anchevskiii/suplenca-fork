# 005 – Filtriranje Mojih suplenc

## Uporabniška zgodba

Kot učitelj želim v Mojih suplencah omejiti seznam svojih suplenc po datumu in predmetu, da hitreje najdem ustrezne zapise. Funkcionalnost dopolnjuje US-06 in je opisana v #11.

## Zahteve in sprejemni kriteriji

- Ob odprtju strani so prikazane vse suplence, ki jih aplikacija že pridobi za prijavljenega učitelja.
- Učitelj lahko izbere začetni datum, končni datum in predmet. Prazna datumska meja ne omejuje rezultatov. Obe izbrani meji sta vključujoči in lahko označujeta isti dan.
- Izbirnik predmetov ponudi vse predmete iz naloženih zapisov. Če je izbranih več pogojev, zapis ustreza vsem pogojem hkrati.
- Gumb »Ponastavi filtre« počisti obe datumski polji in vrne izbiro »Vsi predmeti« ter celoten seznam.
- Če je začetni datum poznejši od končnega, stran prikaže opozorilo o intervalu. Če je interval veljaven in dejavni filtri ne vrnejo zapisov, stran prikaže sporočilo o praznem rezultatu. Pri praznem seznamu brez dejavnih filtrov velja sporočilo iz US-06.
- Prikaz ohrani vrstni red prejetih zapisov in navodila pri vsaki prikazani suplenci, ki jih ima.

## Obseg

Filtri delujejo v brskalniku nad odgovorom obstoječe končne točke `GET /moje-suplence`. Obseg dostopa ostaja omejen na zapise prijavljenega učitelja. Sprememba zadeva stran Moje suplence in njene teste.

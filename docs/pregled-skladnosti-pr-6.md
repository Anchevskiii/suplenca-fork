# Preizkus skilla na združenem PR-ju #6

Pregled [PR-ja #6](https://github.com/Anchevskiii/suplenca-fork/pull/6) je zajel diff od prvega starša združitvenega commita `1d8596a` do združitve. PR je dodal strežnik MCP, podporo za prijavo s ključem API in upravljanje prostih dni. Ugotovljeno je eno odstopanje pri dostopu do seznama prostih dni.

| Mesto v združenem stanju | Zahteva | Ugotovitev in predlagani popravek |
| --- | --- | --- |
| [`backend/main.py:29`](https://github.com/Anchevskiii/suplenca-fork/blob/1d8596a/backend/main.py#L29) in [`backend/main.py:678`](https://github.com/Anchevskiii/suplenca-fork/blob/1d8596a/backend/main.py#L678) | [Specifikacija 001](specs/001-pregled-prostih-dni/spec.md) dovoljuje `GET /prosti-dnevi` samo z veljavnim JWT. | Nova skupna odvisnost `varnost` veljaven ključ API sprejme kot administratorsko poverilnico. Tudi `GET /prosti-dnevi` zato sprejme zahtevo brez JWT. Za to bralno končno točko uporabi odvisnost, ki zahteva JWT, in dodaj regresijski test za zavrnitev zahteve, ki pošlje samo ključ API. |

Dodajanje in brisanje prostih dni ter klici Reacta prek REST API so pri pregledu sledili specifikaciji 003 in ADR 0001. Dokumentacija ne določa, ali mora imeti MCP lasten obseg dovoljenj za posamezne operacije ali vlogo skrbnika. Tega dela skladnosti zato ni mogoče presoditi brez odločitve o dostopu MCP.

"""Testni API z začasno bazo za brskalniške teste."""

import os
from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory

import uvicorn


def zazeni():
    with TemporaryDirectory(prefix="suplenca-e2e-") as mapa:
        baza = (Path(mapa) / "e2e.db").as_posix()
        os.environ["NASLOV_BAZE"] = f"sqlite:///{baza}"

        from main import aplikacija
        from baza import Seja, povezava
        from modeli import Nadomescanje, Oddelek, Odsotnost, Predmet, Uporabnik, UraUrnika

        with Seja.begin() as seja:
            oddelek = Oddelek(id=1, oznaka="E2E-1")
            predmet = Predmet(kratica="PRO", naziv="Programiranje")
            odsotni = seja.query(Uporabnik).filter_by(email="novak@sola.si").one()
            suplent = Uporabnik(
                ime="Maja", priimek="Kovac", email="kovac@sola.si", vloga="ucitelj",
                aktiven=True, geslo_hash=odsotni.geslo_hash,
            )
            seja.add_all([oddelek, predmet, suplent])
            seja.flush()

            ura = UraUrnika(
                oddelek_id=oddelek.id, predmet_id=predmet.id, ucitelj_id=odsotni.id,
                dan_v_tednu=1, solska_ura=2, ucilnica="R12",
            )
            datum_odpadle_ure = date(2001, 9, 4)
            odsotnost = Odsotnost(
                ucitelj_id=odsotni.id, datum_od=datum_odpadle_ure, datum_do=datum_odpadle_ure, razlog="Drugo",
            )
            odpadla_ura = UraUrnika(
                oddelek_id=oddelek.id, predmet_id=predmet.id, ucitelj_id=odsotni.id,
                dan_v_tednu=2, solska_ura=4, ucilnica="R12",
            )
            seja.add_all([ura, odsotnost, odpadla_ura])
            seja.flush()
            seja.add(Nadomescanje(
                odsotnost_id=odsotnost.id, ura_urnika_id=odpadla_ura.id, datum=datum_odpadle_ure, status="odpadla",
            ))

        try:
            uvicorn.run(aplikacija, host="127.0.0.1", port=8011)
        finally:
            povezava.dispose()


if __name__ == "__main__":
    zazeni()

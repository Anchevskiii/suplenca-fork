// MojeSuplence.jsx – suplence prijavljenega učitelja (WF-05, US-06)

import { useState, useEffect } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

function MojeSuplence() {
  const [suplence, nastaviSuplence] = useState([]);
  const [datumOd, nastaviDatumOd] = useState("");
  const [datumDo, nastaviDatumDo] = useState("");
  const [predmet, nastaviPredmet] = useState("");

  // ob odprtju strani naloži suplence; backend ve iz žetona, kateri učitelj je prijavljen
  useEffect(() => {
    fetch(API + "/moje-suplence", {
      headers: { Authorization: "Bearer " + localStorage.getItem("zeton") },
    })
      .then((o) => o.json())
      .then(nastaviSuplence);
  }, []);

  const predmeti = [...new Set(suplence.map((s) => s.predmet))];
  const dejavniFiltri = Boolean(datumOd || datumDo || predmet);
  const neveljavenInterval = Boolean(datumOd && datumDo && datumOd > datumDo);
  const prikazaneSuplence = neveljavenInterval ? [] : suplence.filter((s) => (
    (!datumOd || s.datum >= datumOd) &&
    (!datumDo || s.datum <= datumDo) &&
    (!predmet || s.predmet === predmet)
  ));

  function ponastaviFiltre() {
    nastaviDatumOd("");
    nastaviDatumDo("");
    nastaviPredmet("");
  }

  return (
    <div>
      <h2>Moje suplence</h2>

      <fieldset style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
        <legend>Filtri</legend>
        <label>
          Datum od{" "}
          <input type="date" value={datumOd} onChange={(e) => nastaviDatumOd(e.target.value)} />
        </label>
        <label>
          Datum do{" "}
          <input
            type="date"
            value={datumDo}
            onChange={(e) => nastaviDatumDo(e.target.value)}
            aria-invalid={neveljavenInterval}
            aria-describedby={neveljavenInterval ? "napaka-intervala" : undefined}
          />
        </label>
        <label>
          Predmet{" "}
          <select value={predmet} onChange={(e) => nastaviPredmet(e.target.value)}>
            <option value="">Vsi predmeti</option>
            {predmeti.map((naziv) => <option key={naziv} value={naziv}>{naziv}</option>)}
          </select>
        </label>
        <button type="button" onClick={ponastaviFiltre}>Ponastavi filtre</button>
      </fieldset>

      <div role="status">
        {neveljavenInterval && <p id="napaka-intervala">Začetni datum mora biti pred končnim datumom ali enak končnemu.</p>}
        {!neveljavenInterval && prikazaneSuplence.length === 0 && (
          <p>{dejavniFiltri ? "Ni suplenc, ki ustrezajo izbranim filtrom." : "Ta teden nimate suplenc"}</p>
        )}
      </div>

      {/* ena suplenca = en okvir, kot na WF-05 */}
      {prikazaneSuplence.map((s) => (
        <div key={s.datum + "-" + s.solska_ura} style={{ border: "1px solid gray", margin: "5px", padding: "5px" }}>
          <b>{s.datum} · {s.solska_ura}. ura · {s.oddelek} · {s.predmet}</b>
          <br />
          Učilnica {s.ucilnica} · {s.vrsta} · {s.placana ? "plačana" : "šteje v fond"}
          {/* navodila samo, če obstajajo (US-06) */}
          {s.navodila && <p>Navodila: {s.navodila}</p>}
        </div>
      ))}
    </div>
  );
}

export default MojeSuplence;

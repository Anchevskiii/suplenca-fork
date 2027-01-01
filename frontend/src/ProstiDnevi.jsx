// ProstiDnevi.jsx – pregled in upravljanje dni brez pouka (prazniki, počitnice)

import { useState, useEffect } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

function ProstiDnevi() {
  const [dnevi, nastaviDneve] = useState([]);
  const [datum, nastaviDatum] = useState("");
  const [opis, nastaviOpis] = useState("");
  const [napaka, nastaviNapako] = useState("");

  function glava() {
    return {
      "Content-Type": "application/json",
      Authorization: "Bearer " + localStorage.getItem("zeton"),
    };
  }

  function nalozi() {
    fetch(API + "/prosti-dnevi", { headers: glava() })
      .then((o) => o.json())
      .then(nastaviDneve);
  }

  useEffect(() => {
    fetch(API + "/prosti-dnevi", {
      headers: { Authorization: "Bearer " + localStorage.getItem("zeton") },
    })
      .then((o) => o.json())
      .then(nastaviDneve);
  }, []);

  async function dodaj(dogodek) {
    dogodek.preventDefault();
    nastaviNapako("");
    const odgovor = await fetch(API + "/prosti-dnevi", {
      method: "POST",
      headers: glava(),
      body: JSON.stringify({ datum, opis }),
    });
    if (!odgovor.ok) {
      const podatki = await odgovor.json();
      nastaviNapako(podatki.detail || "Napaka pri dodajanju");
      return;
    }
    nastaviDatum("");
    nastaviOpis("");
    nalozi();
  }

  async function izbrisi(id) {
    nastaviNapako("");
    const odgovor = await fetch(API + "/prosti-dnevi/" + id, {
      method: "DELETE",
      headers: glava(),
    });
    if (!odgovor.ok) {
      const podatki = await odgovor.json();
      nastaviNapako(podatki.detail || "Napaka pri brisanju");
      return;
    }
    nalozi();
  }

  return (
    <div>
      <h2>Prosti dnevi</h2>

      <form onSubmit={dodaj}>
        <label htmlFor="prosti-dnevi-datum">Datum</label>
        <input
          id="prosti-dnevi-datum"
          type="date"
          value={datum}
          onChange={(e) => nastaviDatum(e.target.value)}
          required
        />
        <label htmlFor="prosti-dnevi-opis">Opis</label>
        <input
          id="prosti-dnevi-opis"
          type="text"
          placeholder="Opis (npr. Božič)"
          value={opis}
          onChange={(e) => nastaviOpis(e.target.value)}
          required
        />
        <button type="submit">Dodaj</button>
      </form>

      {napaka && <p>{napaka}</p>}

      {dnevi.length === 0 && <p>Ni vnesenih prostih dni</p>}

      {dnevi.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Datum</th>
              <th>Opis</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {dnevi.map((d) => (
              <tr key={d.id}>
                <td>{d.datum}</td>
                <td>{d.opis}</td>
                <td>
                  <button type="button" onClick={() => izbrisi(d.id)}>Izbriši</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default ProstiDnevi;

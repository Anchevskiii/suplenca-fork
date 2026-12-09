// ProstiDnevi.jsx – pregled dni brez pouka (prazniki, počitnice)

import { useState, useEffect } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

function ProstiDnevi() {
  const [dnevi, nastaviDneve] = useState([]);

  useEffect(() => {
    fetch(API + "/prosti-dnevi", {
      headers: { Authorization: "Bearer " + localStorage.getItem("zeton") },
    })
      .then((o) => o.json())
      .then(nastaviDneve);
  }, []);

  return (
    <div>
      <h2>Prosti dnevi</h2>

      {dnevi.length === 0 && <p>Ni vnesenih prostih dni</p>}

      {dnevi.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Datum</th>
              <th>Opis</th>
            </tr>
          </thead>
          <tbody>
            {dnevi.map((d) => (
              <tr key={d.id}>
                <td>{d.datum}</td>
                <td>{d.opis}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default ProstiDnevi;

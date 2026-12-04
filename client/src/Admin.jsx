import { useEffect, useState } from "react";

const fmt = (n) => Number(n || 0).toLocaleString("en-KE");

export default function Admin() {
  const [key, setKey] = useState(() => sessionStorage.getItem("adminKey") || "");
  const [rows, setRows] = useState(null);
  const [onlyTech, setOnlyTech] = useState(false);
  const [error, setError] = useState("");

  const load = async (k = key) => {
    setError("");
    const res = await fetch(`/api/admin/quotations${onlyTech ? "?technician=1" : ""}`, { headers: { "x-admin-key": k } });
    if (!res.ok) { setRows(null); setError("Wrong key or server error."); return; }
    sessionStorage.setItem("adminKey", k);
    setRows(await res.json());
  };

  useEffect(() => { if (key) load(); /* eslint-disable-next-line */ }, [onlyTech]);

  const openPdf = async (ref) => {
    const res = await fetch(`/api/admin/quotations/${ref}/pdf`, { headers: { "x-admin-key": key } });
    if (!res.ok) return;
    window.open(URL.createObjectURL(await res.blob()), "_blank");
  };

  return (
    <div className="admin-wrap">
      <div className="logo" style={{ marginBottom: 16 }}><i /> CCTV Poa admin</div>
      <form onSubmit={(e) => { e.preventDefault(); load(); }} style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        <input className="in" style={{ maxWidth: 320 }} type="password" placeholder="Admin key" value={key} onChange={(e) => setKey(e.target.value)} />
        <button className="btn dark" style={{ width: "auto" }}>Open</button>
        <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <input type="checkbox" checked={onlyTech} onChange={(e) => setOnlyTech(e.target.checked)} /> Technician requests only
        </label>
      </form>
      {error && <p className="err">{error}</p>}
      {rows && (
        <div className="tbl-scroll">
          <table>
            <thead><tr><th>Date</th><th>Ref</th><th>Customer</th><th>Phone</th><th>Cameras</th><th>Total (KES)</th><th>PDF downloads</th><th>Technician</th><th /></tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={9}>No quotations yet.</td></tr>}
              {rows.map((r) => (
                <tr key={r.ref}>
                  <td>{new Date(r.createdAt).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" })}</td>
                  <td>{r.ref}</td>
                  <td>{r.customerName}</td>
                  <td><a className="link" href={`tel:${r.phone}`}>{r.phone}</a></td>
                  <td>{r.totalCameras}</td>
                  <td>{fmt(r.subtotal)}</td>
                  <td>{r.downloadCount || 0}</td>
                  <td>{r.technicianRequest ? <><span className="tag">{r.technicianRequest.status}</span> {r.technicianRequest.location}</> : "-"}</td>
                  <td><button className="link" onClick={() => openPdf(r.ref)}>PDF</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

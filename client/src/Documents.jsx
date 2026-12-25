import { useState, useEffect } from "react";
import { API } from "./api";

function Documents({ token, onLogout }) {
  const [docs, setDocs] = useState([]);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");

  const authHeader = { Authorization: `Bearer ${token}` };

  const loadDocs = async () => {
    try {
      const res = await fetch(`${API}/api/documents`, { headers: authHeader });
      if (res.status === 401) {
        onLogout();            // token expired or invalid
        return;
      }
      setDocs(await res.json());
    } catch (error) {
      setMessage("Could not reach the server");
    }
  };

  useEffect(() => {
    loadDocs();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    setMessage("");
    if (!file) {
      setMessage("Choose a PDF first");
      return;
    }
    const formData = new FormData();
    formData.append("title", title);
    formData.append("file", file);       // name must be "file"

    try {
      const res = await fetch(`${API}/api/documents`, {
        method: "POST",
        headers: authHeader,             // do NOT set Content-Type here
        body: formData,
      });
      const data = await res.json();
      setMessage(data.message);
      if (res.ok) {
        setTitle("");
        setFile(null);
        e.target.reset();                // clears the file box
        loadDocs();
      }
    } catch (error) {
      setMessage("Could not reach the server");
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API}/api/documents/${id}`, {
        method: "DELETE",
        headers: authHeader,
      });
      const data = await res.json();
      setMessage(data.message);
      if (res.ok) loadDocs();
    } catch (error) {
      setMessage("Could not reach the server");
    }
  };

  return (
  <div>
    <div className="card">
      <div className="toolbar">
        <h2>My Documents</h2>
        <button className="secondary" onClick={onLogout}>Logout</button>
      </div>

      <form onSubmit={handleUpload}>
        <input type="text" placeholder="Title" value={title}
          onChange={(e) => setTitle(e.target.value)} />
        <input type="file" accept="application/pdf"
          onChange={(e) => setFile(e.target.files[0])} />
        <button type="submit">Upload PDF</button>
      </form>

      {message && <p className="message">{message}</p>}
    </div>

    <div className="card">
      {docs.length === 0 ? (
        <p className="empty">No documents yet. Upload your first PDF above.</p>
      ) : (
        <ul className="doc-list">
          {docs.map((d) => (
            <li key={d._id}>
              <div>
                <div className="doc-title">{d.title}</div>
                <div className="doc-file">{d.originalName}</div>
              </div>
              <button className="danger" onClick={() => handleDelete(d._id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  </div>
);
}

export default Documents;
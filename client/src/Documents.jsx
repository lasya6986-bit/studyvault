import { useState, useEffect } from "react";
import { API } from "./api";

function Documents({ token, onLogout }) {
  const [docs, setDocs] = useState([]);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");

  // Attach the actual JWT token to protected requests
  const authHeader = {
    Authorization: `Bearer ${token}`
  };

  // LOAD DOCUMENTS
  const loadDocs = async () => {
    try {
      const res = await fetch(`${API}/api/documents`, {
        headers: authHeader
      });

      if (res.status === 401) {
        onLogout();
        return;
      }

      const data = await res.json();

      if (res.ok) {
        setDocs(data);
        setMessage("");
      } else {
        setMessage(data.message || "Could not load documents");
      }

    } catch (error) {
      console.error("Load documents error:", error);
      setMessage("Could not reach the server");
    }
  };

  useEffect(() => {
    loadDocs();
  }, []);

  // UPLOAD PDF
  const handleUpload = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!file) {
      setMessage("Choose a PDF first");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("file", file);

    try {
      const res = await fetch(`${API}/api/documents`, {
        method: "POST",
        headers: authHeader,
        body: formData
      });

      const data = await res.json();
      setMessage(data.message);

      if (res.ok) {
        setTitle("");
        setFile(null);
        e.target.reset();
        await loadDocs();
      }

    } catch (error) {
      console.error("Upload error:", error);
      setMessage("Could not reach the server");
    }
  };

  // OPEN PDF FROM GRIDFS
  const handleOpen = async (id) => {
    setMessage("");

    const newTab = window.open("about:blank", "_blank");

    if (!newTab) {
      setMessage("Please allow pop-ups to open PDFs");
      return;
    }

    try {
      const res = await fetch(
        `${API}/api/documents/${id}/open`,
        {
          headers: authHeader
        }
      );

      if (res.status === 401) {
        newTab.close();
        onLogout();
        return;
      }

      if (!res.ok) {
        const data = await res.json();
        newTab.close();
        setMessage(data.message || "Could not open PDF");
        return;
      }

      const blob = await res.blob();
      const pdfUrl = URL.createObjectURL(blob);

      newTab.location.href = pdfUrl;

      setTimeout(() => {
        URL.revokeObjectURL(pdfUrl);
      }, 60000);

    } catch (error) {
      newTab.close();
      console.error("Open PDF error:", error);
      setMessage("Could not open PDF");
    }
  };

  // DELETE DOCUMENT
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API}/api/documents/${id}`, {
        method: "DELETE",
        headers: authHeader
      });

      const data = await res.json();
      setMessage(data.message);

      if (res.ok) {
        await loadDocs();
      }

    } catch (error) {
      console.error("Delete error:", error);
      setMessage("Could not reach the server");
    }
  };

  return (
    <div>
      <div className="card">

        <div className="toolbar">
          <h2>My Documents</h2>

          <button className="secondary" onClick={onLogout}>
            Logout
          </button>
        </div>

        <form onSubmit={handleUpload}>
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files[0])}
          />

          <button type="submit">
            Upload PDF
          </button>
        </form>

        {message && <p className="message">{message}</p>}

      </div>

      <div className="card">

        {docs.length === 0 ? (
          <p className="empty">
            No documents yet. Upload your first PDF above.
          </p>
        ) : (

          <ul className="doc-list">

            {docs.map((d) => (

              <li key={d._id}>

                <div>
                  <div className="doc-title">
                    {d.title}
                  </div>

                  <div className="doc-file">
                    {d.originalName}
                  </div>
                </div>

                <div className="doc-actions">

                  <button
                    className="secondary"
                    onClick={() => handleOpen(d._id)}
                  >
                    Open
                  </button>

                  <button
                    className="danger"
                    onClick={() => handleDelete(d._id)}
                  >
                    Delete
                  </button>

                </div>

              </li>

            ))}

          </ul>

        )}

      </div>
    </div>
  );
}

export default Documents;
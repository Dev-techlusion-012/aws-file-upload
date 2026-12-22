import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");

 const API_URL = import.meta.env.VITE_API_URL

  const handleUpload = async () => {
    if (!file) {
      setMessage("Please select a file");
      return;
    }

    try {
      setMessage("Generating upload URL...");

      // Step 1: Request presigned URL
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type,
          fileSize: file.size
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "URL generation failed");
      }

      // Step 2: Upload actual file directly to S3
      setMessage("Uploading file to S3...");

      const uploadResponse = await fetch(data.uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type
        },
        body: file
      });

      if (!uploadResponse.ok) {
        throw new Error("S3 upload failed");
      }

      setMessage("File uploaded successfully!");

      console.log("S3 Object Key:", data.uniqueKey);

    } catch (error) {
      console.error("Upload error:", error);
      setMessage(error.message);
    }
  };

  return (
    <div style={{ padding: "30px" }}>
      <h2>AWS S3 File Upload</h2>

      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <br /><br />

      <button onClick={handleUpload}>
        Upload File
      </button>

      <p>{message}</p>
    </div>
  );
}

export default App;

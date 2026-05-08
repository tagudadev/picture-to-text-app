import { useMemo, useState } from "react";
import { createWorker } from "tesseract.js";

function App() {
  const [imageUrl, setImageUrl] = useState("");
  const [imageFileName, setImageFileName] = useState("");
  const [recognizedText, setRecognizedText] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [progress, setProgress] = useState(0);

  const hasImage = useMemo(() => Boolean(imageUrl), [imageUrl]);

  const resetResult = () => {
    setRecognizedText("");
    setErrorMessage("");
    setProgress(0);
  };

  const setNewImage = (blob, fileName = "clipboard-image.png") => {
    if (!blob) {
      return;
    }

    resetResult();
    setImageFileName(fileName);
    setImageUrl((previousUrl) => {
      if (previousUrl) {
        URL.revokeObjectURL(previousUrl);
      }
      return URL.createObjectURL(blob);
    });
  };

  const handlePaste = async (event) => {
    const items = Array.from(event.clipboardData?.items || []);
    const imageItem = items.find((item) => item.type.startsWith("image/"));
    if (!imageItem) {
      return;
    }

    event.preventDefault();
    const file = imageItem.getAsFile();
    setNewImage(file, file?.name || "clipboard-image.png");
  };

  const handleFileUpload = (event) => {
    const [file] = event.target.files || [];
    if (!file) {
      return;
    }

    setNewImage(file, file.name);
  };

  const runOCR = async () => {
    if (!imageUrl || isScanning) {
      return;
    }

    setIsScanning(true);
    setErrorMessage("");
    setRecognizedText("");
    setProgress(0);

    const worker = await createWorker("eng", 1, {
      logger: (message) => {
        if (message.status === "recognizing text" && typeof message.progress === "number") {
          setProgress(Math.round(message.progress * 100));
        }
      }
    });

    try {
      const result = await worker.recognize(imageUrl);
      setRecognizedText(result.data.text.trim());
    } catch (error) {
      setErrorMessage("OCR failed. Try a clearer screenshot or zoomed image.");
    } finally {
      await worker.terminate();
      setIsScanning(false);
    }
  };

  const copyResult = async () => {
    if (!recognizedText) {
      return;
    }

    try {
      await navigator.clipboard.writeText(recognizedText);
    } catch (error) {
      setErrorMessage("Cannot copy automatically. Please select the text manually.");
    }
  };

  return (
    <main className="container" onPaste={handlePaste} tabIndex={0}>
      <h1>Picture to Text (Local OCR)</h1>
      <p className="hint">Windows flow: Win + Shift + S, then Ctrl + V in this app.</p>

      <section className="panel">
        <label className="uploadButton" htmlFor="file-input">
          Or choose an image file
        </label>
        <input id="file-input" type="file" accept="image/*" onChange={handleFileUpload} />
        <p className="filename">{imageFileName || "No image yet"}</p>
      </section>

      <section className="previewPanel">
        {hasImage ? (
          <img src={imageUrl} alt="Preview for OCR" className="previewImage" />
        ) : (
          <div className="emptyBox">Paste image here with Ctrl + V</div>
        )}
      </section>

      <section className="actions">
        <button onClick={runOCR} disabled={!hasImage || isScanning}>
          {isScanning ? `Recognizing... ${progress}%` : "Extract text"}
        </button>
        <button onClick={copyResult} disabled={!recognizedText}>
          Copy text
        </button>
      </section>

      {errorMessage ? <p className="error">{errorMessage}</p> : null}

      <section className="resultPanel">
        <h2>Result</h2>
        <textarea
          value={recognizedText}
          onChange={(event) => setRecognizedText(event.target.value)}
          placeholder="Recognized text will appear here..."
        />
      </section>
    </main>
  );
}

export default App;

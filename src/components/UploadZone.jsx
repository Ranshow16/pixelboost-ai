import { FileImage, ShieldCheck, UploadCloud } from "lucide-react";
import { useDropzone } from "react-dropzone";

export default function UploadZone({ onFile, error, compact = false, limitText = "JPG, PNG or WebP · Up to 20 MB" }) {
  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    multiple: false,
    noClick: true,
    noKeyboard: true,
    onDrop: (accepted, rejected) => {
      if (accepted[0]) onFile(accepted[0]);
      else if (rejected[0]?.file) onFile(rejected[0].file);
    },
  });

  return (
    <div>
      <div
        {...getRootProps({
          className: `upload-zone${isDragActive ? " is-dragging" : ""}${compact ? " upload-zone--compact" : ""}`,
          onClick: open,
          onKeyDown: (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              open();
            }
          },
          role: "button",
          tabIndex: 0,
          "aria-label": "Upload an image",
        })}
      >
        <input {...getInputProps()} />
        <span className="upload-zone__icon" aria-hidden="true">
          {isDragActive ? <FileImage size={34} /> : <UploadCloud size={34} />}
        </span>
        <h2>{isDragActive ? "Drop your image here" : "Drop an image to get started"}</h2>
        <p>or <span>choose a file</span> from your device</p>
        <small>{limitText}</small>
        <div className="upload-zone__privacy"><ShieldCheck size={15} /> Stays on your device</div>
      </div>
      {error && <div className="error-message" role="alert">{error}</div>}
    </div>
  );
}

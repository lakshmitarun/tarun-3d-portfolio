import { readFileSync } from "node:fs";

const path = new URL(
  "../public/resume/Lakshmi_Tarun_Palivela_Resume.pdf",
  import.meta.url,
);
let bytes;
try {
  bytes = readFileSync(path);
} catch {
  throw new Error(
    "The real resume PDF is missing. Add public/resume/Lakshmi_Tarun_Palivela_Resume.pdf before building.",
  );
}
if (
  bytes.length < 1000 ||
  bytes.subarray(0, 5).toString() !== "%PDF-" ||
  !bytes.subarray(-1024).includes(Buffer.from("%%EOF"))
) {
  throw new Error(
    "The resume asset is not a complete PDF. Supply the original resume PDF.",
  );
}
console.log(
  "Verified public resume PDF exists and has a complete PDF file signature.",
);

const MAX_CHARS = 400_000;

export async function extractTextFromFile(file) {
  if (file.type === "application/pdf") {
    return extractFromPDF(file);
  }
  if (file.type.startsWith("text/") || file.name.endsWith(".md")) {
    return extractFromText(file);
  }
  throw new Error("Unsupported file type. Please upload a PDF or text file.");
}

async function extractFromText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result.slice(0, MAX_CHARS));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file);
  });
}

async function extractFromPDF(file) {
  const pdfjsLib = await import("pdfjs-dist");

  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  let fullText = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    if (fullText.length >= MAX_CHARS) break;
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map((item) => item.str).join(" ");
    fullText += `\n--- Page ${i} ---\n${pageText}`;
  }

  return fullText.slice(0, MAX_CHARS);
}

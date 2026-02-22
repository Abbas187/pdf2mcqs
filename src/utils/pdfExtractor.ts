// PDF text extractor using pdf.js loaded from CDN
// This allows us to parse actual uploaded PDFs without npm dependencies

declare global {
  interface Window {
    pdfjsLib: any;
  }
}

async function loadPDFJS(): Promise<void> {
  if (window.pdfjsLib) {
    return;
  }

  // Load pdf.js from CDN
  const script = document.createElement("script");
  script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
  script.async = true;
  
  return new Promise((resolve, reject) => {
    script.onload = () => {
      // Set worker source
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      resolve();
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

export async function extractPDFText(file: File): Promise<string> {
  await loadPDFJS();

  const arrayBuffer = await file.arrayBuffer();
  const typedArray = new Uint8Array(arrayBuffer);
  
  const pdf = await window.pdfjsLib.getDocument(typedArray).promise;
  let fullText = "";
  
  const totalPages = pdf.numPages;
  
  for (let i = 1; i <= totalPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    
    const pageText = textContent.items
      .map((item: any) => item.str)
      .join(" ");
    
    fullText += pageText + " ";
  }
  
  // Clean up the text
  fullText = fullText
    .replace(/\s+/g, " ")
    .replace(/\n\s*\n/g, "\n\n")
    .trim();
  
  return fullText;
}
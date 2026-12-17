// theme editor এ বাছাই করা Google font টা preview এর জন্য load করে
export const loadGoogleFont = (fontFamilyStr?: string) => {
  if (typeof window === "undefined" || !fontFamilyStr) return;
  const cleanName = fontFamilyStr.split(",")[0].replace(/['"]/g, "").trim();
  if (
    !cleanName ||
    cleanName.toLowerCase() === "sans-serif" ||
    cleanName.toLowerCase() === "serif" ||
    cleanName.toLowerCase() === "monospace"
  ) {
    return;
  }

  const fontId = `dynamic-google-font-${cleanName.toLowerCase().replace(/[^a-z0-9]/g, "-")}`;
  if (document.getElementById(fontId)) return;

  const link = document.createElement("link");
  link.id = fontId;
  link.rel = "stylesheet";
  const formattedName = cleanName.replace(/\s+/g, "+");
  link.href = `https://fonts.googleapis.com/css2?family=${formattedName}:wght@300;400;500;600;700;800&display=swap`;
  document.head.appendChild(link);
};

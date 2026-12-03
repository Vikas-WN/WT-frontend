/** The company logo for generated documents. Only ever read from this bundled asset — never from user input — so an
 *  export can't carry a swapped logo. */
export const BRAND_LOGO_URL = "/webtrak-logo.png";
export const BRAND_COMPANY = "Webknot Technologies";

export async function loadBrandLogo(): Promise<{ data: string; ratio: number } | null> {
  try {
    const response = await fetch(BRAND_LOGO_URL);
    if (!response.ok) return null;
    const blob = await response.blob();
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
    const ratio = await new Promise<number>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img.naturalWidth / img.naturalHeight || 1);
      img.onerror = () => resolve(1);
      img.src = data;
    });
    return { data, ratio };
  } catch {
    return null; // The company name still renders; a download must not fail over an image.
  }
}

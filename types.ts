
export interface ImageData {
  base64: string;
  mimeType: string;
  name: string;
}

export interface GeneratedResult {
  generated: string; // base64 string
  base: ImageData;
  style: ImageData;
}

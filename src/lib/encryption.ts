import crypto from "crypto";

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY; // Must be 256 bits (32 characters)
const ALGORITHM = "aes-256-cbc";
const IV_LENGTH = 16;

if (!ENCRYPTION_KEY || ENCRYPTION_KEY.length !== 32) {
  throw new Error("ENCRYPTION_KEY must be exactly 32 characters long in environment variables.");
}

export function encryptText(text: string): string {
  if (!text) return text;
  try {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY!), iv);
    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    return iv.toString("hex") + ":" + encrypted.toString("hex");
  } catch (error) {
    console.error("Encryption error:", error);
    throw new Error("Failed to encrypt data");
  }
}

export function decryptText(encryptedText: string): string {
  if (!encryptedText) return encryptedText;
  try {
    const textParts = encryptedText.split(":");
    const ivHex = textParts.shift();
    if (!ivHex) throw new Error("Invalid encrypted text format");
    
    const iv = Buffer.from(ivHex, "hex");
    const encryptedTextPart = Buffer.from(textParts.join(":"), "hex");
    const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY!), iv);
    
    let decrypted = decipher.update(encryptedTextPart);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString();
  } catch (error) {
    console.error("Decryption error:", error);
    throw new Error("Failed to decrypt data");
  }
}

export function maskSensitiveValue(value: string): string {
  if (!value) return value;
  // If it's a short value, mask all but last 2
  if (value.length <= 4) {
    return "*".repeat(value.length > 2 ? value.length - 2 : value.length) + value.slice(-2);
  }
  // Otherwise mask all but last 4
  const last4 = value.slice(-4);
  const masked = "*".repeat(value.length - 4);
  return `${masked}${last4}`;
}

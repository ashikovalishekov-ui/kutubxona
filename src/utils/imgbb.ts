import { collection, getDocs, limit, query } from "firebase/firestore";
import { db } from "../firebase";

export const getImgbbApiKey = async (): Promise<string> => {
  console.log("[ImgUpload] Fetching API key from Firestore 'users'...");
  const usersRef = collection(db, "users");
  const q = query(usersRef, limit(1));
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    console.error("[ImgUpload] 'users' collection is empty!");
    throw new Error("Admin user document topilmadi (users collection bo'sh)");
  }

  const userData = snapshot.docs[0].data();
  if (!userData.imgbbkey) {
    console.error(
      "[ImgUpload] 'imgbbkey' field missing in user document:",
      userData,
    );
    throw new Error("Admin user documentida imgbbkey topilmadi");
  }

  const key = String(userData.imgbbkey).trim();
  console.log("[ImgUpload] API key loaded:", key.slice(0, 8) + "...");
  return key;
};

const compressImageIfNeeded = async (file: File): Promise<File> => {
  const MAX_SIZE = 2 * 1024 * 1024; // 2MB
  if (file.size <= MAX_SIZE || !file.type.startsWith("image/")) {
    return file;
  }

  console.log("[ImgUpload] Compressing large image:", file.size);
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxDim = 1600;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const compressed = new File(
              [blob],
              file.name.replace(/\.[^.]+$/, ".jpg"),
              {
                type: "image/jpeg",
              },
            );
            console.log("[ImgUpload] Compressed size:", compressed.size);
            resolve(compressed);
          } else {
            resolve(file);
          }
        },
        "image/jpeg",
        0.85,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
};

export const uploadImageToImgbb = async (file: File): Promise<string> => {
  const apiKey = await getImgbbApiKey();
  const fileToUpload = await compressImageIfNeeded(file);
  const formData = new FormData();
  formData.append("source", fileToUpload);
  formData.append("key", apiKey);

  console.log(
    "[ImgUpload] Uploading file:",
    fileToUpload.name,
    fileToUpload.type,
    fileToUpload.size,
  );
  const response = await fetch("/api/imgbb/upload", {
    method: "POST",
    headers: {
      "X-API-Key": apiKey,
    },
    body: formData,
  });

  console.log("[ImgUpload] Response status:", response.status);
  const rawText = await response.text();
  console.log("[ImgUpload] Raw response:", rawText);

  let result: any = null;
  try {
    result = JSON.parse(rawText);
  } catch {
    throw new Error(
      `Server noto'g'ri javob qaytardi (${response.status}): ${rawText.slice(0, 200)}`,
    );
  }

  if (!response.ok) {
    throw new Error(
      result?.error?.message || `Rasm yuklashda xatolik: ${response.status}`,
    );
  }

  const uploadedUrl = result?.image?.url || result?.data?.url;
  if (!uploadedUrl) {
    throw new Error(result?.error?.message || "Rasm yuklash muvaffaqiyatsiz");
  }

  console.log("[ImgUpload] Uploaded URL:", uploadedUrl);
  return uploadedUrl as string;
};

import { collection, getDocs, limit, query } from "firebase/firestore";
import { db } from "../firebase";

export const getImgbbApiKey = async (): Promise<string> => {
  const usersRef = collection(db, "users");
  const q = query(usersRef, limit(1));
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    throw new Error("Admin user document topilmadi (users collection bo'sh)");
  }

  const userData = snapshot.docs[0].data();
  if (!userData.imgbbkey) {
    throw new Error("Admin user documentida imgbbkey topilmadi");
  }

  return String(userData.imgbbkey).trim();
};

export const uploadImageToImgbb = async (file: File): Promise<string> => {
  const apiKey = await getImgbbApiKey();
  const formData = new FormData();
  formData.append("source", file);
  formData.append("key", apiKey);

  const response = await fetch("/api/imgbb/upload", {
    method: "POST",
    headers: {
      "X-API-Key": apiKey,
    },
    body: formData,
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => null);
    throw new Error(
      errBody?.error?.message || `Rasm yuklashda xatolik: ${response.status}`,
    );
  }

  const result = await response.json();
  const uploadedUrl = result.image?.url || result.data?.url;
  if (!uploadedUrl) {
    throw new Error(result.error?.message || "Rasm yuklash muvaffaqiyatsiz");
  }

  return uploadedUrl as string;
};

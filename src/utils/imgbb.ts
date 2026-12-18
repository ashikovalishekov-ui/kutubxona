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
  formData.append("key", apiKey);
  formData.append("image", file);

  const response = await fetch(
    `/api/imgbb/upload?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      body: formData,
    },
  );

  if (!response.ok) {
    const errBody = await response.json().catch(() => null);
    throw new Error(
      errBody?.error?.message || `ImgBB yuklashda xatolik: ${response.status}`,
    );
  }

  const result = await response.json();
  if (!result.success || !result.data?.url) {
    throw new Error(
      result.error?.message || "ImgBB rasm yuklash muvaffaqiyatsiz",
    );
  }

  return result.data.url as string;
};

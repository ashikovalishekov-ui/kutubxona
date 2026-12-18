import { FirebaseError } from "firebase/app";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "../firebase";

export const uploadPdfToStorage = async (file: File): Promise<string> => {
  if (
    file.type !== "application/pdf" &&
    !file.name.toLowerCase().endsWith(".pdf")
  ) {
    throw new Error("Faqat PDF fayl yuklash mumkin");
  }

  const safeFileName = file.name.replace(/[\\/#?]/g, "_");
  const fileRef = ref(storage, `bibliography/${Date.now()}_${safeFileName}`);

  try {
    const snapshot = await uploadBytes(fileRef, file, {
      contentType: "application/pdf",
    });
    return await getDownloadURL(snapshot.ref);
  } catch (error) {
    console.error("Firebase Storage PDF upload failed:", error);

    if (error instanceof FirebaseError) {
      if (error.code === "storage/bucket-not-found") {
        throw new Error(
          "Firebase Storage bucket topilmadi. Firebase Console’da Storage’ni ishga tushiring va VITE_FIREBASE_STORAGE_BUCKET qiymatini tekshiring.",
        );
      }

      if (error.code === "storage/unknown") {
        throw new Error(
          "Firebase Storage PDF yuklashni rad etdi (404). Storage bucket hali yaratilmagan yoki VITE_FIREBASE_STORAGE_BUCKET noto‘g‘ri. Firebase Console’da Storage’ni ishga tushirib, bucket nomini Vercel muhit o‘zgaruvchisiga aynan kiriting.",
        );
      }

      if (error.code === "storage/unauthorized") {
        throw new Error(
          "PDF yuklashga ruxsat yo‘q. Firebase Storage Rules’da tizimga kirgan adminlarga write ruxsatini bering.",
        );
      }
    }

    throw error;
  }
};

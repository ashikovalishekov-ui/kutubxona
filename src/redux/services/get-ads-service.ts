import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "../../firebase";

export const getAdsService = async () => {
  const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  const data = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as {
    id: number | string;
    title_uz: string;
    image: string;
    createdAt: string;
    view_count: number;
  }[];
  return { data };
};

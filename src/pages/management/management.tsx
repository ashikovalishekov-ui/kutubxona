import { Card, Image, Skeleton, Spinner } from "@nextui-org/react";
import { Footer, Header } from "../../components";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  collection,
  DocumentData,
  getDocs,
  limit,
  query,
  QueryDocumentSnapshot,
  startAfter,
} from "firebase/firestore";
import { db } from "../../firebase";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";

interface IGetStaff {
  about: string;
  avatar: string;
  birthday: string;
  full_name: string;
  position: string;
  id: string;
}
export const Management = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [getStaf, setGetStaf] = useState<IGetStaff[]>([]);

  const PAGE_SIZE = 10;
  const [lastDoc, setLastDoc] =
    useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  const fetchAnswers = async (isNextPage = false) => {
    if (isNextPage) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    try {
      const q =
        isNextPage && lastDoc
          ? query(
              collection(db, "staff"),
              startAfter(lastDoc),
              limit(PAGE_SIZE),
            )
          : query(collection(db, "staff"), limit(PAGE_SIZE));
      const snapshot = await getDocs(q);
      const docs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as IGetStaff[];
      setGetStaf((prev) => (isNextPage ? [...prev, ...docs] : docs));
      setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
      setHasMore(snapshot.docs.length === PAGE_SIZE);
    } catch (error) {
      console.error("Firestore Error:", error);
      setHasMore(false);
      toast.error("Xatolik yuz berdi. Iltimos, qayta urinib ko'ring.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };
  useEffect(() => {
    fetchAnswers(false);
  }, []);

  const observerRef = useInfiniteScroll({
    hasMore,
    loading: loading || loadingMore,
    onLoadMore: () => fetchAnswers(true),
  });
  return (
    <div>
      <Header />
      <div className="max-w-[1220px] p-[28px] mx-auto">
        <h1 className="text-[25px] font-bold tracking-[1px]">Xodimlar</h1>
        {loading ? (
          <Card>
            <Skeleton className="w-full h-[300px]"></Skeleton>
          </Card>
        ) : (
          getStaf.map((item) => (
            <div
              key={item.id}
              className="my-8 border-[1px] border-solid border-gray-400 pb-10 sm:pb-20"
            >
              <div className="flex flex-col sm:flex-row gap-7 p-1 md:p-10">
                <Image
                  src={`${item.avatar}`}
                  className="rounded-md object-cover w-full sm:w-[250px] sm:h-[300px] max-h-auto max-w-auto"
                />

                <div className="sm:ml-8">
                  <h2 className="font-bold text-[22px] sm:text-[25px] mb-5">
                    {item.full_name}
                  </h2>
                  <span className="text-[18px] sm:text-[20px]">
                    {item.position}
                  </span>
                  <p className="text-[18px] sm:text-[20px] mt-5">
                    {new Date(item.birthday).getDate()}.
                    {new Date(item.birthday).getMonth() + 1}.
                    {new Date(item.birthday).getFullYear()}
                  </p>
                  <div className="mt-4">
                    <p>{item.about}</p>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={observerRef} className="flex justify-center py-4 h-10">
          {loadingMore && <Spinner size="sm" />}
        </div>
      </div>
      <Footer />
    </div>
  );
};

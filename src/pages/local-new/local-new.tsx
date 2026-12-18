import { useCallback, useEffect, useState } from "react";
import { Footer, Header } from "../../components";
import {
  collection,
  DocumentData,
  getDocs,
  limit,
  query,
  QueryDocumentSnapshot,
  startAfter,
} from "firebase/firestore";
import { useRef } from "react";
import { db } from "../../firebase";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import toast from "react-hot-toast";
import { Image, Spinner } from "@nextui-org/react";
import { Link } from "react-router-dom";

interface IBibliog {
  id: string;
  file: string | null;
  link: string | null;
  title: string;
  updateAt: string;
  image?: string | null;
}

const PAGE_SIZE = 10;

export const LocalNew = () => {
  const [bibliograp, setBibliograph] = useState<IBibliog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const lastDoc = useRef<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  const getBibliograph = useCallback(async (isNextPage = false) => {
    if (isNextPage) {
      setLoadingMore(true);
    } else {
      setLoading(false);
    }
    try {
      const q =
        isNextPage && lastDoc.current
          ? query(
              collection(db, "bibliography"),
              startAfter(lastDoc.current),
              limit(PAGE_SIZE),
            )
          : query(collection(db, "bibliography"), limit(PAGE_SIZE));
      const snapshot = await getDocs(q);
      const docs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as unknown as IBibliog[];
      setBibliograph((prev) => (isNextPage ? [...prev, ...docs] : docs));
      lastDoc.current = snapshot.docs[snapshot.docs.length - 1] || null;
      setHasMore(snapshot.docs.length === PAGE_SIZE);
    } catch (error) {
      console.error("Firestore Error:", error);
      setHasMore(false);
      toast.error("Xatolik yuz berdi. Iltimos, qayta urinib ko'ring.");
    } finally {
      setLoading(true);
      setLoadingMore(false);
    }
  }, []);
  useEffect(() => {
    getBibliograph(false);
  }, [getBibliograph]);

  const observerRef = useInfiniteScroll({
    hasMore,
    loading: !loading || loadingMore,
    onLoadMore: () => getBibliograph(true),
  });

  return (
    <div className="w-full">
      <Header />
      <div className="w-full min-h-screen flex flex-col lg:flex-row">
        <div className="bg-[#03052233] w-full lg:w-[1017px] pl-4 lg:pl-[182px] pt-[54px]">
          {loading ? (
            <div className="mr-5">
              <h1 className="text-[20px] font-semibold">
                Bibliografik qo'llanmalar:
              </h1>
              {bibliograp.map((item) => (
                <div
                  key={item.id}
                  className="border-2 border-black mt-5 p-2 max-lg:mb-10 max-lg:mt-10"
                >
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={`${item.title} rasmi`}
                      className="mb-3 max-h-56 w-auto object-contain"
                    />
                  )}
                  {(item.file || item.link) && (
                    <h1 className="text-primary">
                      <Link
                        to={`${item.file || item.link}`}
                        target="_blank"
                        className="text-primary underline text-[18px] hover:text-black hover:no-underline transition-colors ease-in"
                      >
                        {item.title}
                      </Link>
                    </h1>
                  )}
                </div>
              ))}
              <div ref={observerRef} className="flex justify-center py-4 h-10">
                {loadingMore && <Spinner size="sm" />}
              </div>
            </div>
          ) : (
            <div className="text-center py-32">
              <Spinner />
            </div>
          )}
        </div>
        <div className="w-full lg:w-[330px] text-center mt-6 lg:mt-0">
          <div className="mt-6">
            <Image src="/bibliograph.jpg" className=" p-2" />
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

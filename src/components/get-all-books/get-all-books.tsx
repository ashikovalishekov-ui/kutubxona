import { FC, useCallback, useEffect, useState } from "react";
import {
  collection,
  DocumentData,
  getDocs,
  limit,
  orderBy,
  query,
  QueryDocumentSnapshot,
  startAfter,
} from "firebase/firestore";
import { db } from "../../firebase";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import toast from "react-hot-toast";
import {
  Card,
  CardBody,
  CardFooter,
  Image,
  Skeleton,
  Spinner,
} from "@nextui-org/react";
import { FaCalendar } from "react-icons/fa";

interface IGetAllBooks {
  author: string;
  author_img: string;
  book_img: string[];
  id: string;
  text_uz: string;
  title_uz: string;
  createdAt: string;
}
type AdsProps = {
  pagination: boolean;
};

export const GetAllBooks: FC<AdsProps> = ({ pagination }) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [allBooks, setAllBooks] = useState<IGetAllBooks[]>([]);

  const PAGE_SIZE = 8;
  const [lastDoc, setLastDoc] =
    useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  const getAllBooks = useCallback(
    async (isNextPage = false) => {
      if (isNextPage) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      try {
        const q =
          isNextPage && lastDoc
            ? query(
                collection(db, "books"),
                orderBy("createdAt", "desc"),
                startAfter(lastDoc),
                limit(PAGE_SIZE),
              )
            : query(
                collection(db, "books"),
                orderBy("createdAt", "desc"),
                limit(PAGE_SIZE),
              );
        const snapshot = await getDocs(q);
        const docs = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as IGetAllBooks[];

        setAllBooks((prev) => (isNextPage ? [...prev, ...docs] : docs));
        setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
        setHasMore(snapshot.docs.length === PAGE_SIZE);
      } catch (error) {
        console.error("Firestore Error:", error);
        setHasMore(false);
        toast.error("Kitoblarni yuklashda xatolik yuz berdi");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [lastDoc],
  );

  useEffect(() => {
    getAllBooks(false);
  }, []);

  const observerRef = useInfiniteScroll({
    hasMore: pagination && hasMore,
    loading: loading || loadingMore,
    onLoadMore: () => getAllBooks(true),
  });
  return (
    <div className="max-w-[1200px] mx-auto pt-[54px] pb-[75px] max-lg:p-10">
      {loading ? (
        <div>
          <Card className="w-[300px] p-4" radius="lg">
            <Skeleton className="rounded-lg h-[200px]">
              <div className="h-24 rounded-lg bg-default-300" />
            </Skeleton>
            <div className="space-y-3">
              <Skeleton className="mt-3 h-[40px] rounded-lg">
                <div className="h-3 w-3/5 rounded-lg bg-default-200" />
              </Skeleton>
              <Skeleton className="w-4/5 rounded-lg">
                <div className="h-3 w-4/5 rounded-lg bg-default-200" />
              </Skeleton>
              <Skeleton className="w-2/5 rounded-lg">
                <div className="h-3 w-2/5 rounded-lg bg-default-300" />
              </Skeleton>
            </div>
          </Card>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-4 gap-10">
            {allBooks.map((item) => (
              <div
                className=" cursor-pointer"
                key={item.id}
                onClick={() => location.replace(`/one-book/${item.id}`)}
              >
                <Card className="w-[200px] sm:w-[230px] md:w-[300px]">
                  <CardBody className="w-full">
                    {item.book_img.slice(0, 1).map((item1) => (
                      <Image
                        src={`${item1}`}
                        className="object-cover w-[300px] h-[230px]"
                      />
                    ))}
                  </CardBody>
                  <div className="p-[12px]">
                    <h1 className="text-[6vw] hyphens-auto md:text-[22px] font-semibold text-left">
                      {item.title_uz}
                    </h1>
                  </div>
                  <CardFooter>
                    <div className="flex items-center hyphens-auto gap-2 text-[#0000009E] poppins-medium">
                      <FaCalendar size={17} />
                      {item.createdAt.slice(0, 10)}
                    </div>
                  </CardFooter>
                </Card>
              </div>
            ))}
          </div>
        </>
      )}
      {pagination && (
        <div ref={observerRef} className="flex justify-center mt-[30px] h-10">
          {loadingMore && <Spinner size="md" />}
        </div>
      )}
    </div>
  );
};

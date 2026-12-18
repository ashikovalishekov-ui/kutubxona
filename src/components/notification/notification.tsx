import { useEffect, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  DocumentData,
  getDocs,
  limit,
  query,
  QueryDocumentSnapshot,
  startAfter,
} from "firebase/firestore";
import { db } from "../../firebase";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import toast from "react-hot-toast";
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@nextui-org/react";
import { FaTrash } from "react-icons/fa";

interface IGetallPosts {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
}
export const Notification = () => {
  const [allPosts, setallPosts] = useState<IGetallPosts[]>([]);
  const PAGE_SIZE = 10;
  const [lastDoc, setLastDoc] =
    useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  const getPostsApi = async (isNextPage = false) => {
    if (isNextPage) {
      setLoadingMore(true);
    }
    try {
      const q =
        isNextPage && lastDoc
          ? query(
              collection(db, "contacts"),
              startAfter(lastDoc),
              limit(PAGE_SIZE),
            )
          : query(collection(db, "contacts"), limit(PAGE_SIZE));
      const snapshot = await getDocs(q);
      const docs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as IGetallPosts[];
      setallPosts((prev) => (isNextPage ? [...prev, ...docs] : docs));
      setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
      setHasMore(snapshot.docs.length === PAGE_SIZE);
    } catch (error) {
      console.error("Firestore Error:", error);
      setHasMore(false);
      toast.error("Xabarlarni yuklashda xatolik yuz berdi");
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    getPostsApi(false);
  }, []);

  const observerRef = useInfiniteScroll({
    hasMore,
    loading: loadingMore,
    onLoadMore: () => getPostsApi(true),
  });

  const [clickRemove, setClickRemove] = useState<boolean>(false);
  const handleActionClickRemove = async (id: string) => {
    setClickRemove(true);
    try {
      await deleteDoc(doc(db, "contacts", id));
      toast.success("Muvaffaiyatli o'chirildi");
      getPostsApi();
    } catch (error) {
      console.error("Firestore Error:", error);
      toast.error("O'chirishda xatolik yuz berdi");
    } finally {
      setClickRemove(false);
    }
  };
  console.log(allPosts);
  return (
    <div>
      {clickRemove && (
        <Modal size="full" isOpen={clickRemove}>
          <ModalContent>
            <ModalBody className="flex items-center justify-center">
              <Spinner />
            </ModalBody>
          </ModalContent>
        </Modal>
      )}
      <div className="mt-5 w-full">
        <Table className="w-full">
          <TableHeader className="w-full">
            <TableColumn>
              <h1>Xabar nomi</h1>
            </TableColumn>
            <TableColumn>
              <h1>Xabar emaili</h1>
            </TableColumn>
            <TableColumn>
              <h1>Xabar telefoni</h1>
            </TableColumn>
            <TableColumn>
              <h1>Xabar</h1>
            </TableColumn>
            <TableColumn>
              <h1>Action</h1>
            </TableColumn>
          </TableHeader>
          <TableBody className="w-full">
            {allPosts.map((row, index) => (
              <TableRow key={index} className="w-full">
                <TableCell>
                  <h1>{row.name}</h1>
                </TableCell>
                <TableCell>
                  <h1>{row.email}</h1>
                </TableCell>
                <TableCell>
                  <h1>{row.phone}</h1>
                </TableCell>
                <TableCell>
                  <h1>{row.message}</h1>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      color="danger"
                      onPress={() => handleActionClickRemove(row.id)}
                    >
                      <FaTrash />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div ref={observerRef} className="flex justify-center py-4 h-10">
          {loadingMore && <Spinner size="sm" />}
        </div>
      </div>
    </div>
  );
};

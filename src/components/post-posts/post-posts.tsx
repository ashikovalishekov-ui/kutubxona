import {
  Button,
  Image,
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
import { useEffect, useState } from "react";
import { FaEdit, FaTrash } from "react-icons/fa";
import { MdPublish } from "react-icons/md";
import {
  collection,
  deleteDoc,
  doc,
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
import { CreatePosts, EditPosts } from "./components";

interface IGetallPosts {
  id: string;
  title_uz: string;
  image: string;
  view_count: string;
}

export const PostPosts = () => {
  const [clickRemove, setClickRemove] = useState<boolean>(false);
  const handleActionClickRemove = async (id: string) => {
    setClickRemove(true);
    try {
      await deleteDoc(doc(db, "posts", id));
      toast.success("Muvaffaiyatli o'chirildi");
      getPostsApi();
    } catch (error) {
      console.error("Firestore Error:", error);
      toast.error("O'chirishda xatolik yuz berdi");
    } finally {
      setClickRemove(false);
    }
  };
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isOpenEdit, setIsOpenEdit] = useState<boolean>(false);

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
              collection(db, "posts"),
              orderBy("createdAt", "desc"),
              startAfter(lastDoc),
              limit(PAGE_SIZE),
            )
          : query(
              collection(db, "posts"),
              orderBy("createdAt", "desc"),
              limit(PAGE_SIZE),
            );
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
      toast.error("Postlarni yuklashda xatolik yuz berdi");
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

  const [idClick, setIdClick] = useState<string>("");
  return (
    <div className="w-full px-4 sm:px-8">
      <div className="flex w-full flex-col sm:flex-row justify-between items-center sm:items-center">
        <h1 className="text-[20px] font-bold mb-4 sm:mb-0">Post yuklash</h1>
        <Button
          color="primary"
          onPress={() => setIsOpen(true)}
          startContent={<MdPublish />}
          className="w-full sm:w-auto"
        >
          Post yuklash
        </Button>
        <Modal
          size="2xl"
          scrollBehavior="outside"
          className="w-full sm:w-[650px] h-auto"
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
        >
          <ModalContent>
            <ModalBody>
              <CreatePosts />
            </ModalBody>
          </ModalContent>
        </Modal>
        <Modal
          size="2xl"
          scrollBehavior="outside"
          className="w-full sm:w-[650px] h-auto"
          isOpen={isOpenEdit}
          onClose={() => setIsOpenEdit(false)}
        >
          <ModalContent>
            <ModalBody>
              <EditPosts id={idClick} />
            </ModalBody>
          </ModalContent>
        </Modal>
      </div>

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
              <h1>Post rasmi</h1>
            </TableColumn>
            <TableColumn>
              <h1>Post nomi</h1>
            </TableColumn>
            <TableColumn>
              <h1>Ko'rilgan post soni</h1>
            </TableColumn>
            <TableColumn>
              <h1>Action</h1>
            </TableColumn>
          </TableHeader>
          <TableBody className="w-full">
            {allPosts.map((row, index) => (
              <TableRow key={index} className="w-full">
                <TableCell>
                  <Image
                    src={`${row.image}`}
                    className="w-[50px] h-[50px] object-cover"
                  />
                </TableCell>
                <TableCell>
                  <h1>{row.title_uz}</h1>
                </TableCell>
                <TableCell>
                  <h1>{row.view_count}</h1>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      color="primary"
                      onPress={() => {
                        setIsOpenEdit(true);
                        setIdClick(row.id);
                      }}
                      className="mr-2"
                    >
                      <FaEdit />
                    </Button>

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

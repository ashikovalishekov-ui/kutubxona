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
import { useCallback, useEffect, useState } from "react";
import { FaEdit, FaTrash } from "react-icons/fa";
import { MdPublish } from "react-icons/md";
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
import { useRef } from "react";
import { db } from "../../firebase";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import toast from "react-hot-toast";
import { CreateBibliograph, EditBibliograph } from "./components";

interface IGetAllBooks {
  title: string;
  id: string;
  file: string | null;
  link: string;
  image?: string | null;
}

const PAGE_SIZE = 10;

export const Bibliography = () => {
  const [clickRemove, setClickRemove] = useState<boolean>(false);
  const handleActionClickRemove = async (id: string) => {
    setClickRemove(true);
    try {
      await deleteDoc(doc(db, "bibliography", id));
      toast.success("Muvaffaiyatli o'chirildi");
      getBooksApi();
    } catch (error) {
      console.error("Firestore Error:", error);
      toast.error("O'chirishda xatolik yuz berdi");
    } finally {
      setClickRemove(false);
    }
  };
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isOpenEdit, setIsOpenEdit] = useState<boolean>(false);

  const [allBooks, setAllBooks] = useState<IGetAllBooks[]>([]);
  const lastDoc = useRef<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  const getBooksApi = useCallback(async (isNextPage = false) => {
    if (isNextPage) {
      setLoadingMore(true);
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
      })) as IGetAllBooks[];
      setAllBooks((prev) => (isNextPage ? [...prev, ...docs] : docs));
      lastDoc.current = snapshot.docs[snapshot.docs.length - 1] || null;
      setHasMore(snapshot.docs.length === PAGE_SIZE);
    } catch (error) {
      console.error("Firestore Error:", error);
      setHasMore(false);
      toast.error("Bibliografiyani yuklashda xatolik yuz berdi");
    } finally {
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    getBooksApi(false);
  }, [getBooksApi]);

  const observerRef = useInfiniteScroll({
    hasMore,
    loading: loadingMore,
    onLoadMore: () => getBooksApi(true),
  });

  const [idClick, setIdClick] = useState<IGetAllBooks>({
    title: "",
    file: null,
    link: "",
    id: "",
  });
  return (
    <div className="w-full px-4 sm:px-8">
      <div className="flex w-full flex-col sm:flex-row justify-between items-center sm:items-center">
        <h1 className="text-[20px] font-bold mb-4 sm:mb-0">
          Bibliografiya yuklash
        </h1>
        <Button
          color="primary"
          onPress={() => setIsOpen(true)}
          startContent={<MdPublish />}
          className="w-full sm:w-auto"
        >
          Bibliografiya yuklash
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
              <CreateBibliograph />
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
              <EditBibliograph id={idClick} />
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
              <h1>Rasm</h1>
            </TableColumn>
            <TableColumn>
              <h1>Ma'lumot nomi</h1>
            </TableColumn>
            <TableColumn>
              <h1>Ma'lumot file yoki linki</h1>
            </TableColumn>
            <TableColumn>
              <h1>Action</h1>
            </TableColumn>
          </TableHeader>
          <TableBody className="w-full">
            {allBooks.map((row, index) => (
              <TableRow key={index} className="w-full">
                <TableCell>
                  {row.image ? (
                    <img
                      src={row.image}
                      alt={`${row.title} rasmi`}
                      className="h-12 w-12 rounded object-cover"
                    />
                  ) : (
                    <span>—</span>
                  )}
                </TableCell>
                <TableCell>
                  <h1>{row.title.slice(0, 20)}...</h1>
                </TableCell>
                <TableCell>
                  <h1>{row.file || row.link ? "Bor" : "Yo'q"}</h1>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      color="primary"
                      onClick={() => {
                        setIsOpenEdit(true);
                        setIdClick(row);
                      }}
                      className="mr-2"
                    >
                      <FaEdit />
                    </Button>

                    <Button
                      color="danger"
                      onClick={() => handleActionClickRemove(row.id)}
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

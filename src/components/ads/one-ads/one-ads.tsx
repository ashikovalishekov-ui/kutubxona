import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Header } from "../../header";
import { Footer } from "../../footer";
import { doc, getDoc, increment, updateDoc } from "firebase/firestore";
import { db } from "../../../firebase";
import { Spinner } from "@nextui-org/react";
import { FaCalendar, FaEye } from "react-icons/fa";

interface IGetBook {
  id: string;
  title_uz: string;
  text_uz: string;
  image: string;
  view_count: string;
  createdAt: string;
}

export const OneAds = () => {
  const { adsId } = useParams();
  const [getBook, setGetBook] = useState<IGetBook>();
  const [loading, setLoading] = useState(false);
  const getOnebook = async () => {
    if (!adsId) return;
    setLoading(true);
    try {
      const docRef = doc(db, "posts", adsId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setGetBook({ id: docSnap.id, ...docSnap.data() } as IGetBook);
        await updateDoc(docRef, { view_count: increment(1) }).catch(() => {});
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getOnebook();
  }, [adsId]);
  return (
    <div>
      <Header />
      <div className="max-w-[1200px] mx-auto pt-[54px] pb-[75px] max-lg:p-10">
        <div className="mx-auto p-6">
          {loading && <Spinner className="flex justify-center mt-20" />}

          {!loading && getBook && (
            <div className="flex flex-col md:flex-row justify-around">
              <div>
                <img
                  src={getBook.image}
                  alt="book img"
                  className="w-full mb-5"
                />
                <h1 className="text-3xl font-bold text-gray-800 mb-2 hyphens-auto">
                  {getBook.title_uz}
                </h1>

                <div className="text-2xl text-gray-800 mb-2 hyphens-auto flex items-center gap-x-5 justify-end">
                  <FaCalendar size={17} className="flex" />{" "}
                  {getBook.createdAt.slice(0, 10)}
                  <FaEye /> {getBook.view_count}
                </div>

                <h1
                  className="text-lg text-gray-800 mb-2 hyphens-auto"
                  dangerouslySetInnerHTML={{ __html: getBook.text_uz }}
                ></h1>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

import { FC, useCallback, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../../../../firebase";
import { uploadImageToImgbb } from "../../../../utils/imgbb";
import toast from "react-hot-toast";
import { Button, Image, Input } from "@nextui-org/react";
import { FaPlus, FaTrash } from "react-icons/fa";

type TGetId = {
  id: string;
};

interface FormData {
  book_img: (File | string)[];
  author_img: File | string | null;
  title_uz: string;
  text_uz: string;
  author: string;
  publisher: string;
}

export const EditBook: FC<TGetId> = ({ id }) => {
  const {
    handleSubmit,
    control,
    reset,
    register,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      book_img: [],
      author_img: null,
      title_uz: "",
      text_uz: "",
      author: "",
      publisher: "",
    },
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [selectedImages, setSelectedImages] = useState<(File | string)[]>([]);
  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const uploadedBookImgs = await Promise.all(
        selectedImages.map((item) =>
          item instanceof File
            ? uploadImageToImgbb(item)
            : Promise.resolve(item),
        ),
      );

      let authorImgUrl: string | null = null;
      if (data.author_img instanceof File) {
        authorImgUrl = await uploadImageToImgbb(data.author_img);
      } else if (typeof data.author_img === "string") {
        authorImgUrl = data.author_img;
      }

      await updateDoc(doc(db, "books", id), {
        title_uz: data.title_uz,
        text_uz: data.text_uz,
        author: data.author,
        publisher: data.publisher || "",
        book_img: uploadedBookImgs,
        ...(authorImgUrl ? { author_img: authorImgUrl } : {}),
      });

      toast.success("Kitob muvaffaqiyatli yangilandi");
      reset({
        author: "",
        book_img: [],
        publisher: "",
        text_uz: "",
        title_uz: "",
      });
      setSelectedImages([]);
    } catch (error) {
      console.error("Update book error:", error);
      toast.error("Kitobni yangilashda xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  const editBooks = useCallback(
    async (id: string) => {
      try {
        const docSnap = await getDoc(doc(db, "books", id));
        if (docSnap.exists()) {
          const bookData = docSnap.data();
          setSelectedImages(bookData.book_img || []);
          setValue("author", bookData.author || "");
          setValue("author_img", bookData.author_img || null);
          setValue("book_img", bookData.book_img || []);
          setValue("publisher", bookData.publisher || "");
          setValue("text_uz", bookData.text_uz || "");
          setValue("title_uz", bookData.title_uz || "");
        }
      } catch (error) {
        console.error("Get book error:", error);
        toast.error("Kitob ma'lumotlarini olishda xatolik");
      }
    },
    [setValue],
  );

  useEffect(() => {
    editBooks(id);
  }, [editBooks, id]);

  const handleFileChange1 = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;

    if (files) {
      const fileArray = Array.from(files); // Convert FileList to Array
      setSelectedImages((prevImages) => [...prevImages, ...fileArray]); // Append new files
      setValue("book_img", [...selectedImages, ...fileArray]); // Faqat birinchi faylni saqlash
    }
  };

  const getImageSrc = (item: string | File): string => {
    if (typeof item === "string") {
      return item; // URL formatidagi rasm
    }
    return URL.createObjectURL(item); // File obyektini blob URL formatiga o'zgartirish
  };
  const handleRemoveImage = (index: number) => {
    const newImages = selectedImages.filter(
      (_, imgIndex) => imgIndex !== index,
    ); // Tanlangan indexni o‘chirib tashlash
    setSelectedImages(newImages); // Yangilangan massivni holatda saqlash
    setValue("book_img", newImages); // Faqat birinchi faylni saqlash
  };
  return (
    <div>
      <div>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-10">
          <Controller
            name="title_uz"
            control={control}
            rules={{ required: "Kitobning nomini kiriting" }}
            render={({ field }) => (
              <Input
                {...field}
                value={field.value ?? ""}
                label={"Kitobning nomi"}
                size="sm"
                isInvalid={Boolean(errors.title_uz?.message)}
                isRequired
                errorMessage={errors.title_uz?.message as string}
              />
            )}
          />
          <Controller
            name="text_uz"
            control={control}
            rules={{ required: "Kitob haqida yozing" }}
            render={({ field }) => (
              <Input
                {...field}
                label={"Kitob haqida"}
                size="sm"
                isInvalid={Boolean(errors.text_uz?.message)}
                isRequired
                value={field.value ?? ""}
                className="mt-6"
                errorMessage={errors.text_uz?.message as string}
              />
            )}
          />
          <Controller
            name="author"
            control={control}
            rules={{ required: "Kitob muallifini yozing" }}
            render={({ field }) => (
              <Input
                {...field}
                label={"Kitob muallifi"}
                size="sm"
                value={field.value ?? ""}
                isInvalid={Boolean(errors.author?.message)}
                isRequired
                className="mt-6"
                errorMessage={errors.author?.message as string}
              />
            )}
          />

          <input
            id="img1"
            type="file"
            accept="image/*"
            {...register("book_img")}
            className="hidden"
            onChange={handleFileChange1}
          />
          {selectedImages?.map((item, index) => (
            <div
              key={`${typeof item === "string" ? item : item.name}-${index}`}
              className="flex items-center gap-8 my-2"
            >
              <Image
                src={`${getImageSrc(item)}`}
                alt={`Kitob rasmi ${index + 1}`}
                className="w-[200px] h-[150px] object-cover"
              />
              <Button
                color="danger"
                onPress={() => handleRemoveImage(index)}
                aria-label={`Kitob rasmini o'chirish ${index + 1}`}
              >
                <FaTrash />
              </Button>
            </div>
          ))}
          <label htmlFor="img1" className=" cursor-pointer flex justify-center">
            <FaPlus size={60} className="border-2 border-black rounded-md" />
          </label>

          <Button
            color="primary"
            isLoading={loading}
            type="submit"
            className="mt-10 w-full"
          >
            Tahrirlash
          </Button>
        </form>
      </div>
    </div>
  );
};

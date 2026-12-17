import { FC, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../../../../firebase";
import { uploadImageToImgbb } from "../../../../utils/imgbb";
import toast from "react-hot-toast";
import { Button, Image, Input } from "@nextui-org/react";
import { FaTrash } from "react-icons/fa";

type TGetId = {
  id: string;
};

interface FormData {
  image: File | null;
  title_uz: string;
  text_uz: string;
}

export const EditPosts: FC<TGetId> = ({ id }) => {
  const {
    handleSubmit,
    control,
    reset,
    register,
    setValue,
    formState: { errors },
  } = useForm<FormData>();

  const [loading, setLoading] = useState<boolean>(false);
  const [selectedImages, setSelectedImages] = useState<File | null>(null);
  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      let imageUrl: string | undefined;
      if (selectedImages instanceof File) {
        imageUrl = await uploadImageToImgbb(selectedImages);
      } else if (typeof selectedImages === "string") {
        imageUrl = selectedImages;
      }

      await updateDoc(doc(db, "posts", id), {
        title_uz: data.title_uz,
        text_uz: data.text_uz,
        ...(imageUrl !== undefined ? { image: imageUrl } : {}),
      });

      toast.success("Post muvaffaqiyatli o'zgartirildi");
      reset({
        image: null,
        text_uz: "",
        title_uz: "",
      });
      setSelectedImages(null);
    } catch (error) {
      console.error("Update post error:", error);
      toast.error("Postni yangilashda xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  const editBooks = async (id: string) => {
    try {
      const docSnap = await getDoc(doc(db, "posts", id));
      if (docSnap.exists()) {
        const postData = docSnap.data();
        setSelectedImages(postData.image || null);
        setValue("image", postData.image || null);
        setValue("text_uz", postData.text_uz || "");
        setValue("title_uz", postData.title_uz || "");
      }
    } catch (error) {
      console.error("Get post error:", error);
      toast.error("Post ma'lumotlarini olishda xatolik");
    }
  };

  useEffect(() => {
    editBooks(id);
  }, [id]);

  const handleFileChange1 = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      // Convert FileList to Array
      setSelectedImages(files[0]); // Append new files
      setValue("image", files[0]); // Update react-hook-form
    }
  };

  const getImageSrc = (item: string | File): string => {
    if (typeof item === "string") {
      return item; // URL formatidagi rasm
    }
    return URL.createObjectURL(item); // File obyektini blob URL formatiga o'zgartirish
  };
  const handleRemoveImage = () => {
    setSelectedImages(null); // Yangilangan massivni holatda saqlash
    setValue("image", null); // Faqat birinchi faylni saqlash
  };
  return (
    <div>
      <div>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-10">
          <Controller
            name="title_uz"
            control={control}
            rules={{ required: "Postning nomini kiriting" }}
            render={({ field }) => (
              <Input
                {...field}
                label={"Post nomi"}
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
            rules={{ required: "Post haqida yozing" }}
            render={({ field }) => (
              <Input
                {...field}
                label={"Post haqida"}
                size="sm"
                isInvalid={Boolean(errors.text_uz?.message)}
                isRequired
                className="mt-6"
                errorMessage={errors.text_uz?.message as string}
              />
            )}
          />

          <label htmlFor="img1" className="block mt-3">
            Postning rasmini kiriting
          </label>
          <input
            type="file"
            accept="image/*"
            id="img1"
            {...register("image")}
            onChange={handleFileChange1}
          />

          <div className="flex items-center gap-3 mt-4">
            {selectedImages && (
              <>
                <Image
                  src={`${getImageSrc(selectedImages)}`}
                  className="w-[200px] h-[150px] object-cover"
                />
                <Button color="danger" onPress={() => handleRemoveImage()}>
                  <FaTrash />
                </Button>
              </>
            )}
          </div>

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

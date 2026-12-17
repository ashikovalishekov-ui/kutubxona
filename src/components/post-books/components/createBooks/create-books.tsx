import { Button, Image, Input } from "@nextui-org/react";
import { addDoc, collection } from "firebase/firestore";
import { db } from "../../../../firebase";
import { uploadImageToImgbb } from "../../../../utils/imgbb";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import toast, { Toaster } from "react-hot-toast";
import { FaTrash } from "react-icons/fa";

interface FormData {
  book_img: File[] | null;
  title_uz: string;
  text_uz: string;
  author: string;
}
export const CreateBooks = () => {
  const {
    handleSubmit,
    control,
    reset,
    register,
    setValue,
    formState: { errors },
  } = useForm<FormData>();

  const [loading, setLoading] = useState<boolean>(false);

  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const uploadedUrls = await Promise.all(
        selectedImages.map((file) => uploadImageToImgbb(file)),
      );

      await addDoc(collection(db, "books"), {
        title_uz: data.title_uz,
        text_uz: data.text_uz,
        author: data.author,
        book_img: uploadedUrls,
        createdAt: new Date().toISOString(),
      });

      toast.success("Kitob muvaffaqiyatli qo'shildi");
      reset({
        author: "",
        book_img: [],
        text_uz: "",
        title_uz: "",
      });
      setSelectedImages([]);
    } catch (error) {
      console.error("Create book error:", error);
      toast.error("Kitob qo'shishda xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const fileArray = Array.from(files); // Convert FileList to Array
      setSelectedImages((prevImages) => [...prevImages, ...fileArray]); // Append new files
      setValue("book_img", [...selectedImages, ...fileArray]); // Update react-hook-form
    }
  };
  const handleRemoveImage = (index: number) => {
    const updatedImages = selectedImages.filter((_, i) => i !== index);
    setSelectedImages(updatedImages);
    setValue("book_img", updatedImages);
  };

  return (
    <div>
      <Toaster />
      <form onSubmit={handleSubmit(onSubmit)} className="mt-10">
        <Controller
          name="title_uz"
          control={control}
          rules={{ required: "Kitobning nomini kiriting" }}
          render={({ field }) => (
            <Input
              {...field}
              label={"Kitobning nomi"}
              size="sm"
              isInvalid={Boolean(errors.title_uz?.message)}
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
              isInvalid={Boolean(errors.author?.message)}
              className="mt-6"
              errorMessage={errors.author?.message as string}
            />
          )}
        />

        <label htmlFor="img1" className="block mb-3">
          Kitobning rasmlarini kiriting
        </label>
        <input
          type="file"
          accept="image/*"
          id="img1"
          multiple
          {...register("book_img")}
          onChange={handleFileChange}
        />
        {selectedImages.map((img, index) => (
          <div key={index} className="flex items-center justify-between">
            <p>{img.name}</p>
            <Image
              src={URL.createObjectURL(img) || ""}
              alt="Selected"
              style={{ width: "100px", height: "100px" }}
            />

            <Button color="danger" onClick={() => handleRemoveImage(index)}>
              <FaTrash />
            </Button>
          </div>
        ))}

        <Button
          color="primary"
          isLoading={loading}
          type="submit"
          className="mt-10 w-full max-lg:mb-5"
        >
          Yuborish
        </Button>
      </form>
    </div>
  );
};

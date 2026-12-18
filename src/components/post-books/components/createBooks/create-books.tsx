import { Button, Image, Input } from "@nextui-org/react";
import { addDoc, collection } from "firebase/firestore";
import { db } from "../../../../firebase";
import { uploadImageToImgbb } from "../../../../utils/imgbb";
import { useEffect, useState } from "react";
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
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      book_img: [],
      title_uz: "",
      text_uz: "",
      author: "",
    },
  });

  const [loading, setLoading] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  useEffect(() => {
    const urls = selectedImages.map((file) => URL.createObjectURL(file));
    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedImages]);

  const onSubmit = async (data: FormData) => {
    if (selectedImages.length === 0) {
      toast.error("Kamida bitta kitob rasmini tanlang");
      return;
    }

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

      reset();
      setSelectedImages([]);
    } catch (error) {
      console.error("Create book error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Kitob qo'shishda xatolik yuz berdi",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);

    if (files.length > 0) {
      const updatedImages = [...selectedImages, ...files];
      setSelectedImages(updatedImages);

      setValue("book_img", updatedImages, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }

    e.target.value = "";
  };

  const handleRemoveImage = (index: number) => {
    const updatedImages = selectedImages.filter((_, i) => i !== index);

    setSelectedImages(updatedImages);

    setValue("book_img", updatedImages, {
      shouldDirty: true,
      shouldValidate: true,
    });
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
              aria-label="Kitobning nomi"
              label="Kitobning nomi"
              size="sm"
              isInvalid={Boolean(errors.title_uz)}
              errorMessage={errors.title_uz?.message}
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
              aria-label="Kitob haqida"
              label="Kitob haqida"
              size="sm"
              isInvalid={Boolean(errors.text_uz)}
              className="mt-6"
              errorMessage={errors.text_uz?.message}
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
              aria-label="Kitob muallifi"
              label="Kitob muallifi"
              size="sm"
              isInvalid={Boolean(errors.author)}
              className="mt-6"
              errorMessage={errors.author?.message}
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
          onChange={handleFileChange}
        />

        {selectedImages.map((img, index) => (
          <div
            key={`${img.name}-${index}`}
            className="flex items-center justify-between"
          >
            <p>{img.name}</p>

            <Image
              src={previewUrls[index] ?? ""}
              alt={`Tanlangan kitob rasmi ${index + 1}`}
              style={{ width: "100px", height: "100px" }}
            />

            <Button
              type="button"
              color="danger"
              onPress={() => handleRemoveImage(index)}
              aria-label="Rasmni o'chirish"
            >
              <FaTrash />
            </Button>
          </div>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="mt-10 w-full max-lg:mb-5 rounded-lg bg-blue-600 py-3 text-white disabled:opacity-50"
        >
          {loading ? "Yuklanmoqda..." : "Yuborish"}
        </button>
      </form>
    </div>
  );
};

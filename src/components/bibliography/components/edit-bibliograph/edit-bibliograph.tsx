import { FC, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../../../firebase";
import { uploadPdfToStorage } from "../../../../utils/firebase-storage";
import { uploadImageToImgbb } from "../../../../utils/imgbb";
import toast from "react-hot-toast";
import { Input } from "@nextui-org/react";

interface FormData {
  title: string;
  id: string;
  file: File | null;
  link: string;
}

interface BibliographyItem {
  id: string;
  title: string;
  file: string | File | null;
  link: string;
  image?: string | null;
}

type TForm = {
  id: BibliographyItem;
};

export const EditBibliograph: FC<TForm> = ({ id }) => {
  const {
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      title: id.title ?? "",
      id: id.id ?? "",
      file: null,
      link: id.link ?? "",
    },
  });

  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);

  useEffect(() => {
    reset({
      title: id.title ?? "",
      id: id.id ?? "",
      file: null,
      link: id.link ?? "",
    });
    setSelectedFile(null);
    setSelectedImage(null);
  }, [id, reset]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;

    if (
      file &&
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      toast.error("Faqat PDF fayl tanlang");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
    setValue("file", file, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const image = e.target.files?.[0] ?? null;

    if (image && !image.type.startsWith("image/")) {
      toast.error("Faqat rasm faylini tanlang");
      e.target.value = "";
      return;
    }

    setSelectedImage(image);
  };

  const onSubmit = async (data: FormData) => {
    setLoading(true);

    try {
      let fileUrl = typeof id.file === "string" ? id.file : "";

      if (selectedFile) {
        fileUrl = await uploadPdfToStorage(selectedFile);
      } else if (fileUrl === id.link) {
        fileUrl = "";
      }
      const imageUrl = selectedImage
        ? await uploadImageToImgbb(selectedImage)
        : (id.image ?? "");

      await updateDoc(doc(db, "bibliography", data.id), {
        title: data.title,
        link: data.link.trim(),
        file: fileUrl,
        image: imageUrl,
        updateAt: new Date().toISOString(),
      });

      toast.success("Bibliografiya muvaffaqiyatli yangilandi");

      reset({
        title: data.title,
        id: data.id,
        file: null,
        link: data.link,
      });

      setSelectedFile(null);
      setSelectedImage(null);
    } catch (error) {
      console.error("Update bibliography error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Yangilashda xatolik yuz berdi",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-10">
        <Controller
          name="title"
          control={control}
          rules={{ required: "Bibliografiya nomini kiriting" }}
          render={({ field }) => (
            <Input
              {...field}
              aria-label="Bibliografiya nomi"
              label="Bibliografiya nomi"
              size="sm"
              isInvalid={Boolean(errors.title)}
              isRequired
              errorMessage={errors.title?.message}
            />
          )}
        />

        <Controller
          name="link"
          control={control}
          rules={{
            required: "Google Drive yoki PDF havolasini kiriting",
            validate: (value) => {
              try {
                const url = new URL(value);
                return (
                  ["http:", "https:"].includes(url.protocol) ||
                  "Havola http:// yoki https:// bilan boshlanishi kerak"
                );
              } catch {
                return "To‘g‘ri havola kiriting";
              }
            },
          }}
          render={({ field }) => (
            <Input
              {...field}
              aria-label="Google Drive yoki PDF havolasi"
              label="Google Drive yoki PDF havolasi"
              size="sm"
              isInvalid={Boolean(errors.link)}
              isRequired
              className="mt-6"
              errorMessage={errors.link?.message}
            />
          )}
        />

        <label htmlFor="bibliography-pdf" className="block mt-3">
          Yangi PDF fayl (ixtiyoriy — havola orqali ochish uchun bo‘sh
          qoldiring)
        </label>

        <input
          type="file"
          accept="application/pdf,.pdf"
          id="bibliography-pdf"
          aria-label="Yangi bibliografiya PDF fayli"
          onChange={handleFileChange}
        />

        <p className="mt-2 text-sm">
          {selectedFile
            ? `Yangi fayl: ${selectedFile.name}`
            : `Joriy fayl: ${id.file ? "Yuklangan PDF mavjud" : "Fayl mavjud emas"}`}
        </p>

        <label htmlFor="bibliography-image-edit" className="block mt-4">
          Yangi muqova yoki bibliografiya rasmi (ixtiyoriy)
        </label>
        <input
          type="file"
          accept="image/*"
          id="bibliography-image-edit"
          aria-label="Yangi bibliografiya rasmi"
          onChange={handleImageChange}
        />
        {selectedImage ? (
          <p className="mt-2 text-sm">Tanlangan rasm: {selectedImage.name}</p>
        ) : id.image ? (
          <img
            src={id.image}
            alt="Joriy bibliografiya rasmi"
            className="mt-2 h-24 w-24 rounded object-cover"
          />
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="mt-10 w-full rounded-lg bg-blue-600 py-3 text-white disabled:opacity-50"
        >
          {loading ? "Yangilanmoqda..." : "Tahrirlash"}
        </button>
      </form>
    </div>
  );
};

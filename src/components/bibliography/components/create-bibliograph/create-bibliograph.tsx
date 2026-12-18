import { Input } from "@nextui-org/react";
import { addDoc, collection } from "firebase/firestore";
import { db } from "../../../../firebase";
import { uploadPdfToStorage } from "../../../../utils/firebase-storage";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import toast, { Toaster } from "react-hot-toast";

interface FormData {
  title: string;
  file: File | null;
  link: string;
}

export const CreateBibliograph = () => {
  const {
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      title: "",
      file: null,
      link: "",
    },
  });

  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const onSubmit = async (data: FormData) => {
    setLoading(true);

    try {
      const fileUrl = selectedFile
        ? await uploadPdfToStorage(selectedFile)
        : data.link.trim();

      await addDoc(collection(db, "bibliography"), {
        title: data.title,
        link: data.link.trim(),
        file: fileUrl,
        updateAt: new Date().toISOString(),
      });

      toast.success("Bibliografiya muvaffaqiyatli qo'shildi");

      reset();
      setSelectedFile(null);
    } catch (error) {
      console.error("Create bibliography error:", error);
      toast.error(
        error instanceof Error ? error.message : "Qo'shishda xatolik yuz berdi",
      );
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <div>
      <Toaster />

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

        <label htmlFor="img1" className="block mt-3">
          PDF fayl (ixtiyoriy — havola orqali ochish uchun bo‘sh qoldiring)
        </label>

        <input
          type="file"
          accept="application/pdf,.pdf"
          id="img1"
          aria-label="Bibliografiya PDF fayli"
          onChange={handleFileChange}
        />

        {selectedFile && (
          <p className="mt-2 text-sm">Tanlangan fayl: {selectedFile.name}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-10 w-full rounded-lg bg-blue-600 py-3 text-white disabled:opacity-50"
        >
          {loading ? "Yuklanmoqda..." : "Yuborish"}
        </button>
      </form>
    </div>
  );
};

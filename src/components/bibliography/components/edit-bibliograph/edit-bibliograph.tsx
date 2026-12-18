import { FC, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { doc, updateDoc } from "firebase/firestore";
import { getDownloadURL, getStorage, ref, uploadBytes } from "firebase/storage";
import { db } from "../../../../firebase";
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

  useEffect(() => {
    reset({
      title: id.title ?? "",
      id: id.id ?? "",
      file: null,
      link: id.link ?? "",
    });
    setSelectedFile(null);
  }, [id, reset]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;

    if (file && file.type !== "application/pdf") {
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

  const onSubmit = async (data: FormData) => {
    setLoading(true);

    try {
      let fileUrl = typeof id.file === "string" ? id.file : "";

      if (selectedFile) {
        const storage = getStorage();
        const filePath = `bibliography/${Date.now()}_${selectedFile.name}`;
        const storageRef = ref(storage, filePath);

        const uploadResult = await uploadBytes(storageRef, selectedFile, {
          contentType: "application/pdf",
        });

        fileUrl = await getDownloadURL(uploadResult.ref);
      }

      await updateDoc(doc(db, "bibliography", data.id), {
        title: data.title,
        link: data.link,
        file: fileUrl,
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
          rules={{ required: "Bibliografiya linkini yozing" }}
          render={({ field }) => (
            <Input
              {...field}
              aria-label="Bibliografiya linki"
              label="Bibliografiya link"
              size="sm"
              isInvalid={Boolean(errors.link)}
              isRequired
              className="mt-6"
              errorMessage={errors.link?.message}
            />
          )}
        />

        <label htmlFor="bibliography-pdf" className="block mt-3">
          Bibliografiya PDF faylini tanlang
        </label>

        <input
          type="file"
          accept="application/pdf"
          id="bibliography-pdf"
          aria-label="Yangi bibliografiya PDF fayli"
          onChange={handleFileChange}
        />

        <p className="mt-2 text-sm">
          {selectedFile
            ? `Yangi fayl: ${selectedFile.name}`
            : `Joriy fayl: ${id.file ? "Yuklangan PDF mavjud" : "Fayl mavjud emas"}`}
        </p>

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

import { Button, Input } from "@nextui-org/react";
import { Controller, useForm } from "react-hook-form";
import { useState } from "react";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from "firebase/auth";
import { auth } from "../../firebase";
import { toast } from "react-hot-toast";

interface FormData {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const ChangePassword = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const {
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error("Yangi parol va tasdiqlash paroli mos kelmadi!");
      return;
    }

    const user = auth.currentUser;
    if (!user || !user.email) {
      toast.error("Foydalanuvchi topilmadi!");
      return;
    }

    setLoading(true);
    try {
      const credential = EmailAuthProvider.credential(
        user.email,
        data.oldPassword,
      );
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, data.newPassword);
      toast.success("Parol muvaffaqiyatli yangilandi!");
      reset({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      console.error("Password change error:", error);
      toast.error("Parolni o'zgartirishda xatolik yuz berdi!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-full">
      <h1 className="text-[8vw] md:text-[40px] font-bold">
        Parolni o'zgartirish
      </h1>
      <form onSubmit={handleSubmit(onSubmit)} className="w-full px-4 md:px-0">
        <div className="flex flex-col justify-center mt-4">
          <Controller
            name="oldPassword"
            control={control}
            rules={{ required: "Eski Parolingizni kiriting!" }}
            render={({ field }) => (
              <Input
                {...field}
                label={"Old Password"}
                type="password"
                size="sm"
                isInvalid={Boolean(errors.oldPassword?.message)}
                className="m-2 w-full md:max-w-full"
                errorMessage={errors.oldPassword?.message as string}
              />
            )}
          />
          <Controller
            name="newPassword"
            control={control}
            rules={{ required: "Yangi Parolingizni kiriting!" }}
            render={({ field }) => (
              <Input
                {...field}
                label={"New Password"}
                size="sm"
                type="password"
                isInvalid={Boolean(errors.newPassword?.message)}
                className="m-2 w-full md:max-w-full"
                errorMessage={errors.newPassword?.message as string}
              />
            )}
          />
          <Controller
            name="confirmPassword"
            control={control}
            rules={{
              required: "Parolni tasdiqlang!",
            }}
            render={({ field }) => (
              <Input
                {...field}
                label="Confirm Password"
                size="sm"
                type="password"
                isInvalid={Boolean(errors.confirmPassword?.message)}
                errorMessage={errors.confirmPassword?.message as string}
                className="m-2 w-full md:max-w-full"
              />
            )}
          />
          <Button
            type="submit"
            className="mt-6 text-white bg-[#000] w-full md:max-w-full"
            color="warning"
            isLoading={loading}
          >
            O'zgartirish
          </Button>
        </div>
      </form>
    </div>
  );
};

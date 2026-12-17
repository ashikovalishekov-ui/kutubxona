import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "../../firebase";
import toast from "react-hot-toast";
import { useCallback, useEffect, useState } from "react";
import { FaRegEye, FaUser } from "react-icons/fa";
import {
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@nextui-org/react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface TUser {
  name: string;
  email: string;
  phone: string;
  createdAt: string;
}

interface ChartData {
  Oy: string;
  Tomoshabinlar: number;
  Postlar: number;
}

export const AdminDashboard = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [data, setData] = useState<ChartData[]>([]);
  const [users, setUsers] = useState<TUser[]>([]);

  const fetchAnswers = useCallback(async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const posts = snapshot.docs.map((doc) => doc.data()) as {
        createdAt: string;
        view_count: string | number;
      }[];

      setData(
        posts.reduceRight(
          (
            a: ChartData[],
            c: { createdAt: string; view_count: string | number },
          ) => {
            const Oy = (c.createdAt || "").slice(0, 7).replace("-", " ");
            const i = a.find((Postlar) => Postlar.Oy === Oy);
            if (i) {
              i.Tomoshabinlar += +(c.view_count || 0);
              i.Postlar++;
            } else
              a.push({ Oy, Tomoshabinlar: +(c.view_count || 0), Postlar: 1 });
            return a;
          },
          [],
        ),
      );
    } catch (error) {
      console.error("Firestore Error:", error);
      toast.error("Xatolik yuz berdi. Iltimos, qayta urinib ko'ring.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const snapshot = await getDocs(collection(db, "contacts"));
      const contacts = snapshot.docs.map((doc) => doc.data()) as TUser[];
      setUsers(
        contacts.reduce((acc: TUser[], cur: TUser) => {
          if (
            !acc.find(
              (user) => user.email === cur.email || user.phone === cur.phone,
            )
          ) {
            acc.push(cur);
          }
          return acc;
        }, []),
      );
    } catch (error) {
      console.error("Firestore Error:", error);
      toast.error("Xatolik yuz berdi. Iltimos, qayta urinib ko'ring.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnswers();
    fetchUsers();
  }, []);
  // const user = useGetUser();
  return (
    <div className="min-h-screen bg-gray-100 p-6 font-sans rounded-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white shadow rounded-lg p-6 flex items-center justify-between">
          <div>
            <div className="text-gray-500 text-sm">Jami Ko'rishlar</div>
            <div className="text-2xl font-bold">
              {data.reduce((a: number, c: ChartData) => a + c.Tomoshabinlar, 0)}
            </div>
          </div>
          <div className="text-4xl">
            <FaRegEye size={30} />
          </div>
        </div>
        <div className="bg-white shadow rounded-lg p-6 flex items-center justify-between">
          <div>
            <div className="text-gray-500 text-sm">Jami Foydalanuvchilar</div>
            <div className="text-2xl font-bold">
              {" "}
              {data.reduce((a: number, c: ChartData) => a + c.Tomoshabinlar, 0)}
            </div>
          </div>
          <div className="text-4xl">
            <FaUser size={30} />
          </div>
        </div>
      </div>
      <div className="bg-white shadow rounded-lg p-6">
        {loading ? (
          <Spinner className="w-full" />
        ) : (
          <>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="Oy" />
                <YAxis />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="Postlar"
                  stroke="#8884d8"
                  fill="#8884d8"
                />
                <Area
                  type="monotone"
                  dataKey="Tomoshabinlar"
                  stroke="#82ca9d"
                  fill="#82ca9d"
                />
              </AreaChart>
            </ResponsiveContainer>
            <Table className="w-full mt-6">
              <TableHeader className="w-full">
                <TableColumn>
                  <strong>#</strong>
                </TableColumn>
                <TableColumn>
                  <strong>F.I.SH</strong>
                </TableColumn>
                <TableColumn>
                  <strong>Email</strong>
                </TableColumn>
                <TableColumn>
                  <strong>Telefon raqami</strong>
                </TableColumn>
              </TableHeader>
              <TableBody className="w-full">
                {!users.length ? (
                  <TableRow>
                    <TableCell> </TableCell>
                    <TableCell>
                      <h1 className="text-end">Ma'lumotlar topilmadi</h1>
                    </TableCell>
                    <TableCell> </TableCell>
                    <TableCell> </TableCell>
                  </TableRow>
                ) : (
                  users.map((row: TUser, index) => (
                    <TableRow key={index} className="w-full">
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>
                        <h1>{row.name}</h1>
                      </TableCell>
                      <TableCell>
                        <h1>{row.email}</h1>
                      </TableCell>
                      <TableCell>
                        <h1>{row.phone}</h1>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </>
        )}
      </div>
    </div>
  );
};

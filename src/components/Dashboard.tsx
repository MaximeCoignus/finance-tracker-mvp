// pages/index.tsx
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/utils/firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc
} from "firebase/firestore";

export default function Dashboard() {
  const now = new Date();
  const getCurrentMonth = () => {
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  };
  const getCurrentDay = () => {
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
  }

  const { user } = useAuth();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [expenses, setExpenses] = useState<any[]>([]);
  const [filteredExpenses, setFilteredExpenses] = useState<any[]>([]);
  const [monthFilter, setMonthFilter] = useState(getCurrentMonth());
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [editData, setEditData] = useState({
    id: "",
    name: "",
    amount: "",
    date: "",
  });


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    await addDoc(collection(db, "users", user.uid, "expenses"), {
      name,
      amount: parseFloat(amount),
      date: new Date(date).toISOString().split("T")[0],
    });

    setName("");
    setAmount("");
    setDate("");
    fetchExpenses();
  };

  const fetchExpenses = async () => {
    if (!user) return;
    const snapshot = await getDocs(collection(db, "users", user.uid, "expenses"));
    const data = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as any[];

    data.sort((a, b) => new Date(a.date).valueOf() - new Date(b.date).valueOf());

    setExpenses(data);
    filterExpenses(data, monthFilter);
  };

  const filterExpenses = (all: any[], month: string) => {
    if (!month) {
      setFilteredExpenses(all);
      return;
    }

    const [year, mon] = month.split("-");
    const filtered = all.filter((e) => {
      const d = e.date
      return (
        d.split("-")[0] === year && d.split("-")[1] === mon
      );
    });

    setFilteredExpenses(filtered);
  };

  const deleteExpense = async (expenseId: string) => {
    if (!user) return;
    const ref = doc(db, "users", user.uid, "expenses", expenseId);
    await deleteDoc(ref);

    fetchExpenses();
  };

  const openEditModal = (expense: any) => {
    setEditData({
      id: expense.id,
      name: expense.name,
      amount: expense.amount,
      date: expense.date,
    });
    setEditModalOpen(true);
  };

  const handleEditSubmit = async () => {
    if (!user) return;

    const { id, name, amount, date } = editData;
    const ref = doc(db, "users", user.uid, "expenses", id);

    await updateDoc(ref, {
      name,
      amount: parseFloat(amount),
      date: new Date(date).toISOString().split("T")[0],
    });

    setEditModalOpen(false);
    fetchExpenses(); // Re-fetch from Firestore if needed
  };

  useEffect(() => {
    if (user) fetchExpenses();
  }, [user]);

  useEffect(() => {
    filterExpenses(expenses, monthFilter);
  }, [monthFilter]);

  const total = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  return (
    <div className="max-w-xl mx-auto p-6 mt-10 bg-white shadow rounded-xl">
      <h1 className="text-2xl font-semibold text-center mb-6">Expense Tracker</h1>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Expense Name"
          className="w-full p-2 border rounded"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="Amount (e.g. 100)"
          className="w-full p-2 border rounded"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <input
          type="date"
          className="w-full p-2 border rounded"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          max={getCurrentDay()}
          required
        />
        <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded">
          Add Expense
        </button>
      </form>

      {/* Month Filter */}
      <div className="mt-6">
        <label className="block font-medium mb-1">Filter by Month</label>
        <input
          type="month"
          className="w-full p-2 border rounded"
          max={getCurrentMonth()}
          value={monthFilter}
          onChange={(e) => setMonthFilter(e.target.value)}
        />
      </div>

      {/* Expense List */}
      <div className="mt-8">
        <h2 className="text-xl font-medium mb-2">Your Expenses</h2>
        {filteredExpenses.length === 0 ? (
          <p>No expenses found for selected month.</p>
        ) : (
          <ul className="space-y-2">
            {filteredExpenses.map((exp: any) => (
              <li
                key={exp.id}
                className="border p-3 rounded flex justify-between items-center"
              >
                <div>
                  <p className="font-medium">{exp.name}</p>
                  <p className="text-sm text-gray-600">
                    {exp.date}
                  </p>
                </div>
                <p className="font-semibold">${exp.amount.toFixed(2)}</p>
                <div className="space-x-2">
                  <button
                    className="bg-yellow-400 px-2 py-1 rounded text-white"
                    onClick={() => openEditModal(exp)}
                  >
                    Edit
                  </button>
                  <button
                    className="bg-red-500 px-2 py-1 rounded text-white"
                    onClick={() => deleteExpense(exp.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Total */}
        {filteredExpenses.length > 0 && (
          <div className="mt-4 text-right font-bold">
            Total: ${total.toFixed(2)}
          </div>
        )}
      </div>

      {isEditModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md space-y-4 shadow-xl">
            <h2 className="text-xl font-bold">Edit Expense</h2>
            <input
              type="text"
              value={editData.name}
              onChange={(e) => setEditData({ ...editData, name: e.target.value })}
              placeholder="Expense name"
              className="w-full border rounded px-3 py-2"
            />
            <input
              type="number"
              value={editData.amount}
              onChange={(e) => setEditData({ ...editData, amount: e.target.value })}
              placeholder="Amount"
              className="w-full border rounded px-3 py-2"
            />
            <input
              type="date"
              value={editData.date}
              onChange={(e) => setEditData({ ...editData, date: e.target.value })}
              max={getCurrentDay()}
              className="w-full border rounded px-3 py-2"
            />

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setEditModalOpen(false)}
                className="px-4 py-2 bg-gray-300 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleEditSubmit}
                className="px-4 py-2 bg-blue-600 text-white rounded"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import AppLayout from "@/components/layout/AppLayout";
import { useEffect, useState } from "react";
import { Save, CheckCircle, XCircle } from "lucide-react";

export default function MarkAttendance() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendanceState, setAttendanceState] = useState<Record<string, "PRESENT" | "ABSENT">>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/students")
      .then((res) => res.json())
      .then((data) => {
        if (data.students) {
          setStudents(data.students);
          const initial: Record<string, "PRESENT" | "ABSENT"> = {};
          // Default all to ABSENT to force explicitly marking present
          data.students.forEach((s: any) => {
            initial[s._id] = "ABSENT";
          });
          setAttendanceState(initial);
        }
        setLoading(false);
      });
  }, []);

  const toggleStatus = (id: string, status: "PRESENT" | "ABSENT") => {
    setAttendanceState(prev => ({ ...prev, [id]: status }));
  };

  const handleSave = async () => {
    if (!subject) {
      alert("Please enter a subject name.");
      return;
    }

    const payload = Object.keys(attendanceState).map(id => ({
      student_id: id,
      status: attendanceState[id]
    }));

    setSaving(true);
    try {
      const res = await fetch("/api/attendance/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, date, attendanceData: payload }),
      });
      const data = await res.json();
      if (res.ok) {
        alert("Attendance marked successfully! Policies applied.");
      } else {
        alert(data.error || "Failed to mark attendance.");
      }
    } catch (e) {
      alert("Error saving attendance");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Mark Bulk Attendance</h2>
          <p className="mt-1 text-sm text-gray-500">Record attendance for today. Defaulter calculations will trigger automatically.</p>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject / Class Name</label>
            <input 
              type="text" 
              placeholder="e.g. Data Structures 101"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500" 
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input 
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500" 
            />
          </div>
          <div>
            <button 
              onClick={handleSave} 
              disabled={saving || loading}
              className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition"
            >
              <Save className="w-4 h-4 mr-2" />
              {saving ? "Saving..." : "Submit Log"}
            </button>
          </div>
        </div>

        <div className="bg-white shadow-sm rounded-xl border border-gray-100 overflow-hidden">
           <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-gray-900 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-6 py-4">Student Name</th>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Fee Status</th>
                  <th className="px-6 py-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                   <tr><td colSpan={4} className="text-center py-8">Loading students...</td></tr>
                ) : students.map((s) => {
                   // Lock functionality UI
                   const isLocked = s.state === "RESTRICTED" || s.state === "PROVISIONAL";
                   
                   return (
                     <tr key={s._id} className={isLocked ? "bg-red-50" : "hover:bg-gray-50 transition"}>
                        <td className="px-6 py-4 font-medium text-gray-900">{s.name}</td>
                        <td className="px-6 py-4">{s.student_id}</td>
                        <td className="px-6 py-4">
                           {isLocked ? (
                             <span className="text-xs font-semibold text-red-600">LOCKED (Fees/State)</span>
                           ) : (
                             <span className="text-xs font-semibold text-green-600">CLEAR</span>
                           )}
                        </td>
                        <td className="px-6 py-4 text-center flex justify-center space-x-2">
                           <button 
                             disabled={isLocked}
                             onClick={() => toggleStatus(s._id, "PRESENT")}
                             className={`p-2 rounded-full transition ${attendanceState[s._id] === "PRESENT" ? "bg-green-100 text-green-600 ring-2 ring-green-600" : "bg-gray-100 text-gray-400 hover:bg-green-50"} ${isLocked && "opacity-50 cursor-not-allowed"}`}
                           >
                             <CheckCircle className="w-5 h-5" />
                           </button>
                           <button 
                             disabled={isLocked}
                             onClick={() => toggleStatus(s._id, "ABSENT")}
                             className={`p-2 rounded-full transition ${attendanceState[s._id] === "ABSENT" ? "bg-red-100 text-red-600 ring-2 ring-red-600" : "bg-gray-100 text-gray-400 hover:bg-red-50"} ${isLocked && "opacity-50 cursor-not-allowed"}`}
                           >
                             <XCircle className="w-5 h-5" />
                           </button>
                        </td>
                     </tr>
                   )
                })}
              </tbody>
           </table>
        </div>
      </div>
    </AppLayout>
  );
}

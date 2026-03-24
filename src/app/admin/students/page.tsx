"use client";

import AppLayout from "@/components/layout/AppLayout";
import { useEffect, useState } from "react";
import { Search, Plus, Filter } from "lucide-react";

export default function StudentManagement() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/students")
      .then((res) => res.json())
      .then((data) => {
        if (data.students) setStudents(data.students);
        setLoading(false);
      });
  }, []);

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.student_id.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusBadge = (state: string) => {
    switch (state) {
      case "ACTIVE": return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Active</span>;
      case "DEFAULTER": return <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">Defaulter</span>;
      case "PROVISIONAL": return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">Provisional</span>;
      case "ADMITTED": return <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">Admitted</span>;
      case "RESTRICTED": return <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">Restricted</span>;
      default: return <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">{state}</span>;
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div>
             <h2 className="text-xl font-bold text-gray-900">Student Directory</h2>
             <p className="text-sm text-gray-500">Manage student lifecycles and fee statuses.</p>
          </div>
          <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition">
             <Plus className="w-4 h-4 mr-2" />
             Add Student
          </button>
        </div>

        <div className="bg-white shadow-sm rounded-xl border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex gap-4">
            <div className="relative flex-1">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button className="flex items-center px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-gray-900 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Fee Paid (%)</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr><td colSpan={6} className="text-center py-8">Loading...</td></tr>
                ) : filteredStudents.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-8">No students found.</td></tr>
                ) : (
                  filteredStudents.map((student) => (
                    <tr key={student._id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 font-medium text-gray-900">{student.name}</td>
                      <td className="px-6 py-4">{student.student_id}</td>
                      <td className="px-6 py-4">{student.department}</td>
                      <td className="px-6 py-4">{getStatusBadge(student.state)}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <span className="mr-2 text-xs font-semibold">
                            {student.fees_total > 0 ? Math.round((student.fees_paid / student.fees_total) * 100) : 0}%
                          </span>
                          <div className="w-full bg-gray-200 rounded-full h-1.5 max-w-[4rem]">
                            <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${student.fees_total > 0 ? Math.round((student.fees_paid / student.fees_total) * 100) : 0}%` }}></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-blue-600 hover:text-blue-800 font-medium text-sm">Edit</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

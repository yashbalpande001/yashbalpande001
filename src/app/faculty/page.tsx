"use client";

import AppLayout from "@/components/layout/AppLayout";
import { useEffect, useState } from "react";
import { Users, BookOpen, Video, FileText, Send } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";

export default function FacultyDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  
  const [assignmentTitle, setAssignmentTitle] = useState("");
  const [virtualClassTitle, setVirtualClassTitle] = useState("");

  useEffect(() => {
    fetch("/api/analytics/dashboard")
      .then((res) => res.json())
      .then((json) => {
        setData(json.data);
        setLoading(false);
      });
  }, []);

  const createAssignment = async () => {
     await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: assignmentTitle,
          subject: "General Subject",
          deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 1 week
        })
     });
     alert("Assignment Published!");
     setAssignmentTitle("");
  };

  const createVirtualClass = async () => {
     await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: virtualClassTitle,
          subject: "General Subject",
          start_time: new Date(Date.now() + 24 * 60 * 60 * 1000), // tomorrow
          duration_minutes: 60
        })
     });
     alert("Virtual Class Scheduled! Meeting Link Generated.");
     setVirtualClassTitle("");
  };

  if (loading) return <AppLayout><div className="text-gray-500">Loading metrics...</div></AppLayout>;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Welcome, {user?.name}</h2>
          <p className="text-sm text-gray-500">Manage your classes, meetings, and assignments.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
              <Users className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Students in Department</p>
              <h3 className="text-2xl font-bold text-gray-900">{data?.totalStudents || 0}</h3>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
             <h3 className="text-lg font-medium text-gray-900 mb-2">Mark Attendance</h3>
             <p className="text-sm text-gray-500 mb-4">Record physical attendance blocks.</p>
             <Link href="/faculty/attendance" className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition">
               <BookOpen className="w-4 h-4 mr-2" />
               Log Attendance
             </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
           <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
             <div className="flex items-center mb-4">
               <FileText className="text-indigo-600 w-6 h-6 mr-2" />
               <h3 className="text-lg font-medium text-gray-900">Draft Assignment</h3>
             </div>
             <p className="text-sm text-gray-500 mb-4">Assignments contribute up to 10% to student's effective attendance score.</p>
             <div className="flex space-x-2">
               <input 
                 value={assignmentTitle} onChange={e => setAssignmentTitle(e.target.value)}
                 className="flex-1 px-3 py-2 border rounded-md" placeholder="Assignment Title" 
               />
               <button onClick={createAssignment} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">Publish</button>
             </div>
           </div>

           <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
             <div className="flex items-center mb-4">
               <Video className="text-emerald-600 w-6 h-6 mr-2" />
               <h3 className="text-lg font-medium text-gray-900">Virtual Class / Meeting</h3>
             </div>
             <p className="text-sm text-gray-500 mb-4">Generate instantaneous meeting links and schedule sessions seamlessly.</p>
             <div className="flex space-x-2">
               <input 
                 value={virtualClassTitle} onChange={e => setVirtualClassTitle(e.target.value)}
                 className="flex-1 px-3 py-2 border rounded-md" placeholder="Meeting Topic" 
               />
               <button onClick={createVirtualClass} className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700">Create Room</button>
             </div>
           </div>
        </div>

      </div>
    </AppLayout>
  );
}

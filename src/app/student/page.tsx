"use client";

import AppLayout from "@/components/layout/AppLayout";
import { useEffect, useState } from "react";
import { AlertTriangle, Info, CheckCircle, TrendingUp, Video, FileText } from "lucide-react";

export default function StudentDashboard() {
  const [data, setData] = useState<any>(null);
  const [classes, setClasses] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/analytics/predictions").then(res => res.json()),
      fetch("/api/classes").then(res => res.json()),
      fetch("/api/assignments").then(res => res.json())
    ]).then(([pred, cls, asg]) => {
       setData(pred.data);
       if (cls.classes) setClasses(cls.classes);
       if (asg.assignments) setAssignments(asg.assignments);
       setLoading(false);
    });
  }, []);

  if (loading) return <AppLayout><div className="text-gray-500">Loading your profile...</div></AppLayout>;
  if (!data) return <AppLayout><div className="text-red-500">Error loading data.</div></AppLayout>;

  const getRiskUI = (level: string) => {
    switch(level) {
      case "SAFE": return { color: "text-green-600", bg: "bg-green-100", icon: CheckCircle, label: "On Track" };
      case "WARNING": return { color: "text-yellow-600", bg: "bg-yellow-100", icon: Info, label: "Warning Zone" };
      case "RISK": return { color: "text-orange-600", bg: "bg-orange-100", icon: AlertTriangle, label: "At Risk" };
      case "CRITICAL": return { color: "text-red-600", bg: "bg-red-100", icon: AlertTriangle, label: "Defaulter (Critical)" };
      default: return { color: "text-gray-600", bg: "bg-gray-100", icon: Info, label: "Unknown" };
    }
  };

  const risk = getRiskUI(data.riskLevel);
  const RiskIcon = risk.icon;

  const submitAssignment = async (id: string) => {
     await fetch("/api/assignments/submit", {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({ assignment_id: id })
     });
     alert("Assignment Submitted!");
     window.location.reload();
  };

  return (
    <AppLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Your Attendance & Engagement</h2>
          <p className="text-sm text-gray-500">Track your standing against institutional policies.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Effective Attendance</h3>
            <div className={`text-4xl font-extrabold ${data.effectivePercentage >= 75 ? 'text-blue-600' : 'text-red-600'}`}>
              {data.effectivePercentage}%
            </div>
            {data.assignmentBoostApplied && (
               <span className="mt-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">+ Assignment Boost</span>
            )}
            <p className="mt-2 text-xs text-gray-400">Physical: {data.physicalPercentage}%</p>
          </div>

          <div className={`p-6 rounded-xl shadow-sm border flex flex-col items-center justify-center text-center ${risk.bg} border-transparent`}>
             <RiskIcon className={`w-12 h-12 mb-3 ${risk.color}`} />
             <h3 className={`text-lg font-bold ${risk.color}`}>{risk.label}</h3>
             <p className={`text-sm mt-1 opacity-80 ${risk.color}`}>Risk Level Rating</p>
          </div>

          <div className="md:col-span-2 bg-gradient-to-br from-indigo-500 to-blue-600 p-6 rounded-xl shadow-sm border border-indigo-400 text-white flex flex-col justify-center">
             <div className="flex items-center mb-4">
               <TrendingUp className="w-6 h-6 mr-2 opacity-80" />
               <h3 className="text-lg font-medium">Predictive Insight</h3>
             </div>
             {data.classesToReachTarget > 0 ? (
               <p className="text-sm">
                 You need to attend <span className="font-bold text-lg bg-white/20 px-2 rounded">{data.classesToReachTarget}</span> physical classes to reach the safe zone.
               </p>
             ) : (
               <p className="text-sm">
                 You are safe! You can afford to miss <span className="font-bold text-lg bg-white/20 px-2 rounded">{data.classesCanMiss}</span> classes.
               </p>
             )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
           <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
             <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center">
                <Video className="w-5 h-5 mr-2 text-blue-600" />
                <h3 className="font-bold text-gray-900">Live & Scheduled Classes</h3>
             </div>
             <div className="p-4 space-y-4">
                {classes.length === 0 ? <p className="text-sm text-gray-500 text-center py-4">No virtual classes scheduled.</p> : null}
                {classes.map(c => (
                   <div key={c._id} className="p-4 border border-gray-100 rounded-lg flex justify-between items-center hover:bg-gray-50">
                      <div>
                        <h4 className="font-semibold text-gray-900">{c.title}</h4>
                        <p className="text-xs text-gray-500">{new Date(c.start_time).toLocaleString()} • {c.subject}</p>
                      </div>
                      <a href={c.meeting_link} target="_blank" className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition">
                         Join Live Class
                      </a>
                   </div>
                ))}
             </div>
           </div>

           <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
             <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-indigo-600" />
                <h3 className="font-bold text-gray-900">Assignments</h3>
             </div>
             <div className="p-4 space-y-4">
                {assignments.length === 0 ? <p className="text-sm text-gray-500 text-center py-4">No active assignments.</p> : null}
                {assignments.map(a => (
                   <div key={a._id} className="p-4 border border-gray-100 rounded-lg flex justify-between items-center hover:bg-gray-50">
                      <div>
                        <h4 className="font-semibold text-gray-900">{a.title}</h4>
                        <p className="text-xs text-gray-500">Due: {new Date(a.deadline).toLocaleDateString()}</p>
                      </div>
                      <button onClick={() => submitAssignment(a._id)} className="px-4 py-2 border border-blue-600 text-blue-600 rounded-md text-sm font-medium hover:bg-blue-50 transition">
                         Submit
                      </button>
                   </div>
                ))}
             </div>
           </div>
        </div>
      </div>
    </AppLayout>
  );
}

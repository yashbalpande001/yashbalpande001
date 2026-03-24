"use client";

import AppLayout from "@/components/layout/AppLayout";
import { useEffect, useState } from "react";
import { Users, AlertTriangle, ShieldCheck, Mail, FileText, Video } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(false);

  useEffect(() => {
    fetch("/api/analytics/dashboard")
      .then((res) => res.json())
      .then((json) => {
        setData(json.data);
        setLoading(false);
      });
  }, []);

  const triggerAutomations = async () => {
    setTriggering(true);
    const res = await fetch("/api/automations/trigger");
    const out = await res.json();
    setTriggering(false);
    alert(`Automation executed: ${out.emailsTriggered || 0} emails dispatched.`);
  };

  if (loading) return <AppLayout><div className="text-gray-500">Loading metrics...</div></AppLayout>;

  const pieData = [
    { name: "Active / Safe", value: data.totalStudents - data.defaulters },
    { name: "Global Defaulters", value: data.defaulters },
  ];
  const COLORS = ["#10b981", "#ef4444"];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">System Overview & Analytics</h2>
          <button 
            onClick={triggerAutomations}
            disabled={triggering}
            className="flex items-center px-4 py-2 bg-gray-900 text-white rounded-lg text-sm transition hover:bg-gray-800"
          >
            <Mail className="w-4 h-4 mr-2" />
            {triggering ? "Running..." : "Trigger System Automations"}
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
              <Users className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Students</p>
              <h3 className="text-2xl font-bold text-gray-900">{data?.totalStudents || 0}</h3>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
            <div className="p-3 rounded-full bg-red-100 text-red-600 mr-4">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Defaulters</p>
              <h3 className="text-2xl font-bold text-gray-900">{data?.defaulters || 0}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
            <div className="p-3 rounded-full bg-indigo-100 text-indigo-600 mr-4">
              <FileText className="w-8 h-8" />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 text-balance">Active Engagement <br/> (Assignments)</p>
              <h3 className="text-lg font-bold text-gray-900">Tracked</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
            <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Policy Engine</p>
              <h3 className="text-2xl font-bold text-gray-900">Enforcing</h3>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Student Safety Ratio</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height={256}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center mt-4 space-x-6">
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-3 h-3 rounded-full bg-emerald-500 mr-2"></span> Safe
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <span className="w-3 h-3 rounded-full bg-red-500 mr-2"></span> Defaulters
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
             <h3 className="text-lg font-medium text-gray-900 mb-4">System Actions</h3>
             <div className="space-y-4">
               <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm font-medium text-gray-700 transition">
                 → Review newly tagged defaulters
               </button>
               <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm font-medium text-gray-700 transition">
                 → Evaluate Assignment Integration Settings
               </button>
               <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm font-medium text-gray-700 transition">
                 → View Email Automation Rate Limits
               </button>
               <button className="w-full flex items-center text-left px-4 py-3 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-sm font-medium transition">
                 <AlertTriangle className="w-4 h-4 mr-2" />
                 Global Attendance Lockdown (Emergency)
               </button>
             </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

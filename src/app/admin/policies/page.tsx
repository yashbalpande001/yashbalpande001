"use client";

import AppLayout from "@/components/layout/AppLayout";
import { useEffect, useState } from "react";
import { Save } from "lucide-react";

export default function PolicyConfiguration() {
  const [policy, setPolicy] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/policies")
      .then((res) => res.json())
      .then((data) => {
        if (data.policy) setPolicy(data.policy);
        setLoading(false);
      });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPolicy({ ...policy, [e.target.name]: Number(e.target.value) });
  };

  const handleSave = async () => {
    setSaving(true);
    await fetch("/api/policies", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(policy),
    });
    setSaving(false);
    alert("Policies updated successfully. Rules will apply to future calculations.");
  };

  if (loading) return <AppLayout><div className="text-gray-500">Loading...</div></AppLayout>;

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Institutional Policy Settings</h2>
          <p className="mt-1 text-sm text-gray-500">
            Configure system-wide constraints dynamically. These rules drive access control and predictive alerts.
          </p>
        </div>

        <div className="bg-white shadow-sm rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-6 py-6 space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Minimum Attendance (%)</label>
                <p className="text-xs text-gray-500 mb-2">Threshold for defaulter tagging.</p>
                <input
                  type="number"
                  name="min_attendance"
                  value={policy?.min_attendance || 0}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Warning Level (%)</label>
                <p className="text-xs text-gray-500 mb-2">Triggers risk alert before defaulter.</p>
                <input
                  type="number"
                  name="warning_level"
                  value={policy?.warning_level || 0}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <hr className="border-gray-100" />

            <div>
              <label className="block text-sm font-medium text-gray-700 flex items-center">
                <span className="text-yellow-500 mr-2">⭐</span>
                Minimum Fee Required (%)
              </label>
              <p className="text-xs text-gray-500 mb-2">
                If student fees paid is below this percentage, attendance marking will be strictly LOCKED.
              </p>
              <input
                type="number"
                name="min_fee_required"
                value={policy?.min_fee_required || 0}
                onChange={handleChange}
                className="w-full md:w-1/2 px-3 py-2 border border-blue-200 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-blue-50"
              />
            </div>

            <hr className="border-gray-100" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Guest Validity Days</label>
                <p className="text-xs text-gray-500 mb-2">How long guest accounts can login.</p>
                <input
                  type="number"
                  name="guest_validity_days"
                  value={policy?.guest_validity_days || 0}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Max Demo Classes</label>
                <p className="text-xs text-gray-500 mb-2">Number of free demo classes allowed.</p>
                <input
                  type="number"
                  name="max_demo_classes"
                  value={policy?.max_demo_classes || 0}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

          </div>
          <div className="px-6 py-4 bg-gray-50 flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition"
            >
              <Save className="w-4 h-4 mr-2" />
              {saving ? "Saving..." : "Save Policy"}
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

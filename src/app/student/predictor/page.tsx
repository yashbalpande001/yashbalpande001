"use client";

import AppLayout from "@/components/layout/AppLayout";
import { Calculator } from "lucide-react";
import { useState } from "react";

export default function Predictor() {
  const [conducted, setConducted] = useState(40);
  const [attended, setAttended] = useState(25);
  const [target, setTarget] = useState(75);

  const calculate = () => {
    const current = (attended / conducted) * 100;
    
    if (current >= target) {
      const canMiss = Math.floor((100 * attended - target * conducted) / target);
      return { type: "safe", value: canMiss > 0 ? canMiss : 0 };
    } else {
      const needToAttend = Math.ceil((target * conducted - 100 * attended) / (100 - target));
      return { type: "risk", value: needToAttend > 0 ? needToAttend : 0 };
    }
  };

  const result = calculate();

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
         <div>
          <h2 className="text-2xl font-bold text-gray-900">Virtual Predictor</h2>
          <p className="mt-1 text-sm text-gray-500">Calculate "What If" scenarios for your attendance.</p>
        </div>

        <div className="bg-white px-6 py-8 rounded-xl shadow-sm border border-gray-100 space-y-6">
           <div>
             <label className="block text-sm font-medium text-gray-700">Total Classes Conducted (Assumption)</label>
             <input type="number" value={conducted} onChange={(e) => setConducted(Number(e.target.value))} className="mt-1 w-full px-3 py-2 border rounded border-gray-300" />
           </div>
           
           <div>
             <label className="block text-sm font-medium text-gray-700">Classes You Will Attend</label>
             <input type="number" value={attended} onChange={(e) => setAttended(Number(e.target.value))} className="mt-1 w-full px-3 py-2 border rounded border-gray-300" />
           </div>

           <div>
             <label className="block text-sm font-medium text-gray-700">Target Percentage (%)</label>
             <input type="number" value={target} onChange={(e) => setTarget(Number(e.target.value))} className="mt-1 w-full px-3 py-2 border rounded border-gray-300" />
           </div>

           <hr className="border-gray-100" />

           <div className={`p-6 rounded-lg border ${result.type === 'safe' ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200'}`}>
              <div className="flex items-center">
                <Calculator className={`w-6 h-6 mr-3 ${result.type === 'safe' ? 'text-green-600' : 'text-orange-600'}`} />
                <h4 className="font-bold text-gray-900">Result</h4>
              </div>
              <p className="mt-2 text-gray-700">
                {result.type === 'safe' 
                  ? `You will be safely above ${target}%. You could afford to miss ${result.value} classes.` 
                  : `You will fall below ${target}%. You must attend ${result.value} additional consecutive classes to reach the safe zone.`}
              </p>
           </div>
        </div>
      </div>
    </AppLayout>
  );
}

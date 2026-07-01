import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LogoutPage() {
  return (
    <div className="min-h-screen bg-slate-50 grid place-items-center px-6">
      <div className="max-w-md w-full text-center surface p-10">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 grid place-items-center mx-auto">
          <CheckCircle2 size={32} />
        </div>
        <h1 className="font-heading text-3xl font-semibold text-slate-900 mt-4">Logged Out Successfully</h1>
        <p className="text-sm text-slate-500 mt-2">
          Thank you for using AI Sangrah. Your session has been securely terminated.
        </p>
        <div className="mt-6 flex gap-2 justify-center">
          <Button asChild className="bg-indigo-900 hover:bg-indigo-800 text-white" data-testid="logout-login-again-btn">
            <Link to="/login">Login Again</Link>
          </Button>
        </div>
        <div className="mt-8 text-[10px] uppercase tracking-widest text-slate-400">Government of Gujarat • AI Sangrah</div>
      </div>
    </div>
  );
}

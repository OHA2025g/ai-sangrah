import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Building2, Landmark, ShieldCheck, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth";

const demoAccounts = [
  { email: "admin@sangrah.gov.in", label: "State Admin" },
  { email: "data.owner@sangrah.gov.in", label: "Data Owner" },
  { email: "nodal@sangrah.gov.in", label: "Nodal Officer" },
  { email: "researcher@iitgn.ac.in", label: "Researcher" },
  { email: "startup@ahmd.io", label: "Startup" },
];

export default function LoginPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("admin@sangrah.gov.in");
  const [password, setPassword] = useState("sangrah@123");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e?.preventDefault?.();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Welcome to AI Sangrah");
      nav("/role-select");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const pickDemo = (mail) => { setEmail(mail); setPassword("sangrah@123"); };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-5 bg-slate-50">
      {/* Left visual */}
      <div className="hidden lg:flex lg:col-span-3 relative overflow-hidden bg-indigo-950 text-white">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <img
          src="https://images.pexels.com/photos/19883685/pexels-photo-19883685.jpeg?auto=compress&cs=tinysrgb&h=1200"
          alt="Gujarat heritage"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-indigo-950/95 to-indigo-800/70" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 grid place-items-center">
              <Landmark size={22} />
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.28em] text-indigo-200">Government of Gujarat</div>
              <div className="font-heading text-xl font-semibold">AI Sangrah</div>
            </div>
          </div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="text-[11px] uppercase tracking-[0.32em] text-indigo-300 mb-4">Gujarat State AI Dataset Repository</div>
            <h1 className="font-heading text-5xl xl:text-6xl leading-[1.05] font-bold">
              The single trusted <br />
              <span className="bg-gradient-to-r from-white via-indigo-200 to-indigo-400 bg-clip-text text-transparent">
                data fabric
              </span><br />
              for a data-first state.
            </h1>
            <p className="text-indigo-200 max-w-xl mt-6 leading-relaxed">
              Discovery, governance, compliance and AI-readiness for every dataset contributed by departments,
              universities, research organizations, industries and startups across Gujarat.
            </p>

            <div className="mt-10 grid grid-cols-3 gap-4">
              {[
                { k: "1,248", v: "Datasets" },
                { k: "10", v: "Departments" },
                { k: "96%", v: "DPDP Compliant" },
              ].map((s) => (
                <div key={s.v} className="border border-white/10 rounded-lg bg-white/5 p-3">
                  <div className="font-heading text-2xl font-semibold">{s.k}</div>
                  <div className="text-[10px] text-indigo-200 uppercase tracking-widest">{s.v}</div>
                </div>
              ))}
            </div>
          </motion.div>

          <div className="flex items-center justify-between text-xs text-indigo-300">
            <span>© {new Date().getFullYear()} Government of Gujarat</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> System Operational</span>
          </div>
        </div>
      </div>

      {/* Right form */}
      <div className="lg:col-span-2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-lg bg-indigo-900 text-white grid place-items-center font-heading font-bold">AS</div>
            <div>
              <div className="font-heading font-semibold text-slate-900">AI Sangrah</div>
              <div className="text-[10px] uppercase tracking-widest text-slate-500">Sign in to continue</div>
            </div>
          </div>

          <h2 className="font-heading text-3xl font-semibold text-slate-900 leading-tight">Welcome back</h2>
          <p className="text-sm text-slate-500 mt-1">Sign in with your Government email or SSO.</p>

          <Tabs defaultValue="email" className="mt-6">
            <TabsList className="grid w-full grid-cols-3 bg-slate-100">
              <TabsTrigger value="email" data-testid="login-tab-email">Email</TabsTrigger>
              <TabsTrigger value="sso" data-testid="login-tab-sso">SSO</TabsTrigger>
              <TabsTrigger value="otp" data-testid="login-tab-otp">OTP</TabsTrigger>
            </TabsList>

            <TabsContent value="email" className="pt-6">
              <form className="space-y-4" onSubmit={submit}>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    data-testid="login-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@sangrah.gov.in"
                    className="mt-1"
                  />
                </div>
                <div>
                  <div className="flex justify-between items-center">
                    <Label htmlFor="password">Password</Label>
                    <button type="button" className="text-xs text-indigo-700 hover:underline" data-testid="forgot-password-link">
                      Forgot password?
                    </button>
                  </div>
                  <Input
                    id="password"
                    data-testid="login-password-input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  data-testid="login-submit-btn"
                  className="w-full bg-indigo-900 hover:bg-indigo-800 text-white h-11"
                >
                  {loading ? "Signing in…" : "Sign in"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="sso" className="pt-6 space-y-2">
              <Button variant="outline" className="w-full h-11" data-testid="login-sso-govt">
                <ShieldCheck size={16} className="mr-2 text-indigo-900" /> Sign in with Gujarat Govt. SSO
              </Button>
              <Button variant="outline" className="w-full h-11" data-testid="login-sso-digilocker">
                <Building2 size={16} className="mr-2" /> Sign in with DigiLocker
              </Button>
              <p className="text-xs text-slate-400 pt-1">SSO integration is stubbed for PoC. Use Email tab.</p>
            </TabsContent>

            <TabsContent value="otp" className="pt-6 space-y-3">
              <Label>Registered mobile number</Label>
              <Input placeholder="+91 98XXXXXX21" data-testid="login-otp-mobile" />
              <Button className="w-full h-11 bg-indigo-900 text-white" data-testid="login-otp-btn">
                <KeyRound size={16} className="mr-2" /> Send OTP
              </Button>
              <p className="text-xs text-slate-400">OTP flow is stubbed for PoC.</p>
            </TabsContent>
          </Tabs>

          <div className="mt-6 border border-slate-200 rounded-xl p-3 bg-slate-50">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">Demo accounts (password: sangrah@123)</div>
            <div className="flex flex-wrap gap-1.5">
              {demoAccounts.map((a) => (
                <button
                  key={a.email}
                  onClick={() => pickDemo(a.email)}
                  data-testid={`demo-${a.label.toLowerCase().replace(/\s/g, "-")}`}
                  className="text-[11px] px-2 py-1 rounded-md bg-white border border-slate-200 hover:border-indigo-400 hover:text-indigo-900"
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 text-xs text-slate-400 flex items-center justify-between">
            <span>Compliant with DPDP Act, IT Act, CERT-In</span>
            <span>v1.0 PoC</span>
          </div>
        </div>
      </div>
    </div>
  );
}

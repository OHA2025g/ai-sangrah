import React from "react";
import PageHeader from "@/components/shared/PageHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export default function PlatformSettingsPage() {
  return (
    <div>
      <PageHeader
        breadcrumbs={["Administer", "Platform Settings"]}
        title="Platform Settings"
        subtitle="Configure general, security, email, storage and integrations."
      />
      <Tabs defaultValue="general">
        <TabsList className="bg-slate-100">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="email">Notifications</TabsTrigger>
          <TabsTrigger value="storage">Storage</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
        </TabsList>
        <TabsContent value="general" className="mt-4">
          <div className="surface p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Platform Name</Label><Input defaultValue="AI Sangrah" className="mt-1" /></div>
            <div><Label>Default Language</Label>
              <Select defaultValue="en"><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="en">English</SelectItem><SelectItem value="gu">Gujarati</SelectItem><SelectItem value="hi">Hindi</SelectItem></SelectContent>
              </Select>
            </div>
            <div><Label>Date Format</Label><Input defaultValue="DD-MM-YYYY" className="mt-1" /></div>
            <div><Label>Time Zone</Label><Input defaultValue="IST (Asia/Kolkata)" className="mt-1" /></div>
          </div>
        </TabsContent>
        <TabsContent value="security" className="mt-4">
          <div className="surface p-6 space-y-4">
            <SettingRow label="Require MFA for admins" desc="Enforce TOTP for all admin roles" defaultChecked />
            <SettingRow label="Password rotation (90 days)" desc="Force password change every 90 days" defaultChecked />
            <SettingRow label="Session timeout" desc="Auto-logout after 30 minutes of inactivity" defaultChecked />
            <SettingRow label="IP allow-list" desc="Restrict admin access to government IPs" />
          </div>
        </TabsContent>
        <TabsContent value="email" className="mt-4">
          <div className="surface p-6 grid md:grid-cols-2 gap-4">
            <div><Label>SMTP Host</Label><Input defaultValue="smtp.gujarat.gov.in" className="mt-1" /></div>
            <div><Label>From Email</Label><Input defaultValue="no-reply@sangrah.gov.in" className="mt-1" /></div>
            <SettingRow label="Approval notifications" desc="Send emails on approval events" defaultChecked />
            <SettingRow label="Weekly summary" desc="Send Monday morning digest to admins" defaultChecked />
          </div>
        </TabsContent>
        <TabsContent value="storage" className="mt-4">
          <div className="surface p-6 grid md:grid-cols-2 gap-4">
            <div><Label>Object Storage Endpoint</Label><Input defaultValue="s3.gujarat.gov.in" className="mt-1" /></div>
            <div><Label>Bucket</Label><Input defaultValue="ai-sangrah-datasets" className="mt-1" /></div>
            <div><Label>Encryption at rest</Label><Input defaultValue="AES-256" className="mt-1" /></div>
            <div><Label>Retention (days)</Label><Input defaultValue="1825" className="mt-1" /></div>
          </div>
        </TabsContent>
        <TabsContent value="integrations" className="mt-4">
          <div className="surface p-6 space-y-3">
            <IntegrationRow name="Mistral AI" status="connected" desc="AI Copilot powered by Mistral Large" />
            <IntegrationRow name="Keycloak SSO" status="pending" desc="Government of Gujarat single sign-on" />
            <IntegrationRow name="OpenSearch" status="pending" desc="Search & vector index" />
            <IntegrationRow name="Qdrant" status="pending" desc="Vector database for semantic search" />
          </div>
        </TabsContent>
      </Tabs>

      <div className="mt-5 flex justify-end">
        <Button className="bg-indigo-900 text-white" onClick={() => toast.success("Settings saved")} data-testid="settings-save-btn">Save Changes</Button>
      </div>
    </div>
  );
}

function SettingRow({ label, desc, defaultChecked }) {
  return (
    <div className="flex items-start justify-between border-b border-slate-100 pb-3 last:border-0">
      <div>
        <div className="text-sm font-medium text-slate-900">{label}</div>
        <div className="text-xs text-slate-500">{desc}</div>
      </div>
      <Switch defaultChecked={defaultChecked} />
    </div>
  );
}

function IntegrationRow({ name, status, desc }) {
  return (
    <div className="flex items-center gap-3 border border-slate-100 rounded-lg p-3">
      <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-500 grid place-items-center text-xs font-heading font-semibold">
        {name.split(" ").map((s) => s[0]).slice(0, 2).join("")}
      </div>
      <div className="flex-1">
        <div className="text-sm font-medium text-slate-900">{name}</div>
        <div className="text-xs text-slate-500">{desc}</div>
      </div>
      <span className={`text-[10px] px-2 py-0.5 rounded-full border ${status === "connected" ? "bg-emerald-100 text-emerald-800 border-emerald-200" : "bg-amber-100 text-amber-800 border-amber-200"}`}>
        {status}
      </span>
    </div>
  );
}

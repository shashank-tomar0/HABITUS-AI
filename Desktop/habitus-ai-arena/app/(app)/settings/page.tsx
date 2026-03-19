"use client"

import { useState } from "react"
import { toast } from "sonner"
import { User, Sliders, Bell, AlertTriangle } from "lucide-react"

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile")
  const [name, setName] = useState("Demo User")
  const [email] = useState("demo@habitus.ai")
  const [defaultMode, setDefaultMode] = useState("choices")
  const [emailNotifs, setEmailNotifs] = useState(true)
  const [renderNotifs, setRenderNotifs] = useState(true)

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "preferences", label: "Preferences", icon: Sliders },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "danger", label: "Danger Zone", icon: AlertTriangle },
  ]

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Settings</h1>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-[var(--card)] border border-[var(--border-color)] rounded-xl">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm flex-1 justify-center transition-colors ${activeTab === tab.id ? "bg-foreground text-background font-medium" : "text-[var(--muted-foreground)] hover:text-foreground"
              }`}
          >
            <tab.icon className="w-4 h-4" />{tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-6 rounded-xl bg-[var(--card)] border border-[var(--border-color)]">
        {activeTab === "profile" && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2.5 bg-background border border-[var(--border-color)] rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-[var(--ring)]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
              <input value={email} disabled className="w-full px-3 py-2.5 bg-background border border-[var(--border-color)] rounded-lg text-[var(--muted-foreground)] opacity-60" />
            </div>
            <button onClick={() => toast.success("Profile saved")} className="px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium hover:bg-foreground/90">Save Changes</button>
          </div>
        )}

        {activeTab === "preferences" && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Default Interaction Mode</label>
              <select value={defaultMode} onChange={(e) => setDefaultMode(e.target.value)} className="w-full px-3 py-2.5 bg-background border border-[var(--border-color)] rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-[var(--ring)]">
                <option value="choices">Choices (Swipe)</option>
                <option value="dragdrop">Drag & Drop</option>
                <option value="chat">Chat</option>
              </select>
            </div>
            <button onClick={() => toast.success("Preferences saved")} className="px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium hover:bg-foreground/90">Save Preferences</button>
          </div>
        )}

        {activeTab === "notifications" && (
          <div className="space-y-4">
            {[
              { label: "Email notifications", desc: "Receive updates about your designs via email", value: emailNotifs, setter: setEmailNotifs },
              { label: "Render completion", desc: "Get notified when renders are ready", value: renderNotifs, setter: setRenderNotifs },
            ].map(({ label, desc, value, setter }) => (
              <div key={label} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">{label}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{desc}</p>
                </div>
                <button onClick={() => { setter(!value); toast.success(`${label} ${!value ? "enabled" : "disabled"}`) }}
                  className={`w-10 h-6 rounded-full transition-colors ${value ? "bg-success" : "bg-[var(--muted)]"} relative`}>
                  <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${value ? "right-1" : "left-1"}`} />
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === "danger" && (
          <div>
            <h3 className="text-lg font-semibold text-danger mb-2">Delete Account</h3>
            <p className="text-sm text-[var(--muted-foreground)] mb-4">Once deleted, all your rooms, sessions, and data will be permanently removed.</p>
            <button onClick={() => toast.info("Account deletion requested. You will receive a confirmation email.")}
              className="px-4 py-2 bg-danger text-white rounded-lg text-sm font-medium hover:bg-danger/90">Delete Account</button>
          </div>
        )}
      </div>
    </div>
  )
}

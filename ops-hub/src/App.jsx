import { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard, Users, UserPlus, FolderKanban, Video, Bot, Globe,
  ShieldCheck, Eye, Plus, Pencil, Trash2, X, TrendingUp, Wallet,
  FolderClock, CheckCircle2, ChevronDown
} from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell
} from "recharts";

// ---------- Workspace config ----------
const WORKSPACES = [
  {
    id: "video-packaging",
    name: "Video Packaging",
    tagline: "Thumbnails + titles for creators",
    icon: Video,
    accent: "#DC2626",
    accentSoft: "#FEE2E2",
  },
  {
    id: "ai-automation",
    name: "AI Automation Selling",
    tagline: "AI growth agency — leads + DM setter",
    icon: Bot,
    accent: "#7C3AED",
    accentSoft: "#EDE9FE",
  },
  {
    id: "website-builder",
    name: "Website Builder",
    tagline: "Client website builds",
    icon: Globe,
    accent: "#2563EB",
    accentSoft: "#DBEAFE",
  },
  {
    id: "edushield-ai",
    name: "EduShield AI",
    tagline: "Cybersecurity for institutions",
    icon: ShieldCheck,
    accent: "#0D9488",
    accentSoft: "#CCFBF1",
  },
  {
    id: "drishti-qc",
    name: "Drishti QC",
    tagline: "Manufacturing QC vision system",
    icon: Eye,
    accent: "#D97706",
    accentSoft: "#FEF3C7",
  },
];

const LEAD_STAGES = ["New", "Contacted", "Qualified", "Converted", "Lost"];
const STAGE_COLORS = {
  New: "#3B82F6", Contacted: "#8B5CF6", Qualified: "#D97706",
  Converted: "#16A34A", Lost: "#DC2626",
};
const PROJECT_STATUSES = ["Pending", "In progress", "In review", "Completed"];

// ---------- Seed data (illustrative — edit or delete freely) ----------
const SEEDS = {
  "video-packaging": {
    clients: [
      { id: "c1", name: "TechWithRavi", handle: "@techwithravi", email: "ravi@example.com", phone: "+91 90000 11111", status: "active", note: "Weekly thumbnail packs" },
      { id: "c2", name: "Priya Cooks", handle: "@priyacooks", email: "priya@example.com", phone: "+91 90000 22222", status: "active", note: "" },
      { id: "c3", name: "Gaming Guru", handle: "@gamingguru", email: "guru@example.com", phone: "", status: "inactive", note: "Paused collab" },
    ],
    leads: [
      { id: "l1", name: "FitFanatic", org: "@fitfanatic", value: 15000, stage: "New" },
      { id: "l2", name: "Travel Tales", org: "@traveltales", value: 20000, stage: "Contacted" },
      { id: "l3", name: "CodeCraft", org: "@codecraft", value: 25000, stage: "Qualified" },
      { id: "l4", name: "Music Mania", org: "@musicmania", value: 18000, stage: "Converted" },
      { id: "l5", name: "Vlog Vibes", org: "@vlogvibes", value: 12000, stage: "Lost" },
    ],
    projects: [
      { id: "p1", name: "Thumbnail pack — Aug", client: "TechWithRavi", status: "In progress", deadline: "2026-08-31", price: 12000, paid: false },
      { id: "p2", name: "Recipe thumbnails x4", client: "Priya Cooks", status: "In review", deadline: "2026-08-30", price: 8000, paid: false },
      { id: "p3", name: "Channel banner refresh", client: "TechWithRavi", status: "Completed", deadline: "2026-08-24", price: 5000, paid: true },
      { id: "p4", name: "Thumbnail pack — Jul", client: "Priya Cooks", status: "Completed", deadline: "2026-08-17", price: 8000, paid: true },
      { id: "p5", name: "Gaming thumb set", client: "Gaming Guru", status: "Pending", deadline: "2026-09-05", price: 10000, paid: false },
    ],
  },
  "ai-automation": {
    clients: [
      { id: "c1", name: "Friend's business (pilot)", handle: "", email: "", phone: "", status: "active", note: "Website + stats automation, ~2wk delivery window" },
    ],
    leads: [
      { id: "l1", name: "Sunrise Café", org: "Restaurant", value: 45000, stage: "New" },
      { id: "l2", name: "FitZone Gym", org: "Gym", value: 60000, stage: "Contacted" },
      { id: "l3", name: "Coach Meera", org: "Coaching centre", value: 35000, stage: "Qualified" },
      { id: "l4", name: "EventCraft Planners", org: "Event planning", value: 50000, stage: "New" },
    ],
    projects: [
      { id: "p1", name: "Website + CRM automation", client: "Friend's business (pilot)", status: "In progress", deadline: "2026-09-10", price: 40000, paid: false },
    ],
  },
  "website-builder": {
    clients: [],
    leads: [
      { id: "l1", name: "Local Bakery Co", org: "Retail", value: 15000, stage: "New" },
      { id: "l2", name: "Yoga Studio", org: "Wellness", value: 12000, stage: "Contacted" },
    ],
    projects: [],
  },
  "edushield-ai": {
    clients: [],
    leads: [
      { id: "l1", name: "College IT Head — outreach", org: "Higher-ed institution", value: 0, stage: "New" },
      { id: "l2", name: "Mentor conversation", org: "Advisory", value: 0, stage: "Contacted" },
    ],
    projects: [
      { id: "p1", name: "Phishing email classifier MVP", client: "Internal", status: "In progress", deadline: "2026-09-30", price: 0, paid: false },
    ],
  },
  "drishti-qc": {
    clients: [],
    leads: [
      { id: "l1", name: "Pitch form submission", org: "Incubation programme", value: 0, stage: "New" },
    ],
    projects: [],
  },
};

// ---------- Storage helpers (browser localStorage — persists on this device/browser) ----------
async function loadWorkspace(id) {
  try {
    const raw = window.localStorage.getItem(`ws:${id}`);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // corrupted or missing — fall back to seed
  }
  const seed = SEEDS[id] || { clients: [], leads: [], projects: [] };
  try {
    window.localStorage.setItem(`ws:${id}`, JSON.stringify(seed));
  } catch (e) {}
  return seed;
}

async function saveWorkspace(id, data) {
  try {
    window.localStorage.setItem(`ws:${id}`, JSON.stringify(data));
  } catch (e) {
    console.error("Storage save failed", e);
  }
}

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function fmtINR(n) {
  return "₹" + Number(n || 0).toLocaleString("en-IN");
}

// ---------- Small UI atoms ----------
function StatCard({ label, value, sub, icon: Icon, accent }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-500">{label}</span>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: accent + "1A" }}>
          <Icon size={16} style={{ color: accent }} />
        </div>
      </div>
      <div className="text-2xl font-semibold text-gray-900">{value}</div>
      {sub && <div className="text-xs text-gray-400">{sub}</div>}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700">
          <X size={18} />
        </button>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block mb-3">
      <span className="text-xs font-medium text-gray-500 block mb-1">{label}</span>
      {children}
    </label>
  );
}

const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-0";

// ---------- Access gate ----------
// Simple client-side passcode so the deployed URL isn't wide open to anyone who finds it.
// Change ADMIN_PASSCODE below (or set VITE_ADMIN_PASSCODE in Vercel env vars) before deploying.
// This is a light deterrent, not real security — don't put anything highly sensitive in here.
const ADMIN_PASSCODE = import.meta.env.VITE_ADMIN_PASSCODE || "opshub2026";

function AccessGate({ children }) {
  const [unlocked, setUnlocked] = useState(() => window.localStorage.getItem("ops-hub-unlocked") === "true");
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);

  if (unlocked) return children;

  function tryUnlock(e) {
    e.preventDefault();
    if (input === ADMIN_PASSCODE) {
      window.localStorage.setItem("ops-hub-unlocked", "true");
      setUnlocked(true);
    } else {
      setError(true);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <form onSubmit={tryUnlock} className="bg-white rounded-2xl border border-gray-200 p-8 w-full max-w-sm">
        <h1 className="text-lg font-semibold text-gray-900 mb-1">Ops Hub</h1>
        <p className="text-sm text-gray-500 mb-4">Enter your passcode to continue.</p>
        <input
          type="password"
          autoFocus
          value={input}
          onChange={(e) => { setInput(e.target.value); setError(false); }}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-gray-900"
          placeholder="Passcode"
        />
        {error && <p className="text-xs text-red-500 mb-2">Wrong passcode — try again.</p>}
        <button type="submit" className="w-full mt-2 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-medium">
          Unlock
        </button>
      </form>
    </div>
  );
}

// ---------- Main App ----------
function OpsHub() {
  const [wsId, setWsId] = useState(WORKSPACES[0].id);
  const [wsPickerOpen, setWsPickerOpen] = useState(false);
  const [tab, setTab] = useState("dashboard");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [modal, setModal] = useState(null); // {type: 'client'|'lead'|'project', editing: obj|null}

  const workspace = WORKSPACES.find((w) => w.id === wsId);

  useEffect(() => {
    setLoading(true);
    loadWorkspace(wsId).then((d) => {
      setData(d);
      setLoading(false);
    });
  }, [wsId]);

  function updateData(next) {
    setData(next);
    saveWorkspace(wsId, next);
  }

  function upsert(list, item, key) {
    const exists = list.find((x) => x.id === item.id);
    if (exists) return list.map((x) => (x.id === item.id ? item : x));
    return [...list, item];
  }

  function saveClient(client) {
    updateData({ ...data, clients: upsert(data.clients, client) });
    setModal(null);
  }
  function deleteClient(id) {
    updateData({ ...data, clients: data.clients.filter((c) => c.id !== id) });
  }
  function saveLead(lead) {
    updateData({ ...data, leads: upsert(data.leads, lead) });
    setModal(null);
  }
  function deleteLead(id) {
    updateData({ ...data, leads: data.leads.filter((l) => l.id !== id) });
  }
  function saveProject(project) {
    updateData({ ...data, projects: upsert(data.projects, project) });
    setModal(null);
  }
  function deleteProject(id) {
    updateData({ ...data, projects: data.projects.filter((p) => p.id !== id) });
  }

  const metrics = useMemo(() => {
    if (!data) return null;
    const activeClients = data.clients.filter((c) => c.status === "active").length;
    const activeProjects = data.projects.filter((p) => p.status !== "Completed").length;
    const converted = data.leads.filter((l) => l.stage === "Converted").length;
    const conversionRate = data.leads.length ? Math.round((converted / data.leads.length) * 100) : 0;
    const totalEarned = data.projects.filter((p) => p.paid).reduce((s, p) => s + Number(p.price || 0), 0);
    const outstanding = data.projects.filter((p) => !p.paid).reduce((s, p) => s + Number(p.price || 0), 0);
    const pipelineValue = data.leads.filter((l) => !["Converted", "Lost"].includes(l.stage)).reduce((s, l) => s + Number(l.value || 0), 0);
    return { activeClients, activeProjects, conversionRate, totalEarned, outstanding, pipelineValue, converted };
  }, [data]);

  const earningsChartData = useMemo(() => {
    if (!data) return [];
    return data.projects
      .filter((p) => p.paid)
      .map((p) => ({ name: p.name.length > 12 ? p.name.slice(0, 12) + "…" : p.name, value: Number(p.price || 0) }));
  }, [data]);

  const funnelData = useMemo(() => {
    if (!data) return [];
    return LEAD_STAGES.map((stage) => ({
      stage,
      count: data.leads.filter((l) => l.stage === stage).length,
    }));
  }, [data]);

  if (loading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-400 text-sm">
        Loading workspace…
      </div>
    );
  }

  const NAV = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "clients", label: "Clients", icon: Users },
    { id: "leads", label: "Leads", icon: UserPlus },
    { id: "projects", label: "Projects", icon: FolderKanban },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex text-gray-900" style={{ fontFamily: "Inter, system-ui, sans-serif" }}>
      {/* Sidebar */}
      <div className="w-64 shrink-0 bg-[#0f1115] text-white flex flex-col">
        {/* Workspace switcher */}
        <div className="p-4 border-b border-white/10 relative">
          <button
            onClick={() => setWsPickerOpen((v) => !v)}
            className="w-full flex items-center gap-3 rounded-xl p-2 hover:bg-white/5 transition"
          >
            <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: workspace.accent }}>
              <workspace.icon size={18} className="text-white" />
            </div>
            <div className="text-left flex-1 min-w-0">
              <div className="text-sm font-semibold truncate">{workspace.name}</div>
              <div className="text-[11px] text-white/40 truncate">{workspace.tagline}</div>
            </div>
            <ChevronDown size={16} className="text-white/40" />
          </button>

          {wsPickerOpen && (
            <div className="absolute left-4 right-4 mt-2 bg-[#1a1d24] rounded-xl border border-white/10 overflow-hidden z-40 shadow-xl">
              {WORKSPACES.map((w) => (
                <button
                  key={w.id}
                  onClick={() => {
                    setWsId(w.id);
                    setTab("dashboard");
                    setWsPickerOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-white/5 transition ${w.id === wsId ? "bg-white/5" : ""}`}
                >
                  <div className="w-7 h-7 rounded-md flex items-center justify-center shrink-0" style={{ backgroundColor: w.accent }}>
                    <w.icon size={14} className="text-white" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-medium truncate">{w.name}</div>
                    <div className="text-[10px] text-white/40 truncate">{w.tagline}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Nav */}
        <div className="flex-1 p-3 space-y-1">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => setTab(n.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${
                tab === n.id ? "bg-white text-gray-900 font-medium" : "text-white/60 hover:text-white hover:bg-white/5"
              }`}
            >
              <n.icon size={16} />
              {n.label}
            </button>
          ))}
        </div>

        <div className="p-4 text-[11px] text-white/30 border-t border-white/10">Ops Hub · {WORKSPACES.length} businesses</div>
      </div>

      {/* Main */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-8">
          {tab === "dashboard" && (
            <Dashboard workspace={workspace} metrics={metrics} earningsChartData={earningsChartData} funnelData={funnelData} data={data} />
          )}
          {tab === "clients" && (
            <ClientsView
              workspace={workspace}
              clients={data.clients}
              onAdd={() => setModal({ type: "client", editing: null })}
              onEdit={(c) => setModal({ type: "client", editing: c })}
              onDelete={deleteClient}
            />
          )}
          {tab === "leads" && (
            <LeadsView
              workspace={workspace}
              leads={data.leads}
              onAdd={() => setModal({ type: "lead", editing: null })}
              onEdit={(l) => setModal({ type: "lead", editing: l })}
              onDelete={deleteLead}
              onStageChange={(lead, stage) => saveLead({ ...lead, stage })}
            />
          )}
          {tab === "projects" && (
            <ProjectsView
              workspace={workspace}
              projects={data.projects}
              clients={data.clients}
              onAdd={() => setModal({ type: "project", editing: null })}
              onEdit={(p) => setModal({ type: "project", editing: p })}
              onDelete={deleteProject}
              onTogglePaid={(p) => saveProject({ ...p, paid: !p.paid })}
            />
          )}
        </div>
      </div>

      {/* Modals */}
      {modal?.type === "client" && (
        <ClientForm workspace={workspace} editing={modal.editing} onSave={saveClient} onClose={() => setModal(null)} />
      )}
      {modal?.type === "lead" && (
        <LeadForm workspace={workspace} editing={modal.editing} onSave={saveLead} onClose={() => setModal(null)} />
      )}
      {modal?.type === "project" && (
        <ProjectForm workspace={workspace} editing={modal.editing} clients={data.clients} onSave={saveProject} onClose={() => setModal(null)} />
      )}
    </div>
  );
}

// ---------- Dashboard ----------
function Dashboard({ workspace, metrics, earningsChartData, funnelData, data }) {
  const upcoming = [...data.projects]
    .filter((p) => p.status !== "Completed")
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 5);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">{workspace.name} at a glance</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Active Clients" value={metrics.activeClients} sub={`${data.clients.length} total`} icon={Users} accent={workspace.accent} />
        <StatCard label="Active Projects" value={metrics.activeProjects} sub={`${data.projects.length} total`} icon={FolderClock} accent={workspace.accent} />
        <StatCard label="Lead Conversion" value={`${metrics.conversionRate}%`} sub={`${metrics.converted} of ${data.leads.length} leads`} icon={TrendingUp} accent={workspace.accent} />
        <StatCard label="Total Earned" value={fmtINR(metrics.totalEarned)} sub={`${fmtINR(metrics.outstanding)} outstanding`} icon={Wallet} accent={workspace.accent} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Paid earnings by project</h3>
          {earningsChartData.length === 0 ? (
            <div className="text-sm text-gray-400 h-48 flex items-center justify-center">No paid projects yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={earningsChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#9CA3AF" />
                <YAxis tick={{ fontSize: 11 }} stroke="#9CA3AF" />
                <Tooltip formatter={(v) => fmtINR(v)} />
                <Bar dataKey="value" fill={workspace.accent} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Lead funnel</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={funnelData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" vertical={false} />
              <XAxis dataKey="stage" tick={{ fontSize: 11 }} stroke="#9CA3AF" />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} stroke="#9CA3AF" />
              <Tooltip />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {funnelData.map((entry, i) => (
                  <Cell key={i} fill={STAGE_COLORS[entry.stage]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Upcoming deadlines</h3>
        {upcoming.length === 0 ? (
          <div className="text-sm text-gray-400">Nothing pending — clear runway.</div>
        ) : (
          <div className="space-y-2">
            {upcoming.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <div className="text-sm font-medium text-gray-800">{p.name}</div>
                  <div className="text-xs text-gray-400">{p.client}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500">{p.deadline}</div>
                  <div className="text-xs font-medium" style={{ color: workspace.accent }}>{p.status}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- Clients ----------
function ClientsView({ workspace, clients, onAdd, onEdit, onDelete }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Clients</h1>
          <p className="text-gray-500 text-sm mt-1">{clients.length} on your roster</p>
        </div>
        <button onClick={onAdd} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-medium" style={{ backgroundColor: workspace.accent }}>
          <Plus size={16} /> Add client
        </button>
      </div>

      {clients.length === 0 ? (
        <EmptyState text="No clients yet. Add your first one." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {clients.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-gray-200 p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gray-900 text-white flex items-center justify-center text-sm font-semibold">
                    {c.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{c.name}</div>
                    {c.handle && <div className="text-xs text-gray-400">{c.handle}</div>}
                  </div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${c.status === "active" ? "bg-green-50 text-green-600" : "bg-gray-100 text-gray-500"}`}>
                  {c.status}
                </span>
              </div>
              {c.email && <div className="text-xs text-gray-500 mb-1">{c.email}</div>}
              {c.phone && <div className="text-xs text-gray-500 mb-1">{c.phone}</div>}
              {c.note && <div className="text-xs text-gray-400 mt-2">{c.note}</div>}
              <div className="flex gap-4 mt-4 pt-3 border-t border-gray-100">
                <button onClick={() => onEdit(c)} className="text-xs text-gray-500 hover:text-gray-800 flex items-center gap-1">
                  <Pencil size={12} /> Edit
                </button>
                <button onClick={() => onDelete(c.id)} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Leads ----------
function LeadsView({ workspace, leads, onAdd, onEdit, onDelete, onStageChange }) {
  const total = leads.length;
  const inPipeline = leads.filter((l) => !["Converted", "Lost"].includes(l.stage)).length;
  const converted = leads.filter((l) => l.stage === "Converted").length;
  const pipelineValue = leads.filter((l) => !["Converted", "Lost"].includes(l.stage)).reduce((s, l) => s + Number(l.value || 0), 0);
  const conversionRate = total ? Math.round((converted / total) * 100) : 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Leads</h1>
          <p className="text-gray-500 text-sm mt-1">Track prospects from first contact to conversion</p>
        </div>
        <button onClick={onAdd} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-medium" style={{ backgroundColor: workspace.accent }}>
          <Plus size={16} /> Add lead
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Leads" value={total} icon={UserPlus} accent={workspace.accent} />
        <StatCard label="In Pipeline" value={inPipeline} icon={Users} accent={workspace.accent} />
        <StatCard label="Conversion Rate" value={`${conversionRate}%`} sub={`${converted} converted`} icon={TrendingUp} accent={workspace.accent} />
        <StatCard label="Pipeline Value" value={fmtINR(pipelineValue)} icon={Wallet} accent={workspace.accent} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {LEAD_STAGES.map((stage) => (
          <div key={stage} className="rounded-2xl border border-gray-200 bg-white p-3 min-h-[120px]">
            <div className="flex items-center gap-2 mb-3 px-1">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: STAGE_COLORS[stage] }} />
              <span className="text-xs font-semibold text-gray-600 flex-1">{stage}</span>
              <span className="text-xs text-gray-400">{leads.filter((l) => l.stage === stage).length}</span>
            </div>
            <div className="space-y-2">
              {leads.filter((l) => l.stage === stage).map((l) => (
                <div key={l.id} className="rounded-xl border border-gray-100 p-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-sm font-medium text-gray-800">{l.name}</div>
                      {l.org && <div className="text-xs text-gray-400">{l.org}</div>}
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => onEdit(l)} className="text-gray-300 hover:text-gray-600"><Pencil size={12} /></button>
                      <button onClick={() => onDelete(l.id)} className="text-gray-300 hover:text-red-500"><Trash2 size={12} /></button>
                    </div>
                  </div>
                  {l.value > 0 && <div className="text-xs font-medium text-green-600 mt-1">{fmtINR(l.value)}</div>}
                  {stage !== "Converted" && stage !== "Lost" && (
                    <select
                      value={l.stage}
                      onChange={(e) => onStageChange(l, e.target.value)}
                      className="mt-2 w-full text-xs border border-gray-200 rounded-md px-2 py-1 bg-gray-50"
                    >
                      {LEAD_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  )}
                </div>
              ))}
              {leads.filter((l) => l.stage === stage).length === 0 && (
                <div className="text-[11px] text-gray-300 text-center py-3">Empty</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- Projects ----------
function ProjectsView({ workspace, projects, clients, onAdd, onEdit, onDelete, onTogglePaid }) {
  const [filter, setFilter] = useState("All");
  const filtered = filter === "All" ? projects : projects.filter((p) => p.status === filter);
  const completed = projects.filter((p) => p.status === "Completed").length;
  const earned = projects.filter((p) => p.paid).reduce((s, p) => s + Number(p.price || 0), 0);
  const outstanding = projects.filter((p) => !p.paid).reduce((s, p) => s + Number(p.price || 0), 0);

  const statusColors = {
    Pending: "bg-gray-100 text-gray-600",
    "In progress": "bg-blue-50 text-blue-600",
    "In review": "bg-amber-50 text-amber-600",
    Completed: "bg-green-50 text-green-600",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Projects</h1>
          <p className="text-gray-500 text-sm mt-1">Every job — deadlines, status & payment</p>
        </div>
        <button onClick={onAdd} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-medium" style={{ backgroundColor: workspace.accent }}>
          <Plus size={16} /> Add project
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Projects" value={projects.length} icon={FolderKanban} accent={workspace.accent} />
        <StatCard label="Completed" value={completed} icon={CheckCircle2} accent={workspace.accent} />
        <StatCard label="Earned" value={fmtINR(earned)} icon={Wallet} accent={workspace.accent} />
        <StatCard label="Outstanding" value={fmtINR(outstanding)} icon={TrendingUp} accent={workspace.accent} />
      </div>

      <div className="flex gap-2 mb-4">
        {["All", ...PROJECT_STATUSES].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${filter === s ? "text-white" : "bg-white border border-gray-200 text-gray-500"}`}
            style={filter === s ? { backgroundColor: workspace.accent } : {}}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
              <th className="px-4 py-3 font-medium">Project</th>
              <th className="px-4 py-3 font-medium">Client</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Deadline</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Paid</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50">
                <td className="px-4 py-3 font-medium text-gray-800">{p.name}</td>
                <td className="px-4 py-3 text-gray-500">{p.client}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${statusColors[p.status] || "bg-gray-100 text-gray-500"}`}>{p.status}</span>
                </td>
                <td className="px-4 py-3 text-gray-500">{p.deadline}</td>
                <td className="px-4 py-3 text-gray-800">{fmtINR(p.price)}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => onTogglePaid(p)}
                    className={`text-xs px-2 py-1 rounded-full ${p.paid ? "bg-green-50 text-green-600" : "bg-gray-100 text-gray-500"}`}
                  >
                    {p.paid ? "Paid" : "Unpaid"}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => onEdit(p)} className="text-gray-300 hover:text-gray-600"><Pencil size={14} /></button>
                    <button onClick={() => onDelete(p.id)} className="text-gray-300 hover:text-red-500"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-gray-300 text-sm">No projects in this view.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EmptyState({ text }) {
  return (
    <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center text-sm text-gray-400">
      {text}
    </div>
  );
}

// ---------- Forms ----------
function ClientForm({ workspace, editing, onSave, onClose }) {
  const [form, setForm] = useState(editing || { id: uid(), name: "", handle: "", email: "", phone: "", status: "active", note: "" });
  return (
    <Modal title={editing ? "Edit client" : "Add client"} onClose={onClose}>
      <Field label="Name">
        <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={{ "--tw-ring-color": workspace.accent }} />
      </Field>
      <Field label="Handle / role">
        <input className={inputCls} value={form.handle} onChange={(e) => setForm({ ...form, handle: e.target.value })} />
      </Field>
      <Field label="Email">
        <input className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </Field>
      <Field label="Phone">
        <input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </Field>
      <Field label="Status">
        <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </Field>
      <Field label="Note">
        <input className={inputCls} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
      </Field>
      <button
        onClick={() => form.name.trim() && onSave(form)}
        className="w-full mt-2 py-2.5 rounded-xl text-white text-sm font-medium"
        style={{ backgroundColor: workspace.accent }}
      >
        Save client
      </button>
    </Modal>
  );
}

function LeadForm({ workspace, editing, onSave, onClose }) {
  const [form, setForm] = useState(editing || { id: uid(), name: "", org: "", value: 0, stage: "New" });
  return (
    <Modal title={editing ? "Edit lead" : "Add lead"} onClose={onClose}>
      <Field label="Name">
        <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </Field>
      <Field label="Organisation">
        <input className={inputCls} value={form.org} onChange={(e) => setForm({ ...form, org: e.target.value })} />
      </Field>
      <Field label="Deal value (₹)">
        <input type="number" className={inputCls} value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} />
      </Field>
      <Field label="Stage">
        <select className={inputCls} value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })}>
          {LEAD_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </Field>
      <button
        onClick={() => form.name.trim() && onSave(form)}
        className="w-full mt-2 py-2.5 rounded-xl text-white text-sm font-medium"
        style={{ backgroundColor: workspace.accent }}
      >
        Save lead
      </button>
    </Modal>
  );
}

function ProjectForm({ workspace, editing, clients, onSave, onClose }) {
  const [form, setForm] = useState(
    editing || { id: uid(), name: "", client: clients[0]?.name || "", status: "Pending", deadline: "", price: 0, paid: false }
  );
  return (
    <Modal title={editing ? "Edit project" : "Add project"} onClose={onClose}>
      <Field label="Project name">
        <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </Field>
      <Field label="Client">
        <input className={inputCls} value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} placeholder="Client name" />
      </Field>
      <Field label="Status">
        <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
          {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </Field>
      <Field label="Deadline">
        <input type="date" className={inputCls} value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
      </Field>
      <Field label="Price (₹)">
        <input type="number" className={inputCls} value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
      </Field>
      <Field label="Paid?">
        <select className={inputCls} value={form.paid ? "yes" : "no"} onChange={(e) => setForm({ ...form, paid: e.target.value === "yes" })}>
          <option value="no">Unpaid</option>
          <option value="yes">Paid</option>
        </select>
      </Field>
      <button
        onClick={() => form.name.trim() && onSave(form)}
        className="w-full mt-2 py-2.5 rounded-xl text-white text-sm font-medium"
        style={{ backgroundColor: workspace.accent }}
      >
        Save project
      </button>
    </Modal>
  );
}

export default function App() {
  return (
    <AccessGate>
      <OpsHub />
    </AccessGate>
  );
}

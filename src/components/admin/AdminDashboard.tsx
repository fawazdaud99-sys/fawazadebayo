'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from 'next-auth/react';
import {
  X,
  LayoutDashboard,
  FolderKanban,
  Palette,
  FileText,
  MessageSquare,
  Image as ImageIcon,
  Plus,
  Trash2,
  Pencil,
  Eye,
  EyeOff,
  Download,
  Upload,
  Search,
  ChevronRight,
  Star,
  StarOff,
  Briefcase,
  Mail,
  Users,
  ArrowUpRight,
  Loader2,
  Check,
  ExternalLink,
  Github,
  Monitor,
  Smartphone,
  FolderOpen,
  LogOut,
  ArrowLeft,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

// ─── Types ────────────────────────────────────────────────────────
interface Stats {
  totalProjects: number;
  publishedProjects: number;
  totalDesigns: number;
  publishedDesigns: number;
  totalMessages: number;
  unreadMessages: number;
  totalCVDownloads: number;
  totalCVs: number;
  totalMedia: number;
  todayVisitors: number;
}

interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string;
  category: string;
  githubUrl: string | null;
  liveUrl: string | null;
  coverImage: string | null;
  galleryImages: string;
  animationStyle: string;
  published: boolean;
  order: number;
  createdAt: string;
}

interface Design {
  id: string;
  title: string;
  description: string | null;
  category: string;
  tags: string;
  images: string;
  featured: boolean;
  published: boolean;
  order: number;
  createdAt: string;
}

interface CVData {
  id: string;
  filename: string;
  originalName: string;
  version: string;
  active: boolean;
  downloadCount: number;
  createdAt: string;
}

interface Message {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface MediaFile {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  folder: string;
  altText: string | null;
  createdAt: string;
}

type NavItem = 'dashboard' | 'projects' | 'designs' | 'cv' | 'messages' | 'media';

// ─── Nav config ───────────────────────────────────────────────────
const navItems: { id: NavItem; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'designs', label: 'Designs', icon: Palette },
  { id: 'cv', label: 'CV', icon: FileText },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
  { id: 'media', label: 'Media', icon: ImageIcon },
];

// ─── Helpers ──────────────────────────────────────────────────────
function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ─── Stat Card ────────────────────────────────────────────────────
function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border/50 bg-card p-4 sm:p-5"
    >
      <div className="flex items-center justify-between mb-3">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${color}15`, color }}
        >
          <Icon className="h-5 w-5" />
        </div>
        <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
      </div>
      <p className="text-2xl font-bold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </motion.div>
  );
}

// ─── Dashboard Tab ────────────────────────────────────────────────
function DashboardTab({
  stats,
  onNavigate,
}: {
  stats: Stats | null;
  onNavigate: (nav: NavItem) => void;
}) {
  const [recentMessages, setRecentMessages] = useState<Message[]>([]);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [uploadingProfile, setUploadingProfile] = useState(false);

  useEffect(() => {
    fetch('/api/contact')
      .then((r) => (r.ok ? r.json() : []))
      .then(setRecentMessages)
      .catch(() => {});
    fetch('/api/settings')
      .then((r) => (r.ok ? r.json() : {}))
      .then((data) => { if (data.profileImage) setProfileImage(data.profileImage); })
      .catch(() => {});
  }, []);

  const handleProfileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingProfile(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'profile');
      const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!uploadRes.ok) {
        toast.error('Image upload failed');
        setUploadingProfile(false);
        return;
      }
      const uploadData = await uploadRes.json();
      // Save to settings
      const saveRes = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'profileImage', value: uploadData.url }),
      });
      if (saveRes.ok) {
        setProfileImage(uploadData.url);
        toast.success('Profile image updated!');
      } else {
        toast.error('Failed to save profile image');
      }
    } catch {
      toast.error('Upload failed. Please try again.');
    } finally {
      setUploadingProfile(false);
      e.target.value = '';
    }
  };

  const handleRemoveProfile = async () => {
    try {
      await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'profileImage', value: '' }),
      });
      setProfileImage(null);
      toast.success('Profile image removed');
    } catch {
      toast.error('Failed to remove profile image');
    }
  };

  const statCards = stats
    ? [
        { label: 'Total Projects', value: stats.totalProjects, icon: FolderKanban, color: '#FF7A00' },
        { label: 'Total Designs', value: stats.totalDesigns, icon: Palette, color: '#8b5cf6' },
        { label: 'Total Messages', value: stats.totalMessages, icon: MessageSquare, color: '#22c55e' },
        { label: 'CV Downloads', value: stats.totalCVDownloads, icon: Download, color: '#3b82f6' },
        { label: 'Today Visitors', value: stats.todayVisitors, icon: Users, color: '#f59e0b' },
      ]
    : [];

  return (
    <div className="space-y-6">
      <h2 className="text-xl sm:text-2xl font-bold text-foreground">
        Dashboard Overview
      </h2>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      {/* Profile Image Upload */}
      <div className="rounded-xl border border-border/50 bg-card p-4 sm:p-5">
        <h3 className="font-semibold text-foreground mb-4">Profile Image</h3>
        <p className="text-xs text-muted-foreground mb-4">This image appears in the About section on your portfolio.</p>
        <div className="flex items-center gap-5">
          <div className="relative group">
            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#FF7A00]/50 bg-gradient-to-br from-[#FF7A00] via-[#FF7A00]/70 to-[#0a192f] flex items-center justify-center shrink-0">
              {profileImage ? (
                <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl font-bold text-white/90 select-none">DF</span>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label>
              <input type="file" accept="image/*" onChange={handleProfileUpload} className="hidden" />
              <Button asChild disabled={uploadingProfile} className="bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white gap-2 cursor-pointer">
                <span>
                  {uploadingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  {uploadingProfile ? 'Uploading...' : 'Upload Image'}
                </span>
              </Button>
            </label>
            {profileImage && (
              <Button variant="outline" size="sm" onClick={handleRemoveProfile} className="text-destructive hover:text-destructive text-xs h-8">
                Remove Image
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Messages */}
        <div className="rounded-xl border border-border/50 bg-card p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-foreground">Recent Messages</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate('messages')}
              className="text-[#FF7A00] hover:text-[#FF7A00]/80 text-xs"
            >
              View All <ChevronRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {recentMessages.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                No messages yet
              </p>
            ) : (
              recentMessages.slice(0, 5).map((msg) => (
                <div
                  key={msg.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FF7A00]/10 text-[#FF7A00] text-xs font-bold">
                    {msg.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground truncate">
                        {msg.name}
                      </span>
                      {!msg.read && (
                        <span className="h-2 w-2 rounded-full bg-[#FF7A00]" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {msg.subject}
                    </p>
                    <p className="text-xs text-muted-foreground/60 mt-0.5">
                      {formatDate(msg.createdAt)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-xl border border-border/50 bg-card p-4 sm:p-5">
          <h3 className="font-semibold text-foreground mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Add Project', icon: FolderKanban, nav: 'projects' as NavItem, color: '#FF7A00' },
              { label: 'Upload Design', icon: Palette, nav: 'designs' as NavItem, color: '#8b5cf6' },
              { label: 'Manage CV', icon: FileText, nav: 'cv' as NavItem, color: '#3b82f6' },
              { label: 'View Messages', icon: MessageSquare, nav: 'messages' as NavItem, color: '#22c55e' },
              { label: 'Upload Media', icon: ImageIcon, nav: 'media' as NavItem, color: '#f59e0b' },
              { label: 'All Projects', icon: Briefcase, nav: 'projects' as NavItem, color: '#ec4899' },
            ].map((action) => (
              <Button
                key={action.label}
                variant="outline"
                className="h-auto py-4 flex flex-col items-center gap-2 hover:border-[#FF7A00]/30 hover:bg-[#FF7A00]/5 transition-colors"
                onClick={() => onNavigate(action.nav)}
              >
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${action.color}15`, color: action.color }}
                >
                  <action.icon className="h-4 w-4" />
                </div>
                <span className="text-xs font-medium">{action.label}</span>
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Projects Tab ─────────────────────────────────────────────────
function ProjectsTab() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    technologies: '',
    category: 'web',
    githubUrl: '',
    liveUrl: '',
    coverImage: '',
    published: true,
  });
  const [uploadingCover, setUploadingCover] = useState(false);

  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch('/api/projects/all');
      if (res.ok) setProjects(await res.json());
    } catch {
      /* noop */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const resetForm = () => {
    setForm({ title: '', description: '', technologies: '', category: 'web', githubUrl: '', liveUrl: '', coverImage: '', published: true });
    setEditingProject(null);
    setShowForm(false);
  };

  const openEdit = (p: Project) => {
    setForm({
      title: p.title,
      description: p.description,
      technologies: p.technologies,
      category: p.category,
      githubUrl: p.githubUrl || '',
      liveUrl: p.liveUrl || '',
      coverImage: p.coverImage || '',
      published: p.published,
    });
    setEditingProject(p);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.description) {
      toast.error('Title and description are required');
      return;
    }
    setSaving(true);
    try {
      const url = editingProject ? `/api/projects/${editingProject.id}` : '/api/projects';
      const method = editingProject ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success(editingProject ? 'Project updated' : 'Project created');
        resetForm();
        fetchProjects();
      } else {
        toast.error('Failed to save project');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/projects/${deleteId}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Project deleted');
        fetchProjects();
      } else {
        toast.error('Failed to delete');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setDeleteId(null);
    }
  };

  const togglePublished = async (p: Project) => {
    try {
      const res = await fetch(`/api/projects/${p.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: !p.published }),
      });
      if (res.ok) fetchProjects();
    } catch {
      toast.error('Failed to update');
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'projects');
      const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!uploadRes.ok) {
        const errData = await uploadRes.json().catch(() => ({}));
        toast.error(errData.error || 'Image upload failed');
        setUploadingCover(false);
        return;
      }
      const uploadData = await uploadRes.json();
      setForm({ ...form, coverImage: uploadData.url });
      toast.success('Cover image uploaded');
    } catch (err) {
      console.error('Cover upload error:', err);
      toast.error('Upload failed. Please try again.');
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const categoryIcon = (cat: string) => {
    if (cat === 'mobile') return <Smartphone className="h-4 w-4" />;
    if (cat === 'desktop') return <Monitor className="h-4 w-4" />;
    return <FolderOpen className="h-4 w-4" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground">Projects</h2>
        <Button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white gap-2"
        >
          <Plus className="h-4 w-4" /> Add Project
        </Button>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={showForm} onOpenChange={(v) => { if (!v) resetForm(); }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col" onInteractOutside={(e) => e.preventDefault()}>
          <DialogTitle>{editingProject ? 'Edit Project' : 'Add New Project'}</DialogTitle>
          <DialogDescription>
            {editingProject ? 'Update project details below.' : 'Fill in the details for the new project.'}
          </DialogDescription>
          <div className="space-y-4 pt-2 overflow-y-auto flex-1 min-h-0 pr-1">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Project title" />
            </div>
            <div className="space-y-2">
              <Label>Description *</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Project description" rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Technologies</Label>
                <Input value={form.technologies} onChange={(e) => setForm({ ...form, technologies: e.target.value })} placeholder="React, Node.js, ..." />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="web">Web</SelectItem>
                    <SelectItem value="mobile">Mobile</SelectItem>
                    <SelectItem value="desktop">Desktop</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>GitHub URL</Label>
                <Input value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} placeholder="https://github.com/..." />
              </div>
              <div className="space-y-2">
                <Label>Live URL</Label>
                <Input value={form.liveUrl} onChange={(e) => setForm({ ...form, liveUrl: e.target.value })} placeholder="https://..." />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Cover Image</Label>
              <div className="flex items-center gap-3">
                <label>
                  <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                  <Button asChild disabled={uploadingCover} variant="outline" className="gap-2 cursor-pointer">
                    <span>
                      {uploadingCover ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                      {uploadingCover ? 'Uploading...' : 'Upload Image'}
                    </span>
                  </Button>
                </label>
                {form.coverImage && (
                  <div className="flex items-center gap-2">
                    <img src={form.coverImage} alt="Cover preview" className="h-10 w-16 object-cover rounded-md border" />
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setForm({ ...form, coverImage: '' })}>
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={form.published} onCheckedChange={(v) => setForm({ ...form, published: v })} />
              <Label>{form.published ? 'Published (visible on website)' : 'Draft (hidden from website)'}</Label>
            </div>
          </div>
          <DialogFooter className="pt-2 border-t mt-2 shrink-0">
            <Button variant="outline" onClick={resetForm}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving} className="bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white">
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {editingProject ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Project?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone. The project will be permanently removed.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-white hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Projects List */}
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-[#FF7A00]" /></div>
      ) : projects.length === 0 ? (
        <div className="text-center py-12">
          <FolderKanban className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">No projects yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((p) => (
            <div key={p.id} className={`rounded-xl border bg-card p-4 flex flex-col sm:flex-row sm:items-center gap-3 transition-colors ${p.published ? 'border-border/50' : 'border-amber-500/50 border-dashed'}`}>
              {!p.published && (
                <div className="bg-amber-500/90 text-white text-xs font-semibold text-center py-1 px-3 rounded-md flex items-center justify-center gap-1.5 sm:mr-2 shrink-0">
                  <EyeOff className="h-3 w-3" /> Draft
                </div>
              )}
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FF7A00]/10 text-[#FF7A00]">
                  {categoryIcon(p.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium text-foreground truncate">{p.title}</h4>
                    <Badge variant={p.published ? 'default' : 'secondary'} className={`text-xs shrink-0 ${p.published ? 'bg-[#FF7A00] text-white' : 'bg-amber-500/10 text-amber-600 border-amber-500/30'}`}>
                      {p.published ? 'Published' : 'Draft'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{p.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!p.published && (
                  <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white gap-1.5 h-7 text-xs" onClick={() => togglePublished(p)}>
                    <Eye className="h-3.5 w-3.5" /> Publish
                  </Button>
                )}
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => togglePublished(p)} title={p.published ? 'Unpublish' : 'Publish'}>
                  {p.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(p)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDeleteId(p.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Designs Tab ──────────────────────────────────────────────────
function DesignsTab() {
  const [designs, setDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingDesign, setEditingDesign] = useState<Design | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'ui-ux',
    tags: '',
    images: [] as string[],
    published: true,
    featured: false,
  });
  const [uploadingImage, setUploadingImage] = useState(false);

  const fetchDesigns = useCallback(async () => {
    try {
      const res = await fetch('/api/designs/all');
      if (res.ok) setDesigns(await res.json());
    } catch {
      /* noop */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDesigns();
  }, [fetchDesigns]);

  const resetForm = () => {
    setForm({ title: '', description: '', category: 'ui-ux', tags: '', images: [], published: true, featured: false });
    setEditingDesign(null);
    setShowForm(false);
  };

  const openEdit = (d: Design) => {
    setForm({
      title: d.title,
      description: d.description || '',
      category: d.category,
      tags: d.tags ? JSON.parse(d.tags).join(', ') : '',
      images: d.images ? JSON.parse(d.images) : [],
      published: d.published,
      featured: d.featured,
    });
    setEditingDesign(d);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.title) { toast.error('Title is required'); return; }
    setSaving(true);
    try {
      const payload = {
        ...form,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        images: form.images,
      };
      const url = editingDesign ? `/api/designs/${editingDesign.id}` : '/api/designs';
      const method = editingDesign ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success(editingDesign ? 'Design updated' : 'Design created');
        resetForm();
        fetchDesigns();
      } else {
        toast.error('Failed to save design');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/designs/${deleteId}`, { method: 'DELETE' });
      if (res.ok) { toast.success('Design deleted'); fetchDesigns(); }
      else toast.error('Failed to delete');
    } catch {
      toast.error('Something went wrong');
    } finally {
      setDeleteId(null);
    }
  };

  const toggleField = async (d: Design, field: 'published' | 'featured') => {
    try {
      const res = await fetch(`/api/designs/${d.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: !d[field] }),
      });
      if (res.ok) fetchDesigns();
    } catch {
      toast.error('Failed to update');
    }
  };

  const handleDesignImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingImage(true);
    let successCount = 0;
    let failCount = 0;
    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', 'designs');
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
        if (!uploadRes.ok) {
          failCount++;
          continue;
        }
        const uploadData = await uploadRes.json();
        setForm((prev) => ({ ...prev, images: [...prev.images, uploadData.url] }));
        successCount++;
      }
      if (successCount > 0) toast.success(`${successCount} image(s) uploaded`);
      if (failCount > 0) toast.error(`${failCount} image(s) failed to upload`);
    } catch (err) {
      console.error('Design image upload error:', err);
      toast.error('Upload failed. Please try again.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const removeDesignImage = (index: number) => {
    setForm((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground">Designs</h2>
        <Button onClick={() => { resetForm(); setShowForm(true); }} className="bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white gap-2">
          <Plus className="h-4 w-4" /> Add Design
        </Button>
      </div>

      <Dialog open={showForm} onOpenChange={(v) => { if (!v) resetForm(); }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col" onInteractOutside={(e) => e.preventDefault()}>
          <DialogTitle>{editingDesign ? 'Edit Design' : 'Add New Design'}</DialogTitle>
          <DialogDescription>{editingDesign ? 'Update design details.' : 'Fill in details for the new design.'}</DialogDescription>
          <div className="space-y-4 pt-2 overflow-y-auto flex-1 min-h-0 pr-1">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Design title" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Design description" rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ui-ux">UI/UX</SelectItem>
                    <SelectItem value="branding">Branding</SelectItem>
                    <SelectItem value="graphic-design">Graphic Design</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tags</Label>
                <Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="tag1, tag2, ..." />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Images</Label>
              <div className="flex items-center gap-3 flex-wrap">
                <label>
                  <input type="file" accept="image/*" multiple onChange={handleDesignImageUpload} className="hidden" />
                  <Button asChild disabled={uploadingImage} variant="outline" className="gap-2 cursor-pointer">
                    <span>
                      {uploadingImage ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                      {uploadingImage ? 'Uploading...' : 'Upload Images'}
                    </span>
                  </Button>
                </label>
              </div>
              {form.images.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {form.images.map((img, idx) => (
                    <div key={idx} className="relative group">
                      <img src={img} alt={`Design image ${idx + 1}`} className="h-16 w-20 object-cover rounded-md border" />
                      <button
                        type="button"
                        onClick={() => removeDesignImage(idx)}
                        className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-destructive text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3"><Switch checked={form.published} onCheckedChange={(v) => setForm({ ...form, published: v })} /><Label>{form.published ? 'Published (visible on website)' : 'Draft (hidden from website)'}</Label></div>
              <div className="flex items-center gap-3"><Switch checked={form.featured} onCheckedChange={(v) => setForm({ ...form, featured: v })} /><Label>Featured</Label></div>
            </div>
          </div>
          <DialogFooter className="pt-2 border-t mt-2 shrink-0">
            <Button variant="outline" onClick={resetForm}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving} className="bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white">
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {editingDesign ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Design?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-white hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-[#FF7A00]" /></div>
      ) : designs.length === 0 ? (
        <div className="text-center py-12">
          <Palette className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">No designs yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {designs.map((d) => {
            const images: string[] = d.images ? JSON.parse(d.images) : [];
            return (
              <div key={d.id} className={`rounded-xl border bg-card overflow-hidden transition-colors ${d.published ? 'border-border/50' : 'border-amber-500/50 border-dashed'}`}>
                {/* Draft overlay banner */}
                {!d.published && (
                  <div className="bg-amber-500/90 text-white text-xs font-semibold text-center py-1.5 px-3 flex items-center justify-center gap-1.5">
                    <EyeOff className="h-3 w-3" />
                    Draft — Not visible on website
                  </div>
                )}
                <div className="h-36 bg-gradient-to-br from-[#FF7A00]/20 via-[#FF7A00]/5 to-[#0a192f]/20 flex items-center justify-center relative">
                  {images.length > 0 ? (
                    <img src={images[0]} alt={d.title} className="w-full h-full object-cover" />
                  ) : (
                    <Palette className="h-10 w-10 text-muted-foreground/30" />
                  )}
                  {d.featured && (
                    <Badge className="absolute top-2 left-2 bg-[#FF7A00] text-white text-xs">
                      <Star className="h-3 w-3 mr-1 fill-current" /> Featured
                    </Badge>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-foreground truncate">{d.title}</h4>
                    <Badge variant={d.published ? 'default' : 'secondary'} className={`text-xs shrink-0 ${d.published ? 'bg-[#FF7A00] text-white' : 'bg-amber-500/10 text-amber-600 border-amber-500/30'}`}>
                      {d.published ? 'Published' : 'Draft'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{d.description || 'No description'}</p>
                  {/* Publish toggle - more prominent for drafts */}
                  {!d.published && (
                    <Button size="sm" className="w-full mb-2 bg-amber-500 hover:bg-amber-600 text-white gap-1.5 h-8 text-xs" onClick={() => toggleField(d, 'published')}>
                      <Eye className="h-3.5 w-3.5" /> Publish to Website
                    </Button>
                  )}
                  <div className="flex items-center gap-1.5">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => toggleField(d, 'featured')} title={d.featured ? 'Unfeature' : 'Feature'}>
                      {d.featured ? <StarOff className="h-3.5 w-3.5" /> : <Star className="h-3.5 w-3.5" />}
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => toggleField(d, 'published')} title={d.published ? 'Unpublish' : 'Publish'}>
                      {d.published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(d)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteId(d.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── CV Tab ───────────────────────────────────────────────────────
function CVTab() {
  const [cvs, setCvs] = useState<CVData[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [version, setVersion] = useState('1.0');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchCVs = useCallback(async () => {
    try {
      const res = await fetch('/api/cv/all');
      if (res.ok) {
        const data = await res.json();
        setCvs(Array.isArray(data) ? data : []);
      }
    } catch {
      /* noop */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCVs();
  }, [fetchCVs]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      // Upload the file
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'cv');
      const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!uploadRes.ok) {
        const errData = await uploadRes.json().catch(() => ({}));
        toast.error(errData.error || 'File upload failed');
        setUploading(false);
        return;
      }
      const uploadData = await uploadRes.json();

      // Create CV record
      const cvRes = await fetch('/api/cv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: uploadData.filename,
          originalName: uploadData.originalName,
          version,
        }),
      });
      if (cvRes.ok) {
        toast.success('CV uploaded successfully');
        fetchCVs();
      } else {
        const errData = await cvRes.json().catch(() => ({}));
        toast.error(errData.error || 'Failed to create CV record');
      }
    } catch (err) {
      console.error('CV upload error:', err);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/cv/${deleteId}`, { method: 'DELETE' });
      if (res.ok) { toast.success('CV deleted'); fetchCVs(); }
      else toast.error('Failed to delete');
    } catch {
      toast.error('Something went wrong');
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground">CV Management</h2>
      </div>

      {/* Upload Section */}
      <div className="rounded-xl border border-dashed border-border/70 bg-card p-6 text-center">
        <Upload className="h-10 w-10 text-[#FF7A00]/50 mx-auto mb-3" />
        <h3 className="font-semibold text-foreground mb-1">Upload New CV</h3>
        <p className="text-sm text-muted-foreground mb-4">Upload a PDF file. This will replace the current active CV.</p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Label className="text-sm">Version:</Label>
            <Input value={version} onChange={(e) => setVersion(e.target.value)} className="w-24 h-9 text-sm" placeholder="1.0" />
          </div>
          <label>
            <input type="file" accept=".pdf,.doc,.docx" onChange={handleUpload} className="hidden" />
            <Button asChild disabled={uploading} className="bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white gap-2 cursor-pointer">
              <span>
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {uploading ? 'Uploading...' : 'Choose File & Upload'}
              </span>
            </Button>
          </label>
        </div>
      </div>

      {/* Current CV */}
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-[#FF7A00]" /></div>
      ) : cvs.length === 0 ? (
        <div className="text-center py-8">
          <FileText className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">No CV uploaded yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {cvs.map((cv) => (
            <div key={cv.id} className="rounded-xl border border-border/50 bg-card p-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FF7A00]/10 text-[#FF7A00]">
                <FileText className="h-6 w-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-foreground truncate">{cv.originalName}</h4>
                  {cv.active && <Badge className="bg-[#FF7A00] text-white text-xs">Active</Badge>}
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-muted-foreground">v{cv.version}</span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1"><Download className="h-3 w-3" />{cv.downloadCount} downloads</span>
                  <span className="text-xs text-muted-foreground">{formatDate(cv.createdAt)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button variant="outline" size="sm" className="gap-1" onClick={() => window.open(`/uploads/cv/${cv.filename}`, '_blank')}>
                  <ExternalLink className="h-3.5 w-3.5" /> View
                </Button>
                <Button variant="outline" size="sm" className="gap-1" onClick={() => {
                  const link = document.createElement('a');
                  link.href = `/api/cv/download/${cv.id}`;
                  link.download = cv.originalName;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}>
                  <Download className="h-3.5 w-3.5" /> Download
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDeleteId(cv.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete CV?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently remove this CV. Make sure to upload a replacement if needed.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-white hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ─── Messages Tab ─────────────────────────────────────────────────
function MessagesTab() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch('/api/contact');
      if (res.ok) setMessages(await res.json());
    } catch {
      /* noop */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const toggleRead = async (msg: Message) => {
    try {
      const res = await fetch(`/api/contact/${msg.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ read: !msg.read }),
      });
      if (res.ok) fetchMessages();
    } catch {
      toast.error('Failed to update');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/contact/${deleteId}`, { method: 'DELETE' });
      if (res.ok) { toast.success('Message deleted'); fetchMessages(); }
      else toast.error('Failed to delete');
    } catch {
      toast.error('Something went wrong');
    } finally {
      setDeleteId(null);
    }
  };

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground">Messages</h2>
          {unreadCount > 0 && (
            <Badge className="bg-[#FF7A00] text-white">{unreadCount} unread</Badge>
          )}
        </div>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Message?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-white hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Message Detail Dialog */}
      <Dialog open={!!selectedMessage} onOpenChange={(v) => { if (!v) setSelectedMessage(null); }}>
        <DialogContent className="sm:max-w-lg" onInteractOutside={(e) => e.preventDefault()}>
          {selectedMessage && (
            <>
              <DialogTitle>{selectedMessage.subject}</DialogTitle>
              <DialogDescription>
                From {selectedMessage.name} ({selectedMessage.email})
              </DialogDescription>
              <div className="mt-2 space-y-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="secondary" className="text-xs">
                    <Mail className="h-3 w-3 mr-1" />
                    {selectedMessage.email}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{formatDate(selectedMessage.createdAt)}</span>
                </div>
                <Separator />
                <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                  {selectedMessage.message}
                </p>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => { toggleRead(selectedMessage); setSelectedMessage({ ...selectedMessage, read: !selectedMessage.read }); }}
                  className="gap-1"
                >
                  {selectedMessage.read ? <EyeOff className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                  {selectedMessage.read ? 'Mark Unread' : 'Mark Read'}
                </Button>
                <Button variant="outline" size="sm" className="gap-1" asChild>
                  <a href={`mailto:${selectedMessage.email}`}>
                    <Mail className="h-3.5 w-3.5" /> Reply
                  </a>
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-[#FF7A00]" /></div>
      ) : messages.length === 0 ? (
        <div className="text-center py-12">
          <MessageSquare className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">No messages yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-xl border bg-card p-4 cursor-pointer hover:border-[#FF7A00]/30 transition-colors ${!msg.read ? 'border-[#FF7A00]/30 bg-[#FF7A00]/5' : 'border-border/50'}`}
              onClick={() => { setSelectedMessage(msg); if (!msg.read) toggleRead(msg); }}
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF7A00]/10 text-[#FF7A00] text-sm font-bold">
                  {msg.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium truncate ${!msg.read ? 'text-foreground' : 'text-muted-foreground'}`}>{msg.name}</span>
                    {!msg.read && <span className="h-2 w-2 rounded-full bg-[#FF7A00] shrink-0" />}
                    <span className="text-xs text-muted-foreground/60 ml-auto shrink-0">{formatDate(msg.createdAt)}</span>
                  </div>
                  <p className="text-sm text-foreground truncate">{msg.subject}</p>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">{msg.message}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0 text-destructive"
                  onClick={(e) => { e.stopPropagation(); setDeleteId(msg.id); }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Media Tab ────────────────────────────────────────────────────
function MediaTab() {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [folderFilter, setFolderFilter] = useState('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const fetchFiles = useCallback(async () => {
    try {
      const url = folderFilter !== 'all' ? `/api/media?folder=${folderFilter}` : '/api/media';
      const res = await fetch(url);
      if (res.ok) setFiles(await res.json());
    } catch {
      /* noop */
    } finally {
      setLoading(false);
    }
  }, [folderFilter]);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const folders = ['all', ...Array.from(new Set(files.map((f) => f.folder)))];

  const filteredFiles = files.filter((f) =>
    searchQuery === '' ||
    f.originalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (f.altText && f.altText.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleUpload = async (fileList: FileList | File[]) => {
    setUploading(true);
    let successCount = 0;
    let failCount = 0;
    for (const file of Array.from(fileList)) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', folderFilter !== 'all' ? folderFilter : 'media');
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
        if (!uploadRes.ok) {
          failCount++;
          continue;
        }
        const uploadData = await uploadRes.json();

        await fetch('/api/media', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: uploadData.filename,
            originalName: uploadData.originalName,
            mimeType: uploadData.mimeType,
            size: uploadData.size,
            folder: folderFilter !== 'all' ? folderFilter : 'media',
          }),
        });
        successCount++;
      } catch {
        failCount++;
      }
    }
    if (successCount > 0) {
      toast.success(`${successCount} file(s) uploaded`);
      fetchFiles();
    }
    if (failCount > 0) {
      toast.error(`${failCount} file(s) failed to upload`);
    }
    if (successCount === 0 && failCount === 0) {
      toast.error('No files selected');
    }
    setUploading(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length > 0) handleUpload(e.dataTransfer.files);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/media/${deleteId}`, { method: 'DELETE' });
      if (res.ok) { toast.success('File deleted'); fetchFiles(); }
      else toast.error('Failed to delete');
    } catch {
      toast.error('Something went wrong');
    } finally {
      setDeleteId(null);
    }
  };

  const isImage = (mimeType: string) => mimeType.startsWith('image/');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-bold text-foreground">Media</h2>
      </div>

      {/* Upload Area */}
      <div
        className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${dragOver ? 'border-[#FF7A00] bg-[#FF7A00]/5' : 'border-border/70 bg-card'}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <Upload className="h-10 w-10 text-[#FF7A00]/50 mx-auto mb-3" />
        <h3 className="font-semibold text-foreground mb-1">Drag & Drop Files</h3>
        <p className="text-sm text-muted-foreground mb-4">or click to browse</p>
        <label>
          <input type="file" multiple onChange={(e) => e.target.files && handleUpload(e.target.files)} className="hidden" />
          <Button asChild disabled={uploading} className="bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white gap-2 cursor-pointer">
            <span>
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {uploading ? 'Uploading...' : 'Browse Files'}
            </span>
          </Button>
        </label>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={folderFilter} onValueChange={setFolderFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Filter by folder" />
          </SelectTrigger>
          <SelectContent>
            {folders.map((f) => (
              <SelectItem key={f} value={f}>{f === 'all' ? 'All Folders' : f}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete File?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently remove this file.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-white hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Files Grid */}
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-[#FF7A00]" /></div>
      ) : filteredFiles.length === 0 ? (
        <div className="text-center py-12">
          <ImageIcon className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">No files found</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredFiles.map((file) => (
            <div key={file.id} className="rounded-xl border border-border/50 bg-card overflow-hidden group">
              <div className="aspect-square bg-muted/30 flex items-center justify-center relative">
                {isImage(file.mimeType) ? (
                  <img src={`/uploads/${file.folder !== 'root' ? file.folder : 'uploads'}/${file.filename}`} alt={file.altText || file.originalName} className="w-full h-full object-cover" />
                ) : (
                  <FileText className="h-10 w-10 text-muted-foreground/30" />
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-1 right-1 h-7 w-7 bg-background/80 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => setDeleteId(file.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="p-2">
                <p className="text-xs font-medium text-foreground truncate">{file.originalName}</p>
                <p className="text-xs text-muted-foreground">{formatSize(file.size)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main Admin Dashboard ─────────────────────────────────────────
interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}

const INACTIVITY_KEY = 'admin_last_activity';

function touchActivity() {
  try {
    localStorage.setItem(INACTIVITY_KEY, Date.now().toString());
  } catch {
    // ignore
  }
}

export default function AdminDashboard({ isOpen, onClose, onLogout }: AdminDashboardProps) {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<NavItem>('dashboard');
  const [stats, setStats] = useState<Stats | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Track activity on any user interaction inside the dashboard
  useEffect(() => {
    if (!isOpen) return;
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'] as const;
    const handler = () => touchActivity();
    events.forEach((e) => window.addEventListener(e, handler, { passive: true }));
    return () => {
      events.forEach((e) => window.removeEventListener(e, handler));
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      fetch('/api/stats')
        .then((r) => (r.ok ? r.json() : null))
        .then(setStats)
        .catch(() => {});
    }
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardTab stats={stats} onNavigate={setActiveTab} />;
      case 'projects':
        return <ProjectsTab />;
      case 'designs':
        return <DesignsTab />;
      case 'cv':
        return <CVTab />;
      case 'messages':
        return <MessagesTab />;
      case 'media':
        return <MediaTab />;
      default:
        return <DashboardTab stats={stats} onNavigate={setActiveTab} />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex bg-background"
        >
          {/* Sidebar */}
          <motion.aside
            initial={{ x: -260 }}
            animate={{ x: 0, width: sidebarOpen ? 260 : 72 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="relative flex flex-col border-r border-border/50 bg-card shrink-0 overflow-hidden"
          >
            {/* Sidebar header */}
            <div className="flex items-center gap-2 px-4 h-16 border-b border-border/50">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FF7A00]/10 text-[#FF7A00] shrink-0">
                <LayoutDashboard className="h-5 w-5" />
              </div>
              {sidebarOpen && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="font-bold text-foreground text-sm truncate"
                >
                  Admin Panel
                </motion.span>
              )}
            </div>

            {/* Nav items */}
            <nav className="flex-1 p-2 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    activeTab === item.id
                      ? 'bg-[#FF7A00]/10 text-[#FF7A00]'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  {sidebarOpen && <span className="truncate">{item.label}</span>}
                  {item.id === 'messages' && sidebarOpen && stats && stats.unreadMessages > 0 && (
                    <Badge className="ml-auto bg-[#FF7A00] text-white text-xs h-5 min-w-[20px] flex items-center justify-center">
                      {stats.unreadMessages}
                    </Badge>
                  )}
                </button>
              ))}
            </nav>

            {/* Sidebar toggle */}
            <div className="p-2 border-t border-border/50">
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-center"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                <ChevronRight className={`h-4 w-4 transition-transform ${sidebarOpen ? 'rotate-180' : ''}`} />
              </Button>
            </div>

            {/* User info & Logout */}
            {sidebarOpen && session?.user && (
              <div className="p-3 border-t border-border/50 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FF7A00]/10 text-[#FF7A00] text-xs font-bold shrink-0">
                    {(session.user.name || 'A').charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{session.user.name || 'Admin'}</p>
                    <p className="text-xs text-muted-foreground truncate">{session.user.email}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start gap-2 text-red-500 hover:text-red-600 hover:bg-red-500/10"
                  onClick={onLogout}
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </div>
            )}
            {/* Collapsed sidebar logout icon */}
            {!sidebarOpen && (
              <div className="p-2 border-t border-border/50">
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-full text-red-500 hover:text-red-600 hover:bg-red-500/10"
                  onClick={onLogout}
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            )}
          </motion.aside>

          {/* Main content */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Top bar */}
            <header className="flex items-center justify-between h-16 px-4 sm:px-6 border-b border-border/50 bg-card shrink-0">
              <h1 className="text-lg font-bold text-foreground capitalize">{activeTab}</h1>
              <Button variant="ghost" size="sm" onClick={onClose} className="shrink-0 gap-2 text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back to Website</span>
              </Button>
            </header>

            {/* Content area */}
            <ScrollArea className="flex-1">
              <div className="p-4 sm:p-6 lg:p-8">
                {renderContent()}
              </div>
            </ScrollArea>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

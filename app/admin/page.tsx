"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Shield,
  Lock,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Loader2,
  Trophy,
  Calendar,
  MapPin,
  ExternalLink,
  Star,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type { Tournament } from "@/app/events/page";

const emptyForm = {
  title: "",
  category: "classical",
  status: "upcoming",
  date: "",
  endDate: "",
  time: "09:00 AM",
  location: "",
  district: "Hyderabad",
  prizePool: "",
  entryFee: "",
  timeControl: "",
  rounds: "",
  participants: "",
  registrationLink: "",
  contactPhone: "",
  description: "",
  imageUrl: "",
  imagePublicId: "",
  featured: false,
};

export default function AdminPage() {
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    checkSession();
  }, []);

  async function checkSession() {
    try {
      setAuthLoading(true);
      const res = await fetch("/api/admin/session", { cache: "no-store" });
      const data = await res.json();
      setAuthenticated(Boolean(data.authenticated));
      if (data.authenticated) {
        fetchTournaments();
      }
    } catch {
      setAuthenticated(false);
    } finally {
      setAuthLoading(false);
    }
  }

  async function fetchTournaments() {
    try {
      setLoadingEvents(true);
      const res = await fetch("/api/events", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && Array.isArray(data.tournaments)) {
        setTournaments(data.tournaments);
      } else if (data.error) {
        setFeedback({ type: "error", message: data.error });
      }
    } catch {
      setFeedback({ type: "error", message: "Failed to load tournaments." });
    } finally {
      setLoadingEvents(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Invalid password.");
      } else {
        setAuthenticated(true);
        setPassword("");
        fetchTournaments();
      }
    } catch {
      setLoginError("Failed to connect to server.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setTournaments([]);
    setForm(emptyForm);
    setEditingId(null);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setFeedback(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Cloudinary image upload failed.",
        });
      } else {
        setForm((prev) => ({
          ...prev,
          imageUrl: data.url,
          imagePublicId: data.publicId || "",
        }));
        setFeedback({
          type: "success",
          message: "Tournament image uploaded to Cloudinary!",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        message: "Error uploading image to Cloudinary.",
      });
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!form.imageUrl) {
      setFeedback({
        type: "error",
        message: "Please upload a tournament image to Cloudinary first.",
      });
      return;
    }

    setSaving(true);
    try {
      const endpoint = editingId ? `/api/events/${editingId}` : "/api/events";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          rounds: form.rounds ? Number(form.rounds) : null,
          endDate: form.endDate || null,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Failed to save tournament.",
        });
      } else {
        setFeedback({
          type: "success",
          message: editingId
            ? "Tournament updated successfully!"
            : "Tournament posted successfully!",
        });
        setForm(emptyForm);
        setEditingId(null);
        fetchTournaments();
      }
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while saving tournament.",
      });
    } finally {
      setSaving(false);
    }
  }

  function startEdit(t: Tournament) {
    setEditingId(t.id);
    setForm({
      title: t.title,
      category: t.category,
      status: t.status,
      date: t.date ? new Date(t.date).toISOString().split("T")[0] : "",
      endDate: t.endDate ? new Date(t.endDate).toISOString().split("T")[0] : "",
      time: t.time,
      location: t.location,
      district: t.district,
      prizePool: t.prizePool,
      entryFee: t.entryFee,
      timeControl: t.timeControl || "",
      rounds: t.rounds ? String(t.rounds) : "",
      participants: t.participants || "",
      registrationLink: t.registrationLink || "",
      contactPhone: t.contactPhone || "",
      description: t.description,
      imageUrl: t.imageUrl,
      imagePublicId: "",
      featured: t.featured,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this tournament?")) return;
    setFeedback(null);
    try {
      const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
      if (res.ok) {
        setFeedback({ type: "success", message: "Tournament deleted." });
        if (editingId === id) {
          setEditingId(null);
          setForm(emptyForm);
        }
        fetchTournaments();
      } else {
        const data = await res.json();
        setFeedback({
          type: "error",
          message: data.error || "Failed to delete tournament.",
        });
      }
    } catch {
      setFeedback({ type: "error", message: "Failed to delete tournament." });
    }
  }

  async function toggleFeatured(t: Tournament) {
    try {
      const res = await fetch(`/api/events/${t.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: !t.featured }),
      });
      if (res.ok) {
        fetchTournaments();
      }
    } catch {
      // ignore
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 pt-24">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 px-4 pt-24 pb-12">
        <Card className="w-full max-w-md border-amber-400/20 bg-white/95 backdrop-blur-md shadow-2xl rounded-2xl">
          <CardHeader className="text-center space-y-3 pb-4">
            <div className="w-16 h-16 rounded-2xl overflow-hidden mx-auto border-2 border-amber-400 shadow-md">
              <Image
                src="/logo.jpeg"
                alt="Telangana Chess Events Logo"
                width={64}
                height={64}
                className="object-cover w-full h-full"
              />
            </div>
            <div className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-100 px-3 py-1 rounded-full mx-auto">
              <Lock className="w-3.5 h-3.5" />
              <span>Protected Admin Area</span>
            </div>
            <CardTitle className="text-2xl font-bold text-slate-900">
              Admin Panel Login
            </CardTitle>
            <p className="text-sm text-slate-600">
              Enter the admin password configured in your environment to post and
              manage Telangana Chess tournaments.
            </p>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="admin-password">Admin Password</Label>
                <Input
                  id="admin-password"
                  type="password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              {loginError && (
                <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <Button
                type="submit"
                disabled={loggingIn}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white py-5 rounded-xl font-semibold"
              >
                {loggingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <Shield className="w-4 h-4 mr-2" />
                    Unlock Admin Panel
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 space-y-8">
        {/* Top Bar */}
        <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl overflow-hidden border border-amber-400/50 flex-shrink-0">
              <Image
                src="/logo.jpeg"
                alt="Logo"
                width={48}
                height={48}
                className="object-cover w-full h-full"
              />
            </div>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                Tournament Admin Panel
              </h1>
              <p className="text-slate-300 text-sm">
                Post, edit, and manage Telangana Chess Events (Neon + Prisma +
                Cloudinary)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/events">
              <Button
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                View Events Page <ExternalLink className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
            <Button
              onClick={handleLogout}
              variant="destructive"
              className="bg-red-600 hover:bg-red-700"
            >
              <LogOut className="w-4 h-4 mr-1.5" />
              Logout
            </Button>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div
            className={`flex items-center gap-2.5 p-4 rounded-xl border text-sm font-medium ${
              feedback.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Create / Edit Form */}
          <Card className="lg:col-span-5 rounded-2xl border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="flex items-center justify-between text-lg">
                <span className="flex items-center gap-2">
                  {editingId ? (
                    <>
                      <Pencil className="w-5 h-5 text-blue-600" />
                      Edit Tournament
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5 text-blue-600" />
                      Post New Tournament
                    </>
                  )}
                </span>
                {editingId && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingId(null);
                      setForm(emptyForm);
                    }}
                  >
                    Cancel Edit
                  </Button>
                )}
              </CardTitle>
            </CardHeader>

            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Cloudinary Image Upload */}
                <div className="space-y-2">
                  <Label>Tournament Poster / Image (Cloudinary)</Label>
                  <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center bg-slate-50 hover:bg-slate-100/70 transition-colors">
                    {form.imageUrl ? (
                      <div className="space-y-3">
                        <div className="relative h-44 w-full rounded-lg overflow-hidden bg-slate-900">
                          <Image
                            src={form.imageUrl}
                            alt="Tournament Preview"
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex items-center justify-center gap-2">
                          <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold bg-white border border-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-50">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Replace Image</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleImageUpload}
                              disabled={uploadingImage}
                            />
                          </label>
                        </div>
                      </div>
                    ) : (
                      <label className="cursor-pointer flex flex-col items-center justify-center py-4 space-y-2">
                        {uploadingImage ? (
                          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                        ) : (
                          <Upload className="w-8 h-8 text-slate-400" />
                        )}
                        <span className="text-sm font-medium text-slate-700">
                          {uploadingImage
                            ? "Uploading to Cloudinary..."
                            : "Click to upload tournament poster"}
                        </span>
                        <span className="text-xs text-slate-500">
                          PNG, JPG, WEBP up to 10MB
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleImageUpload}
                          disabled={uploadingImage}
                        />
                      </label>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="title">Tournament Title *</Label>
                  <Input
                    id="title"
                    placeholder="e.g. Telangana State Open FIDE Rapid 2026"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Category</Label>
                    <Select
                      value={form.category}
                      onValueChange={(v) => setForm({ ...form, category: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="classical">Classical</SelectItem>
                        <SelectItem value="rapid">Rapid</SelectItem>
                        <SelectItem value="blitz">Blitz</SelectItem>
                        <SelectItem value="fide-rated">FIDE Rated</SelectItem>
                        <SelectItem value="youth">Youth / Age Group</SelectItem>
                        <SelectItem value="workshop">Workshop</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Status</Label>
                    <Select
                      value={form.status}
                      onValueChange={(v) => setForm({ ...form, status: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="upcoming">Upcoming</SelectItem>
                        <SelectItem value="ongoing">Ongoing</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="date">Start Date *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="endDate">End Date (Optional)</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={form.endDate}
                      onChange={(e) =>
                        setForm({ ...form, endDate: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="time">Reporting Time *</Label>
                    <Input
                      id="time"
                      placeholder="09:00 AM"
                      value={form.time}
                      onChange={(e) => setForm({ ...form, time: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="district">District</Label>
                    <Input
                      id="district"
                      placeholder="Hyderabad"
                      value={form.district}
                      onChange={(e) =>
                        setForm({ ...form, district: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="location">Venue / Location *</Label>
                  <Input
                    id="location"
                    placeholder="e.g. LB Stadium Indoor Hall, Hyderabad"
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="prizePool">Prize Pool</Label>
                    <Input
                      id="prizePool"
                      placeholder="e.g. ₹1,00,000"
                      value={form.prizePool}
                      onChange={(e) =>
                        setForm({ ...form, prizePool: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="entryFee">Entry Fee</Label>
                    <Input
                      id="entryFee"
                      placeholder="e.g. ₹600"
                      value={form.entryFee}
                      onChange={(e) =>
                        setForm({ ...form, entryFee: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="timeControl">Time Control</Label>
                    <Input
                      id="timeControl"
                      placeholder="15m + 10s"
                      value={form.timeControl}
                      onChange={(e) =>
                        setForm({ ...form, timeControl: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="rounds">Rounds</Label>
                    <Input
                      id="rounds"
                      type="number"
                      min={1}
                      placeholder="7"
                      value={form.rounds}
                      onChange={(e) =>
                        setForm({ ...form, rounds: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="participants">Capacity</Label>
                    <Input
                      id="participants"
                      placeholder="200+"
                      value={form.participants}
                      onChange={(e) =>
                        setForm({ ...form, participants: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="registrationLink">Registration Link</Label>
                    <Input
                      id="registrationLink"
                      placeholder="https://..."
                      value={form.registrationLink}
                      onChange={(e) =>
                        setForm({ ...form, registrationLink: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="contactPhone">Contact Phone</Label>
                    <Input
                      id="contactPhone"
                      placeholder="+91 9864646481"
                      value={form.contactPhone}
                      onChange={(e) =>
                        setForm({ ...form, contactPhone: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="description">Description &amp; Rules *</Label>
                  <Textarea
                    id="description"
                    rows={4}
                    placeholder="Age categories, tie-break rules, reporting time, and prize breakdown..."
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    required
                  />
                </div>

                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm({ ...form, featured: e.target.checked })
                    }
                    className="rounded border-slate-300"
                  />
                  <span>Feature this tournament on the Home &amp; Events page</span>
                </label>

                <Button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-5 rounded-xl font-semibold"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : editingId ? (
                    "Update Tournament"
                  ) : (
                    "Publish Tournament"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Posted Tournaments List */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                Posted Tournaments ({tournaments.length})
              </h2>
              <Button variant="outline" size="sm" onClick={fetchTournaments}>
                Refresh
              </Button>
            </div>

            {loadingEvents ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-32 bg-white rounded-2xl border animate-pulse"
                  />
                ))}
              </div>
            ) : tournaments.length === 0 ? (
              <Card className="rounded-2xl border-dashed border-slate-300 p-10 text-center">
                <Trophy className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                <p className="font-semibold text-slate-700">
                  No tournaments posted yet
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Use the form on the left to upload a poster to Cloudinary and
                  publish your first tournament.
                </p>
              </Card>
            ) : (
              <div className="space-y-4">
                {tournaments.map((t) => (
                  <Card
                    key={t.id}
                    className="rounded-2xl border-slate-200 overflow-hidden shadow-sm"
                  >
                    <div className="flex flex-col sm:flex-row">
                      <div className="relative w-full sm:w-44 h-40 sm:h-auto bg-slate-900 flex-shrink-0">
                        <Image
                          src={t.imageUrl || "/chess-tournament.png"}
                          alt={t.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <Badge className="bg-amber-100 text-amber-800 capitalize">
                              {t.category.replace("-", " ")}
                            </Badge>
                            <Badge variant="outline" className="capitalize">
                              {t.status}
                            </Badge>
                            {t.featured && (
                              <Badge className="bg-purple-600 text-white">
                                Featured
                              </Badge>
                            )}
                          </div>
                          <h3 className="font-bold text-lg text-slate-900">
                            {t.title}
                          </h3>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 mt-1.5">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-blue-600" />
                              {new Date(t.date).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-blue-600" />
                              {t.location}, {t.district}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                          <div className="text-xs font-semibold text-emerald-700">
                            Prize: {t.prizePool} • Fee: {t.entryFee}
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => toggleFeatured(t)}
                              title="Toggle Featured"
                            >
                              <Star
                                className={`w-3.5 h-3.5 ${
                                  t.featured
                                    ? "fill-amber-400 text-amber-500"
                                    : "text-slate-400"
                                }`}
                              />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => startEdit(t)}
                            >
                              <Pencil className="w-3.5 h-3.5 mr-1" />
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDelete(t.id)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

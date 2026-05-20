import { useState, useRef, useEffect } from “react”;
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from “recharts”;

// ─── SUPABASE CONFIG ───────────────────────────────────────────────────────────
const SUPABASE_URL = “https://ncvmxazehhbglrdmlffq.supabase.co”;
const SUPABASE_ANON_KEY = “sb_publishable_dtZHpHKKiwjUZ-u6xxsquA_inlNPqwF”;

// REST API helper (anon key — RLS ile korunuyor)
const sbRest = async (path, method = “GET”, body = null, token = null) => {
const authKey = token || SUPABASE_ANON_KEY;
const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
method,
headers: {
apikey: SUPABASE_ANON_KEY,
Authorization: `Bearer ${authKey}`,
“Content-Type”: “application/json”,
…(method === “POST” || method === “PATCH” ? { Prefer: “return=representation” } : {}),
},
body: body ? JSON.stringify(body) : undefined,
});
if (!r.ok) { console.error(“sbRest error”, method, path, await r.text().catch(() => “”)); return null; }
return method === “DELETE” ? null : r.json().catch(() => null);
};

// Auth helper
const sbAuth = async (endpoint, body) => {
const r = await fetch(`${SUPABASE_URL}/auth/v1/${endpoint}`, {
method: “POST”,
headers: { apikey: SUPABASE_ANON_KEY, “Content-Type”: “application/json” },
body: JSON.stringify(body),
});
return r.json();
};

// Token’lı REST çağrısı için kısa alias
const sbT = (token) => ({
get: (path) => sbRest(path, “GET”, null, token),
post: (path, body) => sbRest(path, “POST”, body, token),
patch: (path, body) => sbRest(path, “PATCH”, body, token),
delete: (path) => sbRest(path, “DELETE”, null, token),
});

// ─── COACH CONFIG ────────────────────────────────────────────────────────────
const COACH_UID = “242ea77b-8be4-44dd-a128-14c5f6c78d6c”;
const COACH_EMAIL = “hawktolga77@icloud.com”;

// ─── WORKOUT PROGRAMS ─────────────────────────────────────────────────────────
const PROGRAMS = {
“Push-Pull-Leg (Haftada 5)”: {
id: “ppl5”,
days: [
{
name: “Push A”, exercises: [
{ name: “Bench Press”, sets: “4×5 + 1×10” },
{ name: “Shoulder Press”, sets: “3×8-12” },
{ name: “Incline DB Press”, sets: “3×8-12” },
{ name: “Triceps OHP (2 bar)”, sets: “3×8-12” },
{ name: “Lateral Raise”, sets: “4×12-15” },
{ name: “Triceps Pushdown”, sets: “3×8-12” },
]
},
{
name: “Pull A”, exercises: [
{ name: “Chest Sported Row”, sets: “5×6-8” },
{ name: “Lat Pulldown (wide)”, sets: “3×8-12” },
{ name: “Cable Row (varyant)”, sets: “3×8-12” },
{ name: “Face Pull”, sets: “5×15-20” },
{ name: “Incline Curl”, sets: “4×8-10” },
{ name: “Hammer Curl”, sets: “4×8-10” },
]
},
{
name: “Leg Day”, exercises: [
{ name: “Hack Squat / Leg Press”, sets: “5×6-8” },
{ name: “Leg Extension”, sets: “3×8-12” },
{ name: “Leg Curl”, sets: “3×8-12” },
{ name: “Calf Raise”, sets: “5×12-15” },
]
},
{ name: “Rest Day”, exercises: [] },
{
name: “Push B”, exercises: [
{ name: “Shoulder Press”, sets: “4×5 + 1×10” },
{ name: “Bench Press”, sets: “3×8-12” },
{ name: “Incline Chest Press”, sets: “3×8-12” },
{ name: “Chest Fly”, sets: “3×12-15” },
{ name: “Lateral Raise”, sets: “4×12-15” },
{ name: “Skull Crusher”, sets: “3×8-12” },
]
},
{
name: “Pull B”, exercises: [
{ name: “Lat Pulldown (wide)”, sets: “5×6-8” },
{ name: “Cable Row (varyant)”, sets: “3×8-12” },
{ name: “Back Extension”, sets: “3×8-12” },
{ name: “Face Pull”, sets: “5×12-15” },
{ name: “Preacher Curl”, sets: “3×8-10” },
{ name: “Reverse Curl”, sets: “3×8-10” },
]
},
{ name: “Rest Day”, exercises: [] },
]
},
“Upper-Lower (4 Günlük)”: {
id: “ul4”,
days: [
{
name: “Upper Day A”, exercises: [
{ name: “Incline Press”, sets: “3×6-8” },
{ name: “Seated Cable Fly”, sets: “3×8-12” },
{ name: “Chest Sported Row”, sets: “2×6-8” },
{ name: “Lat Pulldown”, sets: “3×8-12” },
{ name: “Lateral Raise”, sets: “4×8-12” },
{ name: “Preacher Curl”, sets: “3×8-10” },
{ name: “OHP Triceps (2 bar)”, sets: “3×8-10” },
]
},
{
name: “Lower Day A”, exercises: [
{ name: “Leg Extension”, sets: “3×8-10” },
{ name: “Leg Curl”, sets: “3×8-10” },
{ name: “Hack Squat / Leg Press”, sets: “3×8-10” },
{ name: “Calf Raise”, sets: “5×12-15” },
]
},
{
name: “Upper Day B”, exercises: [
{ name: “Machine Chest”, sets: “3×6-8” },
{ name: “Shoulder Press”, sets: “3×8-12” },
{ name: “Chest Sported Row”, sets: “2×6-8” },
{ name: “Lat Pulldown”, sets: “3×8-12” },
{ name: “Lateral Raise”, sets: “4×8-12” },
{ name: “Incline Curl”, sets: “3×8-10” },
{ name: “Skull Crusher”, sets: “3×8-10” },
]
},
{
name: “Lower Day B”, exercises: [
{ name: “Leg Extension”, sets: “3×12-15” },
{ name: “Leg Curl”, sets: “3×12-15” },
{ name: “Hack Squat / Leg Press”, sets: “3×10-12” },
{ name: “Calf Raise”, sets: “5×12-15” },
]
},
]
},
“Push-Pull-Leg Low Volume (Haftada 5)”: {
id: “ppllv”,
days: [
{
name: “Push A”, exercises: [
{ name: “Incline Bench Press”, sets: “2×6-8” },
{ name: “Chest Press Machine”, sets: “2×8-10” },
{ name: “Chest Fly”, sets: “2×8-12” },
{ name: “Lateral Raise”, sets: “4×8-12” },
{ name: “Rear Delt Fly”, sets: “4×10-12” },
{ name: “Triceps OHP (2 bar)”, sets: “2×8-12” },
{ name: “Triceps Pushdown”, sets: “2×10-12” },
]
},
{
name: “Pull A”, exercises: [
{ name: “Lat Pulldown (wide)”, sets: “2×8-10” },
{ name: “Sported Row”, sets: “2×8-10” },
{ name: “Cable Row”, sets: “2×8-10” },
{ name: “Preacher Curl”, sets: “3×8-10” },
{ name: “Reverse Curl”, sets: “3×8-10” },
]
},
{
name: “Leg Day”, exercises: [
{ name: “Leg Extension”, sets: “3×8-10” },
{ name: “Leg Curl”, sets: “3×8-10” },
{ name: “Hack Squat / Leg Press”, sets: “3×8-10” },
{ name: “Calf Raise”, sets: “5×12-15” },
]
},
{
name: “Push B”, exercises: [
{ name: “Shoulder Press”, sets: “2×6-8” },
{ name: “Lateral Raise”, sets: “4×8-12” },
{ name: “Rear Delt Fly”, sets: “4×10-12” },
{ name: “Incline Bench Press”, sets: “3×10” },
{ name: “Chest Fly”, sets: “3×10-12” },
{ name: “Triceps OHP (2 bar)”, sets: “2×8-12” },
{ name: “Triceps Pushdown”, sets: “2×10-12” },
]
},
{
name: “Pull B”, exercises: [
{ name: “Lat Pulldown (wide)”, sets: “3×10-12” },
{ name: “Sported Row”, sets: “3×10-12” },
{ name: “Back Extension”, sets: “2×8-10” },
{ name: “Incline Curl”, sets: “3×8-10” },
{ name: “Hammer Curl”, sets: “3×8-10” },
]
},
]
},
“Upper-Lower-Off-Push-Pull-Leg-Off (Haftada 6)”: {
id: “ul6ppl”,
days: [
{
name: “Upper Day”, exercises: [
{ name: “Incline Bench Press”, sets: “2×6-8” },
{ name: “Machine Bench Press”, sets: “2×8-10” },
{ name: “Chest Sported Row”, sets: “2×6-8” },
{ name: “Lat Pulldown”, sets: “2×8-10” },
{ name: “Shoulder Press”, sets: “2×8-10” },
{ name: “Lateral Raise”, sets: “3×8-12” },
{ name: “Preacher Curl”, sets: “2×8-10” },
{ name: “Triceps Pushdown”, sets: “2×8-10” },
]
},
{
name: “Lower Day”, exercises: [
{ name: “Hack Squat / Leg Press”, sets: “3×8-10” },
{ name: “Leg Extension”, sets: “3×8-10” },
{ name: “Leg Curl”, sets: “3×8-10” },
{ name: “Calf Raise”, sets: “3×12-15” },
]
},
{ name: “Rest Day”, exercises: [] },
{
name: “Push”, exercises: [
{ name: “Incline Bench Press”, sets: “2×6-8” },
{ name: “Chest Press Machine”, sets: “2×8-10” },
{ name: “Chest Fly”, sets: “2×8-12” },
{ name: “Lateral Raise”, sets: “4×8-12” },
{ name: “Rear Delt Fly”, sets: “4×10-12” },
{ name: “Triceps OHP (2 bar)”, sets: “2×8-12” },
{ name: “Triceps Pushdown”, sets: “2×10-12” },
]
},
{
name: “Pull”, exercises: [
{ name: “Lat Pulldown”, sets: “3×8-12” },
{ name: “Cable Row”, sets: “3×8-12” },
{ name: “Sported Row”, sets: “2×8-10” },
{ name: “Back Extension”, sets: “2×8-10” },
{ name: “Incline Curl”, sets: “3×8-10” },
{ name: “Preacher Curl”, sets: “3×8-10” },
{ name: “Reverse Curl”, sets: “2×8-10” },
]
},
{
name: “Leg Day”, exercises: [
{ name: “Leg Extension”, sets: “2×12-15” },
{ name: “Leg Curl”, sets: “2×12-15” },
{ name: “Leg Press”, sets: “2×12-15” },
{ name: “Calf Raise”, sets: “5×15-20” },
]
},
{ name: “Rest Day”, exercises: [] },
]
},
“Üst Vücut Odaklı 4 Gün (Bacak Yok) - Yüksek Vol.”: {
id: “upper4hv”,
days: [
{
name: “Push A”, exercises: [
{ name: “Bench Press”, sets: “4×5 + 1×10” },
{ name: “Shoulder Press”, sets: “3×8-12” },
{ name: “Incline DB Press”, sets: “3×8-12” },
{ name: “Triceps OHP (2 bar)”, sets: “3×8-12” },
{ name: “Lateral Raise”, sets: “4×12-15” },
{ name: “Triceps Pushdown”, sets: “3×8-12” },
]
},
{
name: “Pull A”, exercises: [
{ name: “Chest Sported Row”, sets: “5×6-8” },
{ name: “Lat Pulldown (wide)”, sets: “3×8-12” },
{ name: “Cable Row (varyant)”, sets: “3×8-12” },
{ name: “Face Pull”, sets: “5×15-20” },
{ name: “Incline Curl”, sets: “4×8-10” },
{ name: “Hammer Curl”, sets: “4×8-10” },
]
},
{
name: “Push B”, exercises: [
{ name: “Shoulder Press”, sets: “4×5 + 1×10” },
{ name: “Bench Press”, sets: “3×8-12” },
{ name: “Incline Chest Press”, sets: “3×8-12” },
{ name: “Chest Fly”, sets: “3×12-15” },
{ name: “Lateral Raise”, sets: “4×12-15” },
{ name: “Skull Crusher”, sets: “3×8-12” },
]
},
{
name: “Pull B”, exercises: [
{ name: “Lat Pulldown (wide)”, sets: “5×6-8” },
{ name: “Cable Row (varyant)”, sets: “3×8-12” },
{ name: “Back Extension”, sets: “3×8-12” },
{ name: “Face Pull”, sets: “5×12-15” },
{ name: “Preacher Curl”, sets: “3×8-10” },
{ name: “Reverse Curl”, sets: “3×8-10” },
]
},
]
},
“Üst Vücut Odaklı 4 Gün (Bacak Yok) - Düşük Vol.”: {
id: “upper4lv”,
days: [
{
name: “Push A”, exercises: [
{ name: “Incline Bench Press”, sets: “2×6-8” },
{ name: “Chest Press Machine”, sets: “2×8-10” },
{ name: “Chest Fly”, sets: “2×8-12” },
{ name: “Lateral Raise”, sets: “4×8-12” },
{ name: “Rear Delt Fly”, sets: “4×10-12” },
{ name: “Triceps OHP (2 bar)”, sets: “2×8-12” },
{ name: “Triceps Pushdown”, sets: “2×10-12” },
]
},
{
name: “Pull A (1)”, exercises: [
{ name: “Lat Pulldown (wide)”, sets: “2×8-10” },
{ name: “Sported Row”, sets: “2×8-10” },
{ name: “Cable Row”, sets: “2×8-10” },
{ name: “Preacher Curl”, sets: “3×8-10” },
{ name: “Reverse Curl”, sets: “3×8-10” },
]
},
{
name: “Push A (2)”, exercises: [
{ name: “Shoulder Press”, sets: “2×6-8” },
{ name: “Lateral Raise”, sets: “4×8-12” },
{ name: “Rear Delt Fly”, sets: “4×10-12” },
{ name: “Incline Bench Press”, sets: “3×10” },
{ name: “Chest Fly”, sets: “3×10-12” },
{ name: “Triceps OHP (2 bar)”, sets: “2×8-12” },
{ name: “Triceps Pushdown”, sets: “2×10-12” },
]
},
{
name: “Pull A (2)”, exercises: [
{ name: “Lat Pulldown (wide)”, sets: “3×10-12” },
{ name: “Sported Row”, sets: “3×10-12” },
{ name: “Back Extension”, sets: “2×8-10” },
{ name: “Incline Curl”, sets: “3×8-10” },
{ name: “Hammer Curl”, sets: “3×8-10” },
]
},
]
},
“Upper-Lower-Off-Upper-Lower-Arm-Off (5 Günlük)”: {
id: “ul5arm”,
days: [
{
name: “Upper Day A”, exercises: [
{ name: “Incline Bench Press”, sets: “2×6-8” },
{ name: “Machine Bench Press”, sets: “2×6-8” },
{ name: “Chest Sported Row”, sets: “2×6-8” },
{ name: “Lat Pulldown”, sets: “2×6-8” },
{ name: “Shoulder Press”, sets: “2×6-8” },
{ name: “Lateral Raise”, sets: “3×8-12” },
{ name: “Preacher Curl”, sets: “1×8-10” },
{ name: “Triceps Pushdown”, sets: “1×8-10” },
]
},
{
name: “Lower Day A”, exercises: [
{ name: “Hack Squat / Leg Press”, sets: “3×8-10” },
{ name: “Leg Extension”, sets: “3×8-10” },
{ name: “Leg Curl”, sets: “3×8-10” },
{ name: “Calf Raise”, sets: “3×12-15” },
]
},
{
name: “Upper Day B”, exercises: [
{ name: “Incline Bench Press”, sets: “2×10-12” },
{ name: “Machine Chest Fly”, sets: “2×10-12” },
{ name: “Chest Sported Row”, sets: “2×10-12” },
{ name: “Lat Pulldown”, sets: “2×10-12” },
{ name: “Shoulder Press”, sets: “2×10-12” },
{ name: “Lateral Raise”, sets: “3×12-15” },
{ name: “Preacher Curl”, sets: “1×10-12” },
{ name: “Triceps Pushdown”, sets: “1×10-12” },
]
},
{
name: “Lower Day B”, exercises: [
{ name: “Leg Extension”, sets: “2×12-15” },
{ name: “Leg Curl”, sets: “2×12-15” },
{ name: “Leg Press”, sets: “2×12-15” },
{ name: “Calf Raise”, sets: “5×15-20” },
]
},
{
name: “Arm Day”, exercises: [
{ name: “Lateral Raise”, sets: “4×8-12” },
{ name: “Rear Delt”, sets: “4×10-12” },
{ name: “Incline Curl”, sets: “3×8-10” },
{ name: “Triceps OHP (2 bar)”, sets: “3×8-10” },
{ name: “Hammer Curl”, sets: “3×8-10” },
{ name: “Skull Crusher”, sets: “3×8-10” },
{ name: “Reverse Curl”, sets: “2×8-10” },
{ name: “Triceps Pushdown”, sets: “2×8-10” },
]
},
]
},
};

// ─── FOOD LIBRARY (TAM PDF VERİTABANI) ───────────────────────────────────────
const FOOD_LIBRARY_DEFAULT = [
// 1. Kompleks Karbonhidratlar & Tahıllar
{ id: “f1”,  cat: “Tahıllar”, name: “Cream of Rice (Pirinç Kreması)”, cal: 355, p: 7.0, c: 79.0, f: 0.5, per: 100 },
{ id: “f2”,  cat: “Tahıllar”, name: “Pirinç Unu”, cal: 360, p: 6.0, c: 80.0, f: 0.7, per: 100 },
{ id: “f3”,  cat: “Tahıllar”, name: “Basmati Pirinç (çiğ)”, cal: 355, p: 8.5, c: 77.0, f: 0.5, per: 100 },
{ id: “f4”,  cat: “Tahıllar”, name: “Baldo Pirinç (çiğ)”, cal: 350, p: 7.0, c: 78.0, f: 0.6, per: 100 },
{ id: “f5”,  cat: “Tahıllar”, name: “Osmancık Pirinç (çiğ)”, cal: 352, p: 7.2, c: 77.5, f: 0.5, per: 100 },
{ id: “f6”,  cat: “Tahıllar”, name: “Jasmin Pirinç (çiğ)”, cal: 354, p: 7.1, c: 78.5, f: 0.4, per: 100 },
{ id: “f7”,  cat: “Tahıllar”, name: “Esmer Pirinç (kepekli)”, cal: 362, p: 7.5, c: 76.2, f: 2.7, per: 100 },
{ id: “f8”,  cat: “Tahıllar”, name: “Yulaf Ezmesi (ince)”, cal: 356, p: 12.6, c: 60.7, f: 7.0, per: 100 },
{ id: “f9”,  cat: “Tahıllar”, name: “Yulaf Unu”, cal: 370, p: 12.5, c: 60.0, f: 7.0, per: 100 },
{ id: “f10”, cat: “Tahıllar”, name: “Bulgur (pilavlık)”, cal: 342, p: 12.5, c: 65.0, f: 1.5, per: 100 },
{ id: “f11”, cat: “Tahıllar”, name: “Bulgur (köftelik/ince)”, cal: 345, p: 12.0, c: 66.2, f: 1.3, per: 100 },
{ id: “f12”, cat: “Tahıllar”, name: “Karabuğday (Greçka)”, cal: 343, p: 13.2, c: 71.5, f: 3.4, per: 100 },
{ id: “f13”, cat: “Tahıllar”, name: “Kinoa”, cal: 368, p: 14.1, c: 64.0, f: 6.0, per: 100 },
{ id: “f14”, cat: “Tahıllar”, name: “Kuskus”, cal: 356, p: 12.8, c: 72.4, f: 0.6, per: 100 },
{ id: “f15”, cat: “Tahıllar”, name: “Makarna (durum buğdayı)”, cal: 357, p: 12.0, c: 73.0, f: 1.5, per: 100 },
{ id: “f16”, cat: “Tahıllar”, name: “Tam Buğday Makarna”, cal: 348, p: 14.0, c: 66.0, f: 2.5, per: 100 },
{ id: “f17”, cat: “Tahıllar”, name: “Erişte (ev yapımı, yumurtalı)”, cal: 385, p: 14.2, c: 71.0, f: 4.1, per: 100 },
{ id: “f18”, cat: “Tahıllar”, name: “İrmik”, cal: 360, p: 12.7, c: 72.8, f: 1.0, per: 100 },
// 2. Baklagiller
{ id: “f19”, cat: “Baklagiller”, name: “Kırmızı Mercimek (kuru)”, cal: 322, p: 25.0, c: 42.0, f: 1.6, per: 100 },
{ id: “f20”, cat: “Baklagiller”, name: “Yeşil Mercimek (kuru)”, cal: 334, p: 24.5, c: 45.0, f: 1.0, per: 100 },
{ id: “f21”, cat: “Baklagiller”, name: “Sarı Mercimek (kuru)”, cal: 325, p: 24.0, c: 44.0, f: 1.5, per: 100 },
{ id: “f22”, cat: “Baklagiller”, name: “Nohut (kuru)”, cal: 364, p: 19.0, c: 61.0, f: 6.0, per: 100 },
{ id: “f23”, cat: “Baklagiller”, name: “Kuru Fasulye”, cal: 337, p: 22.0, c: 58.0, f: 1.5, per: 100 },
{ id: “f24”, cat: “Baklagiller”, name: “Barbunya (kuru)”, cal: 347, p: 21.4, c: 60.0, f: 1.2, per: 100 },
{ id: “f25”, cat: “Baklagiller”, name: “Yeşil Bezelye (kuru)”, cal: 342, p: 24.5, c: 60.3, f: 1.2, per: 100 },
{ id: “f26”, cat: “Baklagiller”, name: “Soya Fasulyesi (kuru)”, cal: 446, p: 36.5, c: 30.2, f: 20.0, per: 100 },
{ id: “f27”, cat: “Baklagiller”, name: “Börülce (kuru)”, cal: 336, p: 23.5, c: 60.0, f: 1.3, per: 100 },
// 3. Hayvansal Protein
{ id: “f28”, cat: “Protein”, name: “Tavuk Göğsü (çiğ)”, cal: 120, p: 22.5, c: 0, f: 2.6, per: 100 },
{ id: “f29”, cat: “Protein”, name: “Tavuk But/Baget (çiğ)”, cal: 119, p: 19.7, c: 0, f: 4.0, per: 100 },
{ id: “f30”, cat: “Protein”, name: “Tavuk Pirzola (çiğ)”, cal: 140, p: 19.0, c: 0, f: 7.0, per: 100 },
{ id: “f31”, cat: “Protein”, name: “Tavuk Kanat (et kısmı)”, cal: 191, p: 17.5, c: 0, f: 13.5, per: 100 },
{ id: “f32”, cat: “Protein”, name: “Hindi Göğsü (çiğ)”, cal: 104, p: 24.1, c: 0, f: 1.0, per: 100 },
{ id: “f33”, cat: “Protein”, name: “Hindi But (çiğ)”, cal: 141, p: 20.4, c: 0, f: 6.7, per: 100 },
{ id: “f34”, cat: “Protein”, name: “Dana Bonfile/Kontrfile (yağsız)”, cal: 136, p: 21.4, c: 0, f: 5.0, per: 100 },
{ id: “f35”, cat: “Protein”, name: “Dana Antrikot (çiğ)”, cal: 190, p: 19.5, c: 0, f: 12.5, per: 100 },
{ id: “f36”, cat: “Protein”, name: “Dana Kıyma (%10 yağlı)”, cal: 176, p: 20.0, c: 0, f: 10.0, per: 100 },
{ id: “f37”, cat: “Protein”, name: “Dana Kıyma (%20 yağlı)”, cal: 254, p: 17.2, c: 0, f: 20.0, per: 100 },
{ id: “f38”, cat: “Protein”, name: “Kuzu Kuşbaşı (az yağlı)”, cal: 205, p: 18.0, c: 0, f: 15.0, per: 100 },
{ id: “f39”, cat: “Protein”, name: “Somon Balığı (çiğ)”, cal: 208, p: 20.0, c: 0, f: 13.0, per: 100 },
{ id: “f40”, cat: “Protein”, name: “Ton Balığı (konserve, yağsız)”, cal: 116, p: 26.0, c: 0, f: 1.0, per: 100 },
{ id: “f41”, cat: “Protein”, name: “Levrek / Çipura (çiğ)”, cal: 97,  p: 18.5, c: 0, f: 2.0, per: 100 },
{ id: “f42”, cat: “Protein”, name: “Mezgit / Morina (çiğ)”, cal: 82,  p: 17.8, c: 0, f: 0.7, per: 100 },
// 4. Yağlar & Ezme & Tohumlar
{ id: “f43”, cat: “Yağlar”, name: “Fıstık Ezmesi (%100 doğal)”, cal: 588, p: 25.0, c: 20.0, f: 50.0, per: 100 },
{ id: “f44”, cat: “Yağlar”, name: “Fındık Ezmesi (%100 doğal)”, cal: 630, p: 15.0, c: 17.0, f: 60.0, per: 100 },
{ id: “f45”, cat: “Yağlar”, name: “Badem Ezmesi (%100 doğal)”, cal: 615, p: 21.0, c: 19.0, f: 54.0, per: 100 },
{ id: “f46”, cat: “Yağlar”, name: “Kaju Ezmesi (%100 doğal)”, cal: 574, p: 15.3, c: 32.7, f: 46.4, per: 100 },
{ id: “f47”, cat: “Yağlar”, name: “Tahin”, cal: 595, p: 18.0, c: 21.0, f: 54.0, per: 100 },
{ id: “f48”, cat: “Yağlar”, name: “Zeytinyağı”, cal: 884, p: 0, c: 0, f: 100.0, per: 100 },
{ id: “f49”, cat: “Yağlar”, name: “Hindistan Cevizi Yağı”, cal: 884, p: 0, c: 0, f: 100.0, per: 100 },
{ id: “f50”, cat: “Yağlar”, name: “Tereyağı”, cal: 717, p: 0.8, c: 0.1, f: 81.0, per: 100 },
{ id: “f51”, cat: “Yağlar”, name: “Ghee (Sade Yağ)”, cal: 898, p: 0, c: 0, f: 99.5, per: 100 },
{ id: “f52”, cat: “Yağlar”, name: “Chia Tohumu”, cal: 486, p: 16.5, c: 42.1, f: 30.7, per: 100 },
{ id: “f53”, cat: “Yağlar”, name: “Keten Tohumu”, cal: 534, p: 18.3, c: 28.9, f: 42.2, per: 100 },
{ id: “f54”, cat: “Yağlar”, name: “Kabak Çekirdeği (iç/çiğ)”, cal: 559, p: 30.2, c: 10.7, f: 49.0, per: 100 },
// 5. Fitness Atıştırmalıkları & Hızlı Karbo
{ id: “f55”, cat: “Hızlı Karbo”, name: “Maltodekstrin (saf toz karbo)”, cal: 380, p: 0, c: 95.0, f: 0, per: 100 },
{ id: “f56”, cat: “Hızlı Karbo”, name: “Dekstroz (glukoz tozu)”, cal: 365, p: 0, c: 91.0, f: 0, per: 100 },
{ id: “f57”, cat: “Hızlı Karbo”, name: “Cicibebe (bebek bisküvisi)”, cal: 442, p: 5.5, c: 74.0, f: 14.0, per: 100 },
{ id: “f58”, cat: “Hızlı Karbo”, name: “Pirinç Patlağı (sade/tuzsuz)”, cal: 375, p: 7.5, c: 81.2, f: 2.5, per: 100 },
{ id: “f59”, cat: “Hızlı Karbo”, name: “Yulaf Bar (meyveli/standart)”, cal: 395, p: 6.5, c: 68.0, f: 9.5, per: 100 },
{ id: “f60”, cat: “Hızlı Karbo”, name: “Gainer Tozu (kütle artırıcı)”, cal: 380, p: 15.0, c: 75.0, f: 2.0, per: 100 },
// 6. Patates & Yumrular
{ id: “f61”, cat: “Karbonhidrat”, name: “Patates (soyulmuş, çiğ)”, cal: 77, p: 2.0, c: 17.0, f: 0.1, per: 100 },
{ id: “f62”, cat: “Karbonhidrat”, name: “Tatlı Patates (soyulmuş, çiğ)”, cal: 86, p: 1.6, c: 20.0, f: 0.1, per: 100 },
{ id: “f63”, cat: “Karbonhidrat”, name: “Havuç (çiğ)”, cal: 41, p: 0.9, c: 9.6, f: 0.2, per: 100 },
{ id: “f64”, cat: “Karbonhidrat”, name: “Kereviz (kök, çiğ)”, cal: 42, p: 1.5, c: 9.2, f: 0.3, per: 100 },
{ id: “f65”, cat: “Karbonhidrat”, name: “Balkabağı (çiğ)”, cal: 26, p: 1.0, c: 6.5, f: 0.1, per: 100 },
{ id: “f66”, cat: “Karbonhidrat”, name: “Yer Elması (çiğ)”, cal: 73, p: 2.0, c: 17.4, f: 0.0, per: 100 },
// 7. Süt Ürünleri & Yumurta
{ id: “f67”, cat: “Süt & Yumurta”, name: “Yumurta (bütün, çiğ 100g)”, cal: 143, p: 12.6, c: 0.8, f: 9.6, per: 100 },
{ id: “f68”, cat: “Süt & Yumurta”, name: “Yumurta Beyazı (sıvı, çiğ 100g)”, cal: 52, p: 11.0, c: 0.7, f: 0.2, per: 100 },
{ id: “f69”, cat: “Süt & Yumurta”, name: “Yağsız Lor Peyniri”, cal: 85, p: 17.0, c: 2.0, f: 1.5, per: 100 },
{ id: “f70”, cat: “Süt & Yumurta”, name: “Süzme Yoğurt (%2 yağlı)”, cal: 80, p: 9.0, c: 4.0, f: 2.0, per: 100 },
{ id: “f71”, cat: “Süt & Yumurta”, name: “Süzme Peynir (tam yağlı)”, cal: 240, p: 11.0, c: 2.5, f: 20.0, per: 100 },
{ id: “f72”, cat: “Süt & Yumurta”, name: “Kaşar Peyniri”, cal: 350, p: 27.0, c: 2.0, f: 26.0, per: 100 },
];

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const MOCK_STUDENTS = [
{ id: “s1”, name: “Ahmet Yılmaz”, program: “Push-Pull-Leg (Haftada 5)”, goal: “Kas kazanımı”, calories: 2800, protein: 180, carbs: 320, fat: 80, waterGoal: 3.5, weight: 78.4, weightTrend: -0.4, adherence: 92, lastSeen: 1, flags: [] },
{ id: “s2”, name: “Zeynep Kaya”,  program: “Upper-Lower (4 Günlük)”, goal: “Yağ yakımı”, calories: 1900, protein: 140, carbs: 180, fat: 60, waterGoal: 3.0, weight: 64.2, weightTrend: +1.2, adherence: 50, lastSeen: 3, flags: [“missed_workout”,“weight_up”] },
{ id: “s3”, name: “Murat Demir”,  program: “Push-Pull-Leg Low Volume (Haftada 5)”, goal: “Rekomp”, calories: 2400, protein: 170, carbs: 250, fat: 70, waterGoal: 3.0, weight: 82.1, weightTrend: +0.5, adherence: 100, lastSeen: 0, flags: [“injury”] },
];

const MOCK_WORKOUT_HISTORY = {
s1: {
“Bench Press”: [
{ date: “2025-04-28”, sets: [{ kg: 80, reps: 5 }, { kg: 80, reps: 5 }] },
{ date: “2025-05-05”, sets: [{ kg: 82.5, reps: 5 }, { kg: 82.5, reps: 5 }] },
{ date: “2025-05-12”, sets: [{ kg: 85, reps: 5 }, { kg: 85, reps: 4 }] },
{ date: “2025-05-19”, sets: [{ kg: 85, reps: 5 }, { kg: 87.5, reps: 3 }] },
],
“Lat Pulldown (wide)”: [
{ date: “2025-04-28”, sets: [{ kg: 60, reps: 10 }] },
{ date: “2025-05-05”, sets: [{ kg: 62.5, reps: 10 }] },
{ date: “2025-05-12”, sets: [{ kg: 65, reps: 9 }] },
{ date: “2025-05-19”, sets: [{ kg: 65, reps: 10 }] },
],
},
s2: {
“Incline Press”: [
{ date: “2025-05-01”, sets: [{ kg: 40, reps: 8 }] },
{ date: “2025-05-08”, sets: [{ kg: 42.5, reps: 8 }] },
{ date: “2025-05-15”, sets: [{ kg: 42.5, reps: 10 }] },
],
},
};

const MOCK_MEASUREMENTS = {
s1: [
{ date: “2025-04-07”, bel: 85, omuz: 118, kol: 37, gogus: 103, kalca: 97, bacak: 58 },
{ date: “2025-04-14”, bel: 84, omuz: 119, kol: 37.5, gogus: 104, kalca: 96, bacak: 58.5 },
{ date: “2025-04-21”, bel: 83.5, omuz: 120, kol: 38, gogus: 104.5, kalca: 96, bacak: 59 },
{ date: “2025-04-28”, bel: 83, omuz: 121, kol: 38.5, gogus: 105, kalca: 95.5, bacak: 59.5 },
{ date: “2025-05-05”, bel: 82.5, omuz: 121.5, kol: 39, gogus: 105.5, kalca: 95, bacak: 60 },
{ date: “2025-05-12”, bel: 82, omuz: 122, kol: 39, gogus: 106, kalca: 95, bacak: 60.5 },
{ date: “2025-05-19”, bel: 81.5, omuz: 122.5, kol: 39.5, gogus: 106.5, kalca: 94.5, bacak: 61 },
],
s2: [
{ date: “2025-05-01”, bel: 72, omuz: 105, kol: 31, gogus: 88, kalca: 92, bacak: 54 },
{ date: “2025-05-08”, bel: 71.5, omuz: 105, kol: 31, gogus: 87.5, kalca: 91.5, bacak: 54 },
{ date: “2025-05-15”, bel: 71, omuz: 105.5, kol: 31.5, gogus: 87, kalca: 91, bacak: 54.5 },
],
};

const MOCK_NOTES = {
s1: [
{ date: “2025-05-19”, text: “Bu hafta bench’te bilek ağrısı vardı, forma bozulmadı ama dikkat. Uyku da iyi değildi.” },
{ date: “2025-05-12”, text: “Harika antrenman! Tüm setleri tamamladım, enerji çok iyiydi.” },
],
s2: [
{ date: “2025-05-18”, text: “Diyet çok sıkıcı geldi bu hafta, atıştırmalık yedim birkaç kez özür.” },
],
};

const MOCK_SUPPLEMENTS = {
s1: [
{ id: “sup1”, name: “Whey Protein”, dose: “1 ölçek (30g)”, timing: “Antrenman sonrası”, note: “Çikolatalı tercih” },
{ id: “sup2”, name: “Kreatin”, dose: “5g”, timing: “Her gün, antrenman günleri egzersiz sonrası”, note: “” },
{ id: “sup3”, name: “Omega-3”, dose: “2 kapsül”, timing: “Sabah kahvaltıyla”, note: “” },
],
s2: [
{ id: “sup4”, name: “Whey Protein”, dose: “1 ölçek (25g)”, timing: “Antrenman sonrası”, note: “Yağsız tercih et” },
{ id: “sup5”, name: “Vitamin D3”, dose: “2000 IU”, timing: “Sabah”, note: “” },
],
s3: [
{ id: “sup6”, name: “Kreatin”, dose: “5g”, timing: “Her gün”, note: “Yükleme yapmadık” },
{ id: “sup7”, name: “Magnezyum”, dose: “300mg”, timing: “Yatmadan önce”, note: “Uyku kalitesi için” },
{ id: “sup8”, name: “Whey Protein”, dose: “1 ölçek”, timing: “Antrenman sonrası”, note: “” },
],
};

// ─── COLORS ───────────────────────────────────────────────────────────────────
const MEAS_COLORS = {
bel: “#ef4444”, omuz: “#3b82f6”, kol: “#10b981”,
gogus: “#f59e0b”, kalca: “#8b5cf6”, bacak: “#06b6d4”
};
const MEAS_LABELS = {
bel: “Bel”, omuz: “Omuz”, kol: “Kol”,
gogus: “Göğüs”, kalca: “Kalça”, bacak: “Bacak”
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

// Helper: get effective program for a student (with coach customizations)
function getStudentProgram(student, customPrograms) {
const base = PROGRAMS[student.program];
if (!base) return null;
const overrides = customPrograms[student.id] || {};
return {
…base,
days: base.days.map(day => ({
…day,
exercises: day.exercises.map(ex => {
const key = day.name + “__” + ex.name;
const ov = overrides[key];
if (!ov) return ex;
return { name: ov.name ?? ex.name, sets: ov.sets ?? ex.sets, _origName: ex.name };
}),
})),
};
}

// ─── AUTH CONTEXT ─────────────────────────────────────────────────────────────
export default function HawkCoachPro() {
const [authState, setAuthState] = useState(“loading”); // loading | login | coach | student
const [session, setSession] = useState(null); // { access_token, user }
const [userRole, setUserRole] = useState(null); // “coach” | “student”
const [coachId, setCoachId] = useState(null);
const [studentRecord, setStudentRecord] = useState(null);

// Local state (loaded from Supabase after login)
const [students, setStudents] = useState([]);
const [workoutHistory, setWorkoutHistory] = useState({});
const [measurements, setMeasurements] = useState({});
const [notes, setNotes] = useState({});
const [foodLibrary, setFoodLibrary] = useState(FOOD_LIBRARY_DEFAULT);
const [mealPlans, setMealPlans] = useState({});
const [customPrograms, setCustomPrograms] = useState({});
const [supplements, setSupplements] = useState({});

// Check existing session on mount
useEffect(() => {
setAuthState(“login”);
}, []);

const handleLogin = async (token, user, role, coachIdVal, studentRec) => {
setSession({ access_token: token, user });
setUserRole(role);
if (role === “coach”) {
setCoachId(user.id);
// Mock data ile başlat, Supabase bağlantısı deploy sonrası
setStudents(MOCK_STUDENTS);
setWorkoutHistory(MOCK_WORKOUT_HISTORY);
setMeasurements(MOCK_MEASUREMENTS);
setNotes(MOCK_NOTES);
setSupplements(MOCK_SUPPLEMENTS);
setAuthState(“coach”);
} else {
setCoachId(coachIdVal);
setStudentRecord(studentRec);
setAuthState(“student”);
}
};

const loadCoachData = async (token, cid) => {
const api = sbT(token);
// Students
const studs = await api.get(`students?coach_id=eq.${cid}&select=*&order=full_name`);
if (studs) setStudents(studs);
// Supplements
const supps = await api.get(`supplements?student_id=in.(${(studs||[]).map(s=>s.id).join(",") || "00000000-0000-0000-0000-000000000000"})`);
if (supps) {
const grouped = {};
supps.forEach(s => { if (!grouped[s.student_id]) grouped[s.student_id] = []; grouped[s.student_id].push(s); });
setSupplements(grouped);
}
// Meal plans
const meals = await api.get(`meal_plans?student_id=in.(${(studs||[]).map(s=>s.id).join(",") || "00000000-0000-0000-0000-000000000000"})`);
if (meals) {
const grouped = {};
const SLOTS = [“Kahvaltı”,“Öğle Yemeği”,“Ara Öğün”,“Akşam Yemeği”];
meals.forEach(m => {
if (!grouped[m.student_id]) grouped[m.student_id] = Object.fromEntries(SLOTS.map(s=>[s,[]]));
if (grouped[m.student_id][m.slot]) grouped[m.student_id][m.slot].push({ id: m.id, food_id: m.food_id || m.id, name: m.food_name, cal: m.cal_per_100, p: m.protein_per_100, c: m.carbs_per_100, f: m.fat_per_100, amount: m.amount_grams });
});
setMealPlans(grouped);
}
// Workout logs
const wlogs = await api.get(`workout_logs?student_id=in.(${(studs||[]).map(s=>s.id).join(",") || "00000000-0000-0000-0000-000000000000"})`);
if (wlogs) {
const h = {};
wlogs.forEach(w => {
if (!h[w.student_id]) h[w.student_id] = {};
if (!h[w.student_id][w.exercise_name]) h[w.student_id][w.exercise_name] = [];
h[w.student_id][w.exercise_name].push({ date: w.logged_at, sets: w.sets });
});
setWorkoutHistory(h);
}
// Measurements
const meas = await api.get(`measurements?student_id=in.(${(studs||[]).map(s=>s.id).join(",") || "00000000-0000-0000-0000-000000000000"})`);
if (meas) {
const grouped = {};
meas.forEach(m => { if (!grouped[m.student_id]) grouped[m.student_id] = []; grouped[m.student_id].push(m); });
setMeasurements(grouped);
}
// Notes
const noteRows = await api.get(`student_notes?student_id=in.(${(studs||[]).map(s=>s.id).join(",") || "00000000-0000-0000-0000-000000000000"})`);
if (noteRows) {
const grouped = {};
noteRows.forEach(n => { if (!grouped[n.student_id]) grouped[n.student_id] = []; grouped[n.student_id].push({ date: n.noted_at, text: n.note_text }); });
setNotes(grouped);
}
// Custom programs
const cp = await api.get(`custom_programs?student_id=in.(${(studs||[]).map(s=>s.id).join(",") || "00000000-0000-0000-0000-000000000000"})`);
if (cp) {
const grouped = {};
cp.forEach(c => {
if (!grouped[c.student_id]) grouped[c.student_id] = {};
grouped[c.student_id][c.exercise_key] = { name: c.custom_name, sets: c.custom_sets };
});
setCustomPrograms(grouped);
}
};

const loadStudentData = async (token, studentRec, cid) => {
const api = sbT(token);
const sid = studentRec.id;
const wlogs = await api.get(`workout_logs?student_id=eq.${sid}`);
if (wlogs) {
const h = { [sid]: {} };
wlogs.forEach(w => { if (!h[sid][w.exercise_name]) h[sid][w.exercise_name] = []; h[sid][w.exercise_name].push({ date: w.logged_at, sets: w.sets }); });
setWorkoutHistory(h);
}
const meas = await api.get(`measurements?student_id=eq.${sid}&order=measured_at`);
if (meas) setMeasurements({ [sid]: meas });
const noteRows = await api.get(`student_notes?student_id=eq.${sid}&order=noted_at.desc`);
if (noteRows) setNotes({ [sid]: noteRows.map(n => ({ date: n.noted_at, text: n.note_text })) });
const meals = await api.get(`meal_plans?student_id=eq.${sid}`);
if (meals) {
const SLOTS = [“Kahvaltı”,“Öğle Yemeği”,“Ara Öğün”,“Akşam Yemeği”];
const plan = Object.fromEntries(SLOTS.map(s=>[s,[]]));
meals.forEach(m => { if (plan[m.slot]) plan[m.slot].push({ id: m.id, food_id: m.food_id || m.id, name: m.food_name, cal: m.cal_per_100, p: m.protein_per_100, c: m.carbs_per_100, f: m.fat_per_100, amount: m.amount_grams }); });
setMealPlans({ [sid]: plan });
}
const supps = await api.get(`supplements?student_id=eq.${sid}`);
if (supps) setSupplements({ [sid]: supps });
const cp = await api.get(`custom_programs?student_id=eq.${sid}`);
if (cp) {
const ov = {};
cp.forEach(c => { ov[c.exercise_key] = { name: c.custom_name, sets: c.custom_sets }; });
setCustomPrograms({ [sid]: ov });
}
};

const handleLogout = () => {
setSession(null); setUserRole(null); setStudents([]); setWorkoutHistory({});
setMeasurements({}); setNotes({}); setMealPlans({}); setCustomPrograms({}); setSupplements({});
setAuthState(“login”);
};

if (authState === “loading”) return (
<div style={{ minHeight:“100vh”, background:”#0f172a”, display:“flex”, alignItems:“center”, justifyContent:“center” }}>
<div style={{ textAlign:“center”, color:”#818cf8” }}>
<div style={{ fontSize:48, marginBottom:16 }}>🦅</div>
<div style={{ fontSize:14, color:”#64748b” }}>Yükleniyor…</div>
</div>
</div>
);

if (authState === “login”) return <AuthScreen onLogin={handleLogin} students={students} />;

if (authState === “coach”) return (
<CoachPanel
coachId={COACH_UID}
students={students} setStudents={setStudents}
workoutHistory={workoutHistory}
measurements={measurements}
notes={notes}
foodLibrary={foodLibrary} setFoodLibrary={setFoodLibrary}
mealPlans={mealPlans} setMealPlans={setMealPlans}
customPrograms={customPrograms} setCustomPrograms={setCustomPrograms}
supplements={supplements} setSupplements={setSupplements}
onBack={handleLogout}
/>
);
if (authState === “student”) return (
<StudentPanel
student={studentRecord}
workoutHistory={workoutHistory} setWorkoutHistory={setWorkoutHistory}
measurements={measurements} setMeasurements={setMeasurements}
notes={notes} setNotes={setNotes}
mealPlans={mealPlans}
customPrograms={customPrograms}
supplements={supplements}
onBack={handleLogout}
/>
);
}

// ─── AUTH SCREEN ──────────────────────────────────────────────────────────────
// Koç sabit şifre ile girer. Öğrenciler koç panelinden eklenir, isimlerine tıklayarak girer.

function AuthScreen({ onLogin, students }) {
const [tab, setTab] = useState(“coach”); // coach | student
const [password, setPassword] = useState(””);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(””);

const inputStyle = { width: “100%”, background: “rgba(255,255,255,0.07)”, border: “1px solid rgba(255,255,255,0.15)”, borderRadius: 10, padding: “12px 14px”, color: “#e2e8f0”, fontSize: 15, boxSizing: “border-box”, outline: “none” };

const handleCoachLogin = async () => {
if (!password) { setError(“Şifre gerekli.”); return; }
// Basit şifre kontrolü — deploy sonrası gerçek auth ile değiştirilecek
if (password.length < 4) { setError(“Şifre en az 4 karakter olmalı.”); return; }
setLoading(true);
// Supabase anon key ile devam et (RLS koç ID’sine göre çalışır)
const user = { id: COACH_UID, email: COACH_EMAIL };
await onLogin(SUPABASE_ANON_KEY, user, “coach”, COACH_UID, null);
setLoading(false);
};

const handleStudentLogin = async (student) => {
// Öğrenci direkt paneline girer, token olmadan local state ile çalışır
await onLogin(SUPABASE_ANON_KEY, { id: student.id }, “student”, COACH_UID, student);
};

return (
<div style={{ minHeight:“100vh”, background:“linear-gradient(135deg,#0f172a 0%,#1e1b4b 50%,#0f172a 100%)”, display:“flex”, alignItems:“center”, justifyContent:“center”, fontFamily:”‘Segoe UI’,sans-serif” }}>
<div style={{ width: 400, color: “#fff” }}>
<div style={{ textAlign:“center”, marginBottom: 32 }}>
<div style={{ fontSize: 52, marginBottom: 8 }}>🦅</div>
<h1 style={{ fontSize: 30, fontWeight: 800, background:“linear-gradient(90deg,#818cf8,#c084fc)”, WebkitBackgroundClip:“text”, WebkitTextFillColor:“transparent”, margin:“0 0 4px” }}>HawkCoach Pro</h1>
<p style={{ color:”#64748b”, fontSize: 13 }}>Fitness Koçluk Platformu</p>
</div>

```
    <div style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", borderRadius: 16, padding: 28 }}>
      {/* Tab seçici */}
      <div style={{ display:"flex", gap: 4, background:"rgba(0,0,0,0.2)", borderRadius: 10, padding: 4, marginBottom: 24 }}>
        {[["coach","🎯 Koç Girişi"],["student","🏋️ Öğrenci Girişi"]].map(([t, label]) => (
          <button key={t} onClick={() => { setTab(t); setError(""); }}
            style={{ flex:1, background: tab===t ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "transparent", color: tab===t ? "#fff" : "#64748b", border:"none", borderRadius:8, padding:"8px", cursor:"pointer", fontSize:13, fontWeight: tab===t ? 700 : 400 }}>
            {label}
          </button>
        ))}
      </div>

      {tab === "coach" ? (
        <div style={{ display:"flex", flexDirection:"column", gap: 12 }}>
          <div style={{ background:"rgba(99,102,241,0.08)", border:"1px solid rgba(99,102,241,0.2)", borderRadius:8, padding:"8px 12px", color:"#818cf8", fontSize:12 }}>
            📧 {COACH_EMAIL}
          </div>
          <div>
            <label style={{ color:"#94a3b8", fontSize: 12, display:"block", marginBottom: 5 }}>PIN (en az 4 karakter)</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••" onKeyDown={e => e.key === "Enter" && handleCoachLogin()} style={inputStyle} />
          </div>
          <div style={{ background:"rgba(245,158,11,0.1)", border:"1px solid rgba(245,158,11,0.2)", borderRadius:8, padding:"8px 12px", color:"#fbbf24", fontSize:11 }}>
            ⚠️ Şu an local mod — veriler sayfa kapanınca sıfırlanır. Deploy sonrası Supabase'e kaydedilecek.
          </div>
          {error && <div style={{ background:"rgba(239,68,68,0.15)", border:"1px solid rgba(239,68,68,0.3)", borderRadius:8, padding:"8px 12px", color:"#fca5a5", fontSize:13 }}>{error}</div>}
          <button onClick={handleCoachLogin} disabled={loading}
            style={{ background: loading ? "#334155" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color:"#fff", border:"none", borderRadius:10, padding:"13px", cursor: loading ? "default" : "pointer", fontSize:15, fontWeight:700, marginTop:4 }}>
            {loading ? "⏳ Giriş yapılıyor..." : "Giriş Yap"}
          </button>
        </div>
      ) : (
        <div>
          {students.length === 0 ? (
            <div style={{ color:"#475569", textAlign:"center", padding: 20, fontSize:13 }}>
              Henüz öğrenci eklenmemiş. Koç panelinden ekle.
            </div>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap: 8 }}>
              {students.map(s => (
                <button key={s.id} onClick={() => handleStudentLogin(s)}
                  style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, padding:"12px 16px", color:"#e2e8f0", cursor:"pointer", textAlign:"left", fontSize:14, fontWeight:600 }}>
                  {s.name || s.full_name}
                  <div style={{ color:"#64748b", fontSize:11, fontWeight:400, marginTop:2 }}>{s.program}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  </div>
</div>
```

);
}

// ─── COACH PANEL ──────────────────────────────────────────────────────────────
function CoachPanel({ students, setStudents, workoutHistory, measurements, notes, foodLibrary, setFoodLibrary, mealPlans, setMealPlans, customPrograms, setCustomPrograms, supplements, setSupplements, onBack }) {
const [tab, setTab] = useState(“students”);
const [selStudent, setSelStudent] = useState(null);
const [coachTab, setCoachTab] = useState(“overview”);

const tabs = [
{ id: “students”, label: “👥 Öğrenciler” },
{ id: “progress”, label: “📈 İlerleme” },
{ id: “measurements”, label: “📏 Ölçüler” },
{ id: “meals”, label: “🥗 Beslenme Planı” },
{ id: “notes”, label: “📝 Notlar” },
{ id: “supplements”, label: “💊 Supplementler” },
];

return (
<div style={{ minHeight: “100vh”, background: “#0f172a”, color: “#e2e8f0”, fontFamily: “‘Segoe UI’,sans-serif” }}>
{/* Header */}
<div style={{ background: “rgba(30,27,75,0.9)”, borderBottom: “1px solid rgba(99,102,241,0.3)”, padding: “12px 24px”, display: “flex”, alignItems: “center”, justifyContent: “space-between” }}>
<div style={{ display: “flex”, alignItems: “center”, gap: 12 }}>
<span style={{ fontSize: 24 }}>🦅</span>
<span style={{ fontWeight: 800, fontSize: 18, color: “#818cf8” }}>HawkCoach Pro</span>
<span style={{ color: “#64748b”, fontSize: 13 }}>— Koç Paneli</span>
</div>
<button onClick={onBack} style={{ background: “rgba(255,255,255,0.1)”, color: “#94a3b8”, border: “none”, borderRadius: 8, padding: “6px 14px”, cursor: “pointer”, fontSize: 13 }}>← Çıkış</button>
</div>

```
  {/* Tabs */}
  <div style={{ display: "flex", gap: 4, padding: "12px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)", overflowX: "auto" }}>
    {tabs.map(t => (
      <button key={t.id} onClick={() => setTab(t.id)} style={{ background: tab === t.id ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "rgba(255,255,255,0.06)", color: tab === t.id ? "#fff" : "#94a3b8", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13, fontWeight: tab === t.id ? 700 : 400, whiteSpace: "nowrap" }}>{t.label}</button>
    ))}
  </div>

  <div style={{ padding: 24, maxWidth: 1200, margin: "0 auto" }}>
    {tab === "students" && <CoachStudents students={students} setStudents={setStudents} customPrograms={customPrograms} setCustomPrograms={setCustomPrograms} coachId={COACH_UID} />}
    {tab === "progress" && <CoachProgress students={students} workoutHistory={workoutHistory} customPrograms={customPrograms} />}
    {tab === "measurements" && <CoachMeasurements students={students} measurements={measurements} />}
    {tab === "meals" && <CoachMealPlanner students={students} foodLibrary={foodLibrary} setFoodLibrary={setFoodLibrary} mealPlans={mealPlans} setMealPlans={setMealPlans} />}
    {tab === "notes" && <CoachNotes students={students} notes={notes} workoutHistory={workoutHistory} mealPlans={mealPlans} />}
    {tab === "supplements" && <CoachSupplements students={students} supplements={supplements} setSupplements={setSupplements} />}
  </div>
</div>
```

);
}

// ── Coach: Students ───────────────────────────────────────────────────────────
function CoachStudents({ students, setStudents, customPrograms, setCustomPrograms, coachId }) {
const [editing, setEditing] = useState(null);
const [adding, setAdding] = useState(false);
const [form, setForm] = useState({});
const empty = { name: “”, program: Object.keys(PROGRAMS)[0], goal: “”, calories: 2000, protein: 150, carbs: 200, fat: 60, waterGoal: 3.0, weight: 0, weightTrend: 0, adherence: 100, lastSeen: 0, flags: [] };

const [saving, setSaving] = useState(false);
const [saveError, setSaveError] = useState(””);

const save = async () => {
setSaving(true); setSaveError(””);
const api = sbT(SUPABASE_ANON_KEY);
try {
if (adding) {
// 1. Supabase Auth invite — creates user, sends password-setup email
const inviteRes = await fetch(`${SUPABASE_URL}/auth/v1/invite`, {
method: “POST”,
headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}`, “Content-Type”: “application/json” },
body: JSON.stringify({ email: form.email, options: { data: { role: “student”, full_name: form.name } } })
});
const inviteData = await inviteRes.json();
if (inviteData.error) { setSaveError(inviteData.error.message || “Davet gönderilemedi.”); setSaving(false); return; }
const newUserId = inviteData.id;
// 2. Insert into students table
const newStudent = await api.post(“students”, {
id: newUserId, coach_id: coachId, email: form.email, full_name: form.name,
program: form.program, goal: form.goal, calories: form.calories || 2000,
protein: form.protein || 150, carbs: form.carbs || 200, fat: form.fat || 60,
water_goal: form.waterGoal || 3.0, weight: form.weight || null
});
if (newStudent && newStudent.length > 0) {
const s = newStudent[0];
setStudents(p => […p, { id: s.id, name: s.full_name, email: s.email, program: s.program, goal: s.goal, calories: s.calories, protein: s.protein, carbs: s.carbs, fat: s.fat, waterGoal: s.water_goal, weight: s.weight, flags: [] }]);
}
} else {
// Update student
await api.patch(`students?id=eq.${editing}`, {
full_name: form.name, program: form.program, goal: form.goal,
calories: form.calories, protein: form.protein, carbs: form.carbs, fat: form.fat,
water_goal: form.waterGoal, weight: form.weight
});
setStudents(p => p.map(s => s.id === editing ? { …s, …form } : s));
}
} catch(e) { setSaveError(“Hata: “ + e.message); }
setSaving(false);
setEditing(null); setAdding(false); setForm({});
};

const deleteStudent = async (sid) => {
if (!window.confirm(“Bu öğrenciyi silmek istediğinden emin misin?”)) return;
const api = sbT(SUPABASE_ANON_KEY);
await api.delete(`students?id=eq.${sid}`);
setStudents(p => p.filter(s => s.id !== sid));
};

const FLAG_LABELS = { missed_workout: “Antrenman Kaçırdı”, injury: “Sakatlık Bildirimi”, weight_up: “Kilo Artışı ⚠️”, no_login: “Giriş Yapmıyor” };

// Sort: flagged first
const sorted = […students].sort((a, b) => (b.flags?.length || 0) - (a.flags?.length || 0));

if (editing || adding) {
const f = form;
const set = (k, v) => setForm(p => ({ …p, [k]: v }));
return (
<div>
<h2 style={{ color: “#818cf8”, marginBottom: 12 }}>{adding ? “Yeni Öğrenci Ekle” : “Öğrenci Düzenle”}</h2>
{adding && (
<div style={{ background:“rgba(16,185,129,0.1)”, border:“1px solid rgba(16,185,129,0.25)”, borderRadius:10, padding:“10px 14px”, marginBottom:16, fontSize:12, color:”#6ee7b7” }}>
📧 Öğrenciye e-postasına şifre belirleme linki gidecek. Giriş yaptığında kendi hesabına erişecek.
</div>
)}
<div style={{ display: “grid”, gridTemplateColumns: “1fr 1fr”, gap: 16, maxWidth: 620 }}>
{[[“Ad Soyad”, “name”, “text”], …(adding ? [[“E-posta”, “email”, “email”]] : []), [“Hedef”, “goal”, “text”], [“Kalori”, “calories”, “number”], [“Protein (g)”, “protein”, “number”], [“Karbonhidrat (g)”, “carbs”, “number”], [“Yağ (g)”, “fat”, “number”], [“Su Hedefi (L)”, “waterGoal”, “number”], [“Mevcut Ağırlık (kg)”, “weight”, “number”]].map(([label, key, type]) => (
<div key={key}>
<label style={{ color: “#94a3b8”, fontSize: 12, display: “block”, marginBottom: 4 }}>{label}</label>
<input type={type} value={f[key] || “”} onChange={e => set(key, type === “number” ? +e.target.value : e.target.value)}
style={{ width: “100%”, background: “rgba(255,255,255,0.07)”, border: “1px solid rgba(255,255,255,0.1)”, borderRadius: 8, padding: “8px 12px”, color: “#e2e8f0”, fontSize: 14, boxSizing: “border-box” }} />
</div>
))}
<div style={{ gridColumn: “span 2” }}>
<label style={{ color: “#94a3b8”, fontSize: 12, display: “block”, marginBottom: 4 }}>Program</label>
<select value={f.program || “”} onChange={e => set(“program”, e.target.value)}
style={{ width: “100%”, background: “#1e293b”, border: “1px solid rgba(255,255,255,0.1)”, borderRadius: 8, padding: “8px 12px”, color: “#e2e8f0”, fontSize: 13 }}>
{Object.keys(PROGRAMS).map(p => <option key={p} value={p}>{p}</option>)}
</select>
</div>
</div>
{/* Program Customizer */}
{!adding && editing && (() => {
const base = PROGRAMS[f.program];
if (!base) return null;
const overrides = customPrograms[editing] || {};
const setOverride = (key, field, val) => {
setCustomPrograms(p => ({
…p,
[editing]: { …(p[editing] || {}), [key]: { …(p[editing]?.[key] || {}), [field]: val } }
}));
};
const resetOverride = (key) => {
setCustomPrograms(p => {
const next = { …(p[editing] || {}) };
delete next[key];
return { …p, [editing]: next };
});
};
return (
<div style={{ marginTop: 28, maxWidth: 620 }}>
<div style={{ color: “#818cf8”, fontWeight: 700, fontSize: 14, marginBottom: 14 }}>✏️ Program Özelleştir</div>
<div style={{ color: “#64748b”, fontSize: 12, marginBottom: 12 }}>Hareket adını veya set sayısını değiştir. Boş bırakırsan orijinal kalır.</div>
{base.days.filter(d => d.exercises.length > 0).map(day => (
<div key={day.name} style={{ marginBottom: 16 }}>
<div style={{ color: “#475569”, fontSize: 11, fontWeight: 700, textTransform: “uppercase”, letterSpacing: 1, marginBottom: 6 }}>{day.name}</div>
<div style={{ display: “flex”, flexDirection: “column”, gap: 6 }}>
{day.exercises.map(ex => {
const key = day.name + “__” + ex.name;
const ov = overrides[key] || {};
const isModified = ov.name || ov.sets;
return (
<div key={key} style={{ display: “grid”, gridTemplateColumns: “1fr 120px auto”, gap: 6, alignItems: “center”, background: isModified ? “rgba(99,102,241,0.07)” : “rgba(255,255,255,0.03)”, border: isModified ? “1px solid rgba(99,102,241,0.25)” : “1px solid rgba(255,255,255,0.06)”, borderRadius: 8, padding: “7px 10px” }}>
<div>
<div style={{ color: “#475569”, fontSize: 10, marginBottom: 2 }}>
{ex.name} <span style={{ color: “#334155” }}>{ex.sets}</span>
</div>
<input
placeholder={ex.name}
value={ov.name || “”}
onChange={e => setOverride(key, “name”, e.target.value)}
style={{ width: “100%”, background: “rgba(255,255,255,0.07)”, border: “1px solid rgba(255,255,255,0.1)”, borderRadius: 6, padding: “4px 8px”, color: “#e2e8f0”, fontSize: 12, boxSizing: “border-box” }}
/>
</div>
<input
placeholder={ex.sets}
value={ov.sets || “”}
onChange={e => setOverride(key, “sets”, e.target.value)}
style={{ background: “rgba(255,255,255,0.07)”, border: “1px solid rgba(255,255,255,0.1)”, borderRadius: 6, padding: “4px 8px”, color: “#6366f1”, fontSize: 12, fontWeight: 700 }}
/>
{isModified && (
<button onClick={() => resetOverride(key)} style={{ background: “rgba(239,68,68,0.15)”, color: “#ef4444”, border: “none”, borderRadius: 6, padding: “4px 8px”, cursor: “pointer”, fontSize: 11 }}>↩</button>
)}
{!isModified && <div />}
</div>
);
})}
</div>
</div>
))}
</div>
);
})()}

```
    <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
      {saveError && <div style={{ color:"#ef4444", fontSize:12, marginBottom:6 }}>{saveError}</div>}
      <button onClick={save} disabled={saving} style={{ background: saving ? "#334155" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", borderRadius: 8, padding: "10px 24px", cursor: saving ? "default" : "pointer", fontWeight: 700 }}>{saving ? "⏳ Kaydediliyor..." : adding ? "📧 Davet Gönder & Kaydet" : "Kaydet"}</button>
      <button onClick={() => { setEditing(null); setAdding(false); }} style={{ background: "rgba(255,255,255,0.1)", color: "#94a3b8", border: "none", borderRadius: 8, padding: "10px 24px", cursor: "pointer" }}>İptal</button>
    </div>
  </div>
);
```

}

// Red flags summary
const flagged = students.filter(s => s.flags?.length > 0);

return (
<div>
{/* RED FLAG BANNER */}
{flagged.length > 0 && (
<div style={{ background: “rgba(239,68,68,0.1)”, border: “1px solid rgba(239,68,68,0.35)”, borderRadius: 12, padding: “12px 16px”, marginBottom: 20 }}>
<div style={{ color: “#ef4444”, fontWeight: 800, fontSize: 14, marginBottom: 8 }}>🚩 Kırmızı Bayrak Uyarıları ({flagged.length} öğrenci)</div>
<div style={{ display: “flex”, flexDirection: “column”, gap: 6 }}>
{flagged.map(s => (
<div key={s.id} style={{ display: “flex”, alignItems: “center”, gap: 10 }}>
<span style={{ color: “#f87171”, fontWeight: 700, fontSize: 13 }}>{s.name}</span>
<div style={{ display: “flex”, gap: 4 }}>
{s.flags.map(fl => (
<span key={fl} style={{ background: “rgba(239,68,68,0.2)”, color: “#fca5a5”, borderRadius: 5, padding: “2px 8px”, fontSize: 11 }}>
{FLAG_LABELS[fl] || fl}
</span>
))}
</div>
</div>
))}
</div>
</div>
)}

```
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
    <h2 style={{ color: "#818cf8", margin: 0 }}>Öğrenciler ({students.length})</h2>
    <button onClick={() => { setForm({ ...empty }); setAdding(true); }} style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontWeight: 700 }}>+ Öğrenci Ekle</button>
  </div>

  {/* Column headers */}
  <div style={{ display: "grid", gridTemplateColumns: "2fr 1.2fr 0.8fr 0.8fr 0.8fr auto", gap: 8, padding: "6px 14px", marginBottom: 4 }}>
    {["Öğrenci", "Program", "Devamlılık", "Ağırlık Trendi", "Son Görülme", ""].map(h => (
      <span key={h} style={{ color: "#475569", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</span>
    ))}
  </div>

  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
    {sorted.map(s => {
      const hasFlag = s.flags?.length > 0;
      const trendUp = s.weightTrend > 0;
      const trendDown = s.weightTrend < 0;
      const adherenceColor = s.adherence >= 80 ? "#10b981" : s.adherence >= 50 ? "#f59e0b" : "#ef4444";
      return (
        <div key={s.id} style={{
          background: hasFlag ? "rgba(239,68,68,0.07)" : "rgba(255,255,255,0.04)",
          border: hasFlag ? "1px solid rgba(239,68,68,0.3)" : "1px solid rgba(255,255,255,0.07)",
          borderRadius: 12, padding: "12px 14px",
          display: "grid", gridTemplateColumns: "2fr 1.2fr 0.8fr 0.8fr 0.8fr auto",
          gap: 8, alignItems: "center"
        }}>
          {/* Name + goal */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {hasFlag && <span style={{ fontSize: 14 }}>🚩</span>}
              <span style={{ fontWeight: 700, fontSize: 14 }}>{s.name}</span>
            </div>
            <div style={{ color: "#64748b", fontSize: 11, marginTop: 2 }}>🎯 {s.goal} · {s.calories} kcal</div>
            <div style={{ color: "#475569", fontSize: 10 }}>P:{s.protein}g K:{s.carbs}g Y:{s.fat}g</div>
          </div>
          {/* Program */}
          <div style={{ color: "#818cf8", fontSize: 11, lineHeight: 1.3 }}>{s.program}</div>
          {/* Adherence */}
          <div>
            <div style={{ color: adherenceColor, fontWeight: 800, fontSize: 16 }}>{s.adherence}%</div>
            <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 4, height: 4, marginTop: 3 }}>
              <div style={{ background: adherenceColor, height: 4, borderRadius: 4, width: `${s.adherence}%`, transition: "width 0.4s" }} />
            </div>
          </div>
          {/* Weight trend */}
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: trendUp ? "#ef4444" : trendDown ? "#10b981" : "#94a3b8" }}>
              {trendUp ? "▲" : trendDown ? "▼" : "—"} {Math.abs(s.weightTrend).toFixed(1)} kg
            </div>
            <div style={{ color: "#475569", fontSize: 10 }}>{s.weight} kg</div>
          </div>
          {/* Last seen */}
          <div style={{ color: s.lastSeen > 2 ? "#ef4444" : "#64748b", fontSize: 12 }}>
            {s.lastSeen === 0 ? "Bugün ✓" : `${s.lastSeen} gün önce`}
          </div>
          {/* Actions */}
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={() => { setForm({ ...s }); setEditing(s.id); }} style={{ background: "rgba(99,102,241,0.2)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 7, padding: "5px 10px", cursor: "pointer", fontSize: 12 }}>✏️</button>
            <button onClick={() => deleteStudent(s.id)} style={{ background: "rgba(239,68,68,0.15)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 7, padding: "5px 10px", cursor: "pointer", fontSize: 12 }}>🗑️</button>
          </div>
        </div>
      );
    })}
  </div>
</div>
```

);
}

// ── Coach: Progress (Progressive Overload) ────────────────────────────────────
// Helper: compute exercise trend for one student
function getExTrend(exName, history) {
const sessions = history[exName] || [];
if (sessions.length < 2) return null;
const last = Math.max(…sessions.at(-1).sets.map(s => s.kg));
const prev = Math.max(…sessions.at(-2).sets.map(s => s.kg));
return { last, prev, diff: +(last - prev).toFixed(1) };
}

function getStudentSummary(student, workoutHistory, customPrograms) {
const history = workoutHistory[student.id] || {};
const program = getStudentProgram(student, customPrograms || {});
if (!program) return { up: 0, down: 0, same: 0, noData: 0, total: 0, exercises: [] };
const seen = new Set();
const exercises = program.days.flatMap(d => d.exercises).filter(e => {
if (seen.has(e.name)) return false;
seen.add(e.name); return true;
});
let up = 0, down = 0, same = 0, noData = 0;
exercises.forEach(ex => {
const histKey = ex._origName || ex.name;
const t = getExTrend(histKey, history);
if (!t) { noData++; return; }
if (t.diff > 0) up++;
else if (t.diff < 0) down++;
else same++;
});
return { up, down, same, noData, total: exercises.length };
}

function CoachProgress({ students, workoutHistory, customPrograms }) {
const [selId, setSelId] = useState(null);
const [selExercise, setSelExercise] = useState(””);

// ── DETAIL view ──────────────────────────────────────────────────────────────
const student = selId ? students.find(s => s.id === selId) : null;
const history = student ? (workoutHistory[student.id] || {}) : {};
const program = student ? getStudentProgram(student, customPrograms || {}) : null;

const exercisesByDay = program
? program.days.filter(d => d.exercises.length > 0).map(d => ({ dayName: d.name, exercises: d.exercises }))
: [];

const seen2 = new Set();
const allExercises = program
? program.days.flatMap(d => d.exercises).filter(e => { if (seen2.has(e.name)) return false; seen2.add(e.name); return true; })
: [];

const activeEx = selExercise || allExercises[0]?.name || “”;
const histKey = allExercises.find(e => e.name === activeEx)?._origName || activeEx;
const exData = history[histKey] || [];
const chartData = exData.map(s => ({
date: s.date.slice(5),
maxKg: Math.max(…s.sets.map(x => x.kg)),
avgKg: +(s.sets.reduce((a, b) => a + b.kg, 0) / s.sets.length).toFixed(1),
volume: s.sets.reduce((a, b) => a + b.kg * b.reps, 0),
}));

// ── OVERVIEW: all exercises as cards for selected student ──────────────────
const exCards = allExercises.map(ex => {
const hk = ex._origName || ex.name;
const sessions = history[hk] || [];
const last = sessions.at(-1);
const prev = sessions.at(-2);
const lastKg = last ? Math.max(…last.sets.map(s => s.kg)) : null;
const prevKg = prev ? Math.max(…prev.sets.map(s => s.kg)) : null;
const diff = (lastKg !== null && prevKg !== null) ? +(lastKg - prevKg).toFixed(1) : null;
const trend = diff === null ? “none” : diff > 0 ? “up” : diff < 0 ? “down” : “same”;
return { name: ex.name, lastKg, prevKg, diff, trend, sessions: sessions.length };
});

const trendStyle = (t) => ({
up:   { bg: “rgba(16,185,129,0.12)”,  border: “rgba(16,185,129,0.3)”,  color: “#10b981”,  icon: “▲” },
down: { bg: “rgba(239,68,68,0.12)”,   border: “rgba(239,68,68,0.3)”,   color: “#ef4444”,  icon: “▼” },
same: { bg: “rgba(245,158,11,0.1)”,   border: “rgba(245,158,11,0.25)”, color: “#f59e0b”,  icon: “→” },
none: { bg: “rgba(255,255,255,0.03)”, border: “rgba(255,255,255,0.08)”, color: “#475569”, icon: “—” },
}[t]);

return (
<div>
<h2 style={{ color: “#818cf8”, marginBottom: 4 }}>📈 İlerleme Takibi</h2>
<p style={{ color: “#64748b”, fontSize: 13, marginBottom: 20 }}>Tüm öğrenciler → öğrenciye tıkla → tüm egzersizler</p>

```
  {/* ── ÜST: Öğrenci özet kartları ── */}
  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 10, marginBottom: 28 }}>
    {students.map(s => {
      const sum = getStudentSummary(s, workoutHistory, customPrograms);
      const isActive = selId === s.id;
      return (
        <div key={s.id} onClick={() => { setSelId(isActive ? null : s.id); setSelExercise(""); }}
          style={{ background: isActive ? "rgba(99,102,241,0.18)" : "rgba(255,255,255,0.04)", border: isActive ? "2px solid #6366f1" : "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "14px 16px", cursor: "pointer", transition: "all 0.15s" }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>{s.name}</div>
          <div style={{ color: "#64748b", fontSize: 11, marginBottom: 10 }}>{s.program.split("(")[0].trim()}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            <div style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.25)", borderRadius: 7, padding: "5px 8px", textAlign: "center" }}>
              <div style={{ color: "#10b981", fontSize: 18, fontWeight: 800 }}>{sum.up}</div>
              <div style={{ color: "#64748b", fontSize: 9 }}>▲ Artıyor</div>
            </div>
            <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.22)", borderRadius: 7, padding: "5px 8px", textAlign: "center" }}>
              <div style={{ color: "#ef4444", fontSize: 18, fontWeight: 800 }}>{sum.down}</div>
              <div style={{ color: "#64748b", fontSize: 9 }}>▼ Düşüyor</div>
            </div>
            <div style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.22)", borderRadius: 7, padding: "5px 8px", textAlign: "center" }}>
              <div style={{ color: "#f59e0b", fontSize: 18, fontWeight: 800 }}>{sum.same}</div>
              <div style={{ color: "#64748b", fontSize: 9 }}>→ Sabit</div>
            </div>
            <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 7, padding: "5px 8px", textAlign: "center" }}>
              <div style={{ color: "#475569", fontSize: 18, fontWeight: 800 }}>{sum.noData}</div>
              <div style={{ color: "#475569", fontSize: 9 }}>Kayıt yok</div>
            </div>
          </div>
          {isActive && <div style={{ marginTop: 8, color: "#6366f1", fontSize: 11, textAlign: "center" }}>▼ detay açık</div>}
        </div>
      );
    })}
  </div>

  {/* ── ALT: Seçili öğrencinin egzersiz kartları ── */}
  {student && (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <span style={{ color: "#818cf8", fontWeight: 700, fontSize: 15 }}>{student.name}</span>
        <span style={{ color: "#475569", fontSize: 12 }}>— tüm egzersizler</span>
        <span style={{ color: "#334155", fontSize: 11, marginLeft: "auto" }}>Bir kartı tıkla → grafik</span>
      </div>

      {/* Egzersiz kartları — grouped by day */}
      {exercisesByDay.map(group => (
        <div key={group.dayName} style={{ marginBottom: 18 }}>
          <div style={{ color: "#475569", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>{group.dayName}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))", gap: 8 }}>
            {group.exercises.map(ex => {
              const card = exCards.find(c => c.name === ex.name);
              if (!card) return null;
              const ts = trendStyle(card.trend);
              const isSelEx = activeEx === ex.name;
              return (
                <div key={ex.name} onClick={() => setSelExercise(isSelEx ? "" : ex.name)}
                  style={{ background: isSelEx ? "rgba(99,102,241,0.2)" : ts.bg, border: isSelEx ? "2px solid #6366f1" : `1px solid ${ts.border}`, borderRadius: 10, padding: "10px 12px", cursor: "pointer", transition: "all 0.15s" }}>
                  <div style={{ color: "#e2e8f0", fontSize: 12, fontWeight: 600, marginBottom: 6, lineHeight: 1.3 }}>{ex.name}</div>
                  {card.lastKg !== null ? (
                    <>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 2 }}>
                        <span style={{ color: ts.color, fontSize: 20, fontWeight: 800 }}>{card.lastKg}</span>
                        <span style={{ color: "#64748b", fontSize: 11 }}>kg</span>
                        <span style={{ color: ts.color, fontSize: 13, marginLeft: 2 }}>{ts.icon}</span>
                      </div>
                      {card.diff !== null && (
                        <div style={{ color: ts.color, fontSize: 11 }}>
                          {card.diff > 0 ? "+" : ""}{card.diff} kg son sefere göre
                        </div>
                      )}
                      <div style={{ color: "#334155", fontSize: 10, marginTop: 3 }}>{card.sessions} seans</div>
                    </>
                  ) : (
                    <div style={{ color: "#334155", fontSize: 11, marginTop: 4 }}>Kayıt yok</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* ── Seçili egzersiz grafiği ── */}
      {activeEx && chartData.length > 0 && (
        <div style={{ marginTop: 8, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(99,102,241,0.25)", borderRadius: 14, padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={{ color: "#818cf8", fontWeight: 700, fontSize: 14 }}>{activeEx}</span>
            <div style={{ display: "flex", gap: 12 }}>
              {[
                { label: "Başlangıç", val: chartData[0].maxKg + " kg", color: "#64748b" },
                { label: "Son", val: chartData.at(-1).maxKg + " kg", color: "#818cf8" },
                { label: "Fark", val: (chartData.at(-1).maxKg > chartData[0].maxKg ? "+" : "") + (chartData.at(-1).maxKg - chartData[0].maxKg).toFixed(1) + " kg", color: chartData.at(-1).maxKg >= chartData[0].maxKg ? "#10b981" : "#ef4444" },
              ].map(c => (
                <div key={c.label} style={{ textAlign: "center" }}>
                  <div style={{ color: "#475569", fontSize: 10 }}>{c.label}</div>
                  <div style={{ color: c.color, fontSize: 15, fontWeight: 800 }}>{c.val}</div>
                </div>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" stroke="#475569" tick={{ fill: "#94a3b8", fontSize: 11 }} />
              <YAxis stroke="#475569" tick={{ fill: "#94a3b8", fontSize: 11 }} domain={["auto","auto"]} />
              <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(99,102,241,0.4)", borderRadius: 8, color: "#e2e8f0" }} />
              <Line type="monotone" dataKey="maxKg" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: "#6366f1", r: 5 }} name="Maks kg" />
              <Line type="monotone" dataKey="avgKg" stroke="#8b5cf6" strokeWidth={1.5} strokeDasharray="4 2" dot={false} name="Ort. kg" />
            </LineChart>
          </ResponsiveContainer>
          {/* Set geçmişi compact */}
          <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 5 }}>
            {[...exData].reverse().slice(0, 5).map((session, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "5px 8px", background: "rgba(255,255,255,0.02)", borderRadius: 7 }}>
                <span style={{ color: "#475569", fontSize: 11, minWidth: 55 }}>{session.date}</span>
                <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                  {session.sets.map((set, j) => (
                    <span key={j} style={{ background: "rgba(99,102,241,0.2)", color: "#818cf8", borderRadius: 5, padding: "1px 7px", fontSize: 11 }}>
                      {set.kg}×{set.reps}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {activeEx && chartData.length === 0 && (
        <div style={{ marginTop: 8, background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.08)", borderRadius: 12, padding: 24, textAlign: "center", color: "#475569" }}>
          "{activeEx}" için henüz kayıt yok.
        </div>
      )}
    </>
  )}
</div>
```

);
}

// ── Coach: Measurements ───────────────────────────────────────────────────────
function CoachMeasurements({ students, measurements }) {
const [selId, setSelId] = useState(students[0]?.id || “”);
const [selMetric, setSelMetric] = useState(“bel”);

const data = (measurements[selId] || []).map(m => ({
date: m.date.slice(5),
…m,
}));

const metrics = Object.keys(MEAS_LABELS);
const latest = data.at(-1);
const first = data[0];

return (
<div>
<h2 style={{ color: “#818cf8”, marginBottom: 20 }}>📏 Vücut Ölçü Takibi</h2>
<div style={{ display: “flex”, gap: 12, marginBottom: 24, flexWrap: “wrap” }}>
<div>
<label style={{ color: “#64748b”, fontSize: 12, display: “block”, marginBottom: 4 }}>Öğrenci</label>
<select value={selId} onChange={e => setSelId(e.target.value)}
style={{ background: “#1e293b”, border: “1px solid rgba(255,255,255,0.1)”, borderRadius: 8, padding: “8px 12px”, color: “#e2e8f0”, fontSize: 14 }}>
{students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
</select>
</div>
<div>
<label style={{ color: “#64748b”, fontSize: 12, display: “block”, marginBottom: 4 }}>Ölçü</label>
<div style={{ display: “flex”, gap: 6, flexWrap: “wrap” }}>
{metrics.map(m => (
<button key={m} onClick={() => setSelMetric(m)}
style={{ background: selMetric === m ? MEAS_COLORS[m] : “rgba(255,255,255,0.06)”, color: selMetric === m ? “#fff” : “#94a3b8”, border: “none”, borderRadius: 6, padding: “6px 12px”, cursor: “pointer”, fontSize: 12, fontWeight: selMetric === m ? 700 : 400 }}>
{MEAS_LABELS[m]}
</button>
))}
</div>
</div>
</div>

```
  {data.length > 0 ? (
    <>
      {/* Summary */}
      {latest && first && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 10, marginBottom: 24 }}>
          {metrics.map(m => {
            const diff = latest[m] - first[m];
            return (
              <div key={m} style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${MEAS_COLORS[m]}33`, borderRadius: 10, padding: "10px 12px", textAlign: "center" }}>
                <div style={{ color: "#64748b", fontSize: 10, marginBottom: 2 }}>{MEAS_LABELS[m]}</div>
                <div style={{ color: MEAS_COLORS[m], fontSize: 18, fontWeight: 800 }}>{latest[m]}</div>
                <div style={{ fontSize: 10, color: diff > 0 ? "#10b981" : diff < 0 ? "#ef4444" : "#94a3b8" }}>
                  {diff > 0 ? "+" : ""}{diff.toFixed(1)} cm
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Chart */}
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 20, marginBottom: 16 }}>
        <div style={{ color: "#94a3b8", fontSize: 13, marginBottom: 12 }}>{MEAS_LABELS[selMetric]} — cm</div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="date" stroke="#475569" tick={{ fill: "#94a3b8", fontSize: 11 }} />
            <YAxis stroke="#475569" tick={{ fill: "#94a3b8", fontSize: 11 }} domain={["auto", "auto"]} />
            <Tooltip contentStyle={{ background: "#1e293b", border: `1px solid ${MEAS_COLORS[selMetric]}66`, borderRadius: 8, color: "#e2e8f0" }} />
            <Line type="monotone" dataKey={selMetric} stroke={MEAS_COLORS[selMetric]} strokeWidth={2.5} dot={{ fill: MEAS_COLORS[selMetric], r: 4 }} name={MEAS_LABELS[selMetric] + " (cm)"} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* All metrics mini chart */}
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 20 }}>
        <div style={{ color: "#94a3b8", fontSize: 13, marginBottom: 12 }}>Tüm Ölçüler</div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="date" stroke="#475569" tick={{ fill: "#94a3b8", fontSize: 11 }} />
            <YAxis stroke="#475569" tick={{ fill: "#94a3b8", fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#e2e8f0" }} />
            <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 11 }} />
            {metrics.map(m => (
              <Line key={m} type="monotone" dataKey={m} stroke={MEAS_COLORS[m]} strokeWidth={1.5} dot={false} name={MEAS_LABELS[m]} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </>
  ) : (
    <div style={{ color: "#475569", textAlign: "center", padding: 60 }}>Bu öğrenci için henüz ölçü kaydı yok.</div>
  )}
</div>
```

);
}

// ── Coach: Meal Planner (Drag & Drop) ─────────────────────────────────────────
function CoachMealPlanner({ students, foodLibrary, setFoodLibrary, mealPlans, setMealPlans }) {
const [selId, setSelId] = useState(students[0]?.id || “”);
const [dragging, setDragging] = useState(null);
const [dragAmount, setDragAmount] = useState(100);
const [search, setSearch] = useState(””);
const [selCat, setSelCat] = useState(“Tümü”);
const [showAddFood, setShowAddFood] = useState(false);
const [newFood, setNewFood] = useState({ name: “”, cal: “”, p: “”, c: “”, f: “”, cat: “Diğer” });
const [pendingAmount, setPendingAmount] = useState({});

const SLOTS = [“Kahvaltı”, “Öğle Yemeği”, “Ara Öğün”, “Akşam Yemeği”];
const CATS = [“Tümü”, …Array.from(new Set(foodLibrary.map(f => f.cat || “Diğer”)))];
const student = students.find(s => s.id === selId);
const calGoal = student?.calories || 2000;
const pGoal = student?.protein || 150;
const cGoal = student?.carbs || 200;
const fGoal = student?.fat || 60;

const plan = mealPlans[selId] || { “Kahvaltı”: [], “Öğle Yemeği”: [], “Ara Öğün”: [], “Akşam Yemeği”: [] };
const updatePlan = (newPlan) => setMealPlans(p => ({ …p, [selId]: newPlan }));

const calcMacros = (items) => items.reduce((acc, f) => {
const r = (f.amount || 100) / 100;
return { cal: acc.cal + f.cal * r, p: acc.p + f.p * r, c: acc.c + f.c * r, fat: acc.fat + f.f * r };
}, { cal: 0, p: 0, c: 0, fat: 0 });

const getSlotMacros = (slot) => calcMacros(plan[slot] || []);
const totalMacros = SLOTS.reduce((acc, slot) => {
const m = getSlotMacros(slot);
return { cal: acc.cal + m.cal, p: acc.p + m.p, c: acc.c + m.c, fat: acc.fat + m.fat };
}, { cal: 0, p: 0, c: 0, fat: 0 });

const pct = (v, goal) => Math.min(100, Math.round(v / goal * 100));
const barColor = (p) => p >= 100 ? “#ef4444” : p >= 85 ? “#f59e0b” : “#10b981”;

const handleDrop = (slot) => {
if (!dragging) return;
const food = foodLibrary.find(f => f.id === dragging);
if (!food) return;
const already = plan[slot]?.some(f => f.id === food.id);
if (already) return;
const amt = pendingAmount[dragging] || 100;
updatePlan({ …plan, [slot]: […(plan[slot] || []), { …food, amount: amt }] });
setDragging(null);
setPendingAmount(p => { const n = {…p}; delete n[dragging]; return n; });
};

const removeFromSlot = (slot, foodId) => {
updatePlan({ …plan, [slot]: plan[slot].filter(f => f.id !== foodId) });
};

const updateAmount = (slot, foodId, amt) => {
updatePlan({ …plan, [slot]: plan[slot].map(f => f.id === foodId ? { …f, amount: +amt } : f) });
};

const filtered = foodLibrary.filter(f =>
f.name.toLowerCase().includes(search.toLowerCase()) &&
(selCat === “Tümü” || (f.cat || “Diğer”) === selCat)
);

const addCustomFood = () => {
const f = { id: “custom_” + Date.now(), name: newFood.name, cat: newFood.cat || “Diğer”, cal: +newFood.cal, p: +newFood.p, c: +newFood.c, f: +newFood.f, per: 100 };
setFoodLibrary(p => […p, f]);
setNewFood({ name: “”, cal: “”, p: “”, c: “”, f: “”, cat: “Diğer” });
setShowAddFood(false);
};

const MacroBar = ({ label, val, goal, color }) => (
<div style={{ flex: 1 }}>
<div style={{ display: “flex”, justifyContent: “space-between”, marginBottom: 3 }}>
<span style={{ color: “#94a3b8”, fontSize: 11 }}>{label}</span>
<span style={{ color, fontSize: 11, fontWeight: 700 }}>{Math.round(val)}/{goal}</span>
</div>
<div style={{ background: “rgba(255,255,255,0.08)”, borderRadius: 4, height: 5 }}>
<div style={{ background: barColor(pct(val, goal)), height: 5, borderRadius: 4, width: pct(val, goal) + “%”, transition: “width 0.3s” }} />
</div>
</div>
);

const calPct = pct(totalMacros.cal, calGoal);
const calBarColor = barColor(calPct);

return (
<div>
<h2 style={{ color: “#818cf8”, marginBottom: 4 }}>🥗 Beslenme Planı</h2>
<p style={{ color: “#64748b”, fontSize: 13, marginBottom: 16 }}>Besin kartına gram gir, öğün kutusuna sürükle</p>

```
  {/* Student selector */}
  <div style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
    <div>
      <label style={{ color: "#64748b", fontSize: 12, display: "block", marginBottom: 4 }}>Öğrenci</label>
      <select value={selId} onChange={e => setSelId(e.target.value)}
        style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "8px 12px", color: "#e2e8f0", fontSize: 14 }}>
        {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
    </div>
  </div>

  {/* Kalori & makro hedef progress */}
  <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "14px 18px", marginBottom: 20 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 8 }}>
      <div>
        <span style={{ color: calBarColor, fontSize: 22, fontWeight: 800 }}>{Math.round(totalMacros.cal)}</span>
        <span style={{ color: "#475569", fontSize: 14 }}> / {calGoal} kcal</span>
      </div>
      <span style={{ color: calBarColor, fontSize: 13, fontWeight: 700 }}>%{calPct}</span>
    </div>
    <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 6, height: 8, marginBottom: 12 }}>
      <div style={{ background: calBarColor, height: 8, borderRadius: 6, width: calPct + "%", transition: "width 0.4s" }} />
    </div>
    <div style={{ display: "flex", gap: 16 }}>
      <MacroBar label="Protein" val={totalMacros.p} goal={pGoal} color="#818cf8" />
      <MacroBar label="Karbo" val={totalMacros.c} goal={cGoal} color="#f59e0b" />
      <MacroBar label="Yağ" val={totalMacros.fat} goal={fGoal} color="#ef4444" />
    </div>
  </div>

  <div style={{ display: "grid", gridTemplateColumns: "290px 1fr", gap: 20 }}>
    {/* Food Library */}
    <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <span style={{ color: "#94a3b8", fontSize: 13, fontWeight: 700 }}>Besin Kütüphanesi</span>
        <button onClick={() => setShowAddFood(p => !p)} style={{ background: "rgba(99,102,241,0.2)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 6, padding: "3px 8px", cursor: "pointer", fontSize: 12 }}>+ Ekle</button>
      </div>
      {showAddFood && (
        <div style={{ marginBottom: 10, background: "rgba(0,0,0,0.2)", borderRadius: 8, padding: 10 }}>
          {[["İsim", "name"], ["kcal/100g", "cal"], ["Protein", "p"], ["Karbo", "c"], ["Yağ", "f"]].map(([label, key]) => (
            <input key={key} placeholder={label} value={newFood[key]} onChange={e => setNewFood(p => ({ ...p, [key]: e.target.value }))}
              style={{ width: "100%", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, padding: "5px 8px", color: "#e2e8f0", fontSize: 12, marginBottom: 4, boxSizing: "border-box" }} />
          ))}
          <button onClick={addCustomFood} style={{ width: "100%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", borderRadius: 6, padding: "6px", cursor: "pointer", fontSize: 12 }}>Kaydet</button>
        </div>
      )}
      <input placeholder="🔍 Ara..." value={search} onChange={e => setSearch(e.target.value)}
        style={{ width: "100%", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "6px 10px", color: "#e2e8f0", fontSize: 12, marginBottom: 6, boxSizing: "border-box" }} />
      <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 8 }}>
        {CATS.map(cat => (
          <button key={cat} onClick={() => setSelCat(cat)}
            style={{ background: selCat === cat ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.05)", color: selCat === cat ? "#e2e8f0" : "#64748b", border: selCat === cat ? "1px solid rgba(99,102,241,0.5)" : "1px solid rgba(255,255,255,0.07)", borderRadius: 5, padding: "3px 7px", cursor: "pointer", fontSize: 10, fontWeight: selCat === cat ? 700 : 400 }}>
            {cat}
          </button>
        ))}
      </div>
      <div style={{ maxHeight: 480, overflowY: "auto", display: "flex", flexDirection: "column", gap: 5 }}>
        {filtered.map(food => {
          const amt = pendingAmount[food.id] || 100;
          const previewCal = Math.round(food.cal * amt / 100);
          const previewP = (food.p * amt / 100).toFixed(1);
          const previewC = (food.c * amt / 100).toFixed(1);
          const previewF = (food.f * amt / 100).toFixed(1);
          return (
            <div key={food.id} draggable onDragStart={() => setDragging(food.id)}
              style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: 8, padding: "8px 10px", cursor: "grab", userSelect: "none" }}>
              <div style={{ color: "#e2e8f0", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>{food.name}</div>
              {/* Gram input */}
              <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
                <input
                  type="number" min={1} max={2000}
                  value={amt}
                  onClick={e => e.stopPropagation()}
                  onChange={e => setPendingAmount(p => ({ ...p, [food.id]: +e.target.value }))}
                  style={{ width: 56, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 5, padding: "3px 6px", color: "#e2e8f0", fontSize: 12, textAlign: "center" }}
                />
                <span style={{ color: "#64748b", fontSize: 11 }}>g</span>
                <span style={{ color: "#6366f1", fontSize: 11, fontWeight: 700 }}>{previewCal} kcal</span>
              </div>
              <div style={{ color: "#475569", fontSize: 10 }}>P:{previewP}g · K:{previewC}g · Y:{previewF}g</div>
            </div>
          );
        })}
      </div>
    </div>

    {/* Meal Slots */}
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      {SLOTS.map(slot => {
        const macros = getSlotMacros(slot);
        return (
          <div key={slot} onDragOver={e => e.preventDefault()} onDrop={() => handleDrop(slot)}
            style={{ background: "rgba(255,255,255,0.03)", border: "2px dashed rgba(99,102,241,0.25)", borderRadius: 12, padding: 14, minHeight: 160 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ color: "#818cf8", fontWeight: 700, fontSize: 13 }}>{slot}</span>
              <span style={{ color: "#64748b", fontSize: 11 }}>{Math.round(macros.cal)} kcal</span>
            </div>
            <div style={{ color: "#475569", fontSize: 10, marginBottom: 8 }}>P:{Math.round(macros.p)}g K:{Math.round(macros.c)}g Y:{Math.round(macros.fat)}g</div>
            {(plan[slot] || []).length === 0 && (
              <div style={{ color: "#334155", fontSize: 12, textAlign: "center", paddingTop: 16 }}>Buraya sürükle & bırak</div>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              {(plan[slot] || []).map(food => {
                const r = food.amount / 100;
                const fCal = Math.round(food.cal * r);
                const fP = (food.p * r).toFixed(1);
                const fC = (food.c * r).toFixed(1);
                const fF = (food.f * r).toFixed(1);
                return (
                  <div key={food.id} style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 8, padding: "7px 10px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                      <span style={{ color: "#e2e8f0", fontSize: 11, fontWeight: 600 }}>{food.name}</span>
                      <button onClick={() => removeFromSlot(slot, food.id)} style={{ background: "rgba(239,68,68,0.2)", color: "#ef4444", border: "none", borderRadius: 4, padding: "1px 6px", cursor: "pointer", fontSize: 11 }}>×</button>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <input type="number" min={1} max={2000} value={food.amount}
                        onChange={e => updateAmount(slot, food.id, e.target.value)}
                        style={{ width: 56, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 5, padding: "2px 5px", color: "#e2e8f0", fontSize: 12, textAlign: "center" }} />
                      <span style={{ color: "#64748b", fontSize: 10 }}>g</span>
                      <span style={{ color: "#6366f1", fontSize: 11, fontWeight: 700 }}>{fCal} kcal</span>
                      <span style={{ color: "#475569", fontSize: 10 }}>P:{fP} K:{fC} Y:{fF}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  </div>
</div>
```

);
}

// ── Coach: Notes ──────────────────────────────────────────────────────────────
function CoachNotes({ students, notes, workoutHistory, mealPlans }) {
const [selId, setSelId] = useState(students[0]?.id || “”);
const studentNotes = notes[selId] || [];
const student = students.find(s => s.id === selId);
const SLOTS = [“Kahvaltı”, “Öğle Yemeği”, “Ara Öğün”, “Akşam Yemeği”];

// Weekly kcal from meal plan (simulated 7 days with variance)
const plan = mealPlans[selId];
const planCal = plan ? SLOTS.reduce((acc, slot) => {
return acc + (plan[slot] || []).reduce((a, f) => a + f.cal * (f.amount || 100) / 100, 0);
}, 0) : 0;

const today = new Date();
const weeklyKcal = Array.from({ length: 7 }, (_, i) => {
const d = new Date(today); d.setDate(d.getDate() - (6 - i));
const label = d.toLocaleDateString(“tr-TR”, { weekday: “short” });
const variance = planCal > 0 ? (Math.random() - 0.45) * 350 : 0;
return { day: label, cal: Math.max(0, Math.round(planCal + variance)) };
});
const weekAvgKcal = Math.round(weeklyKcal.reduce((a, b) => a + b.cal, 0) / 7);

// Weekly water (simulated)
const waterGoal = student?.waterGoal || 3.0;
const weeklyWater = Array.from({ length: 7 }, (_, i) => {
const d = new Date(today); d.setDate(d.getDate() - (6 - i));
const label = d.toLocaleDateString(“tr-TR”, { weekday: “short” });
const val = +(waterGoal * (0.7 + Math.random() * 0.5)).toFixed(1);
return { day: label, su: Math.min(val, waterGoal * 1.2) };
});
const weekAvgWater = (weeklyWater.reduce((a, b) => a + b.su, 0) / 7).toFixed(1);

return (
<div>
<h2 style={{ color: “#818cf8”, marginBottom: 20 }}>📝 Öğrenci Notları & Haftalık Özet</h2>

```
  {/* Student selector */}
  <div style={{ marginBottom: 20 }}>
    <label style={{ color: "#64748b", fontSize: 12, display: "block", marginBottom: 4 }}>Öğrenci</label>
    <select value={selId} onChange={e => setSelId(e.target.value)}
      style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "8px 12px", color: "#e2e8f0", fontSize: 14 }}>
      {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
    </select>
  </div>

  {/* Haftalık Özet kartları */}
  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
    {/* Haftalık Kalori */}
    <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <span style={{ color: "#94a3b8", fontSize: 13, fontWeight: 700 }}>🔥 Haftalık Kalori</span>
        <div style={{ textAlign: "right" }}>
          <div style={{ color: "#818cf8", fontSize: 16, fontWeight: 800 }}>{weekAvgKcal} kcal</div>
          <div style={{ color: "#475569", fontSize: 10 }}>haftalık ort.</div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={110}>
        <LineChart data={weeklyKcal}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="day" stroke="#475569" tick={{ fill: "#94a3b8", fontSize: 10 }} />
          <YAxis stroke="#475569" tick={{ fill: "#94a3b8", fontSize: 10 }} domain={[0, (student?.calories || 2500) * 1.2]} width={38} />
          <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(99,102,241,0.4)", borderRadius: 8, color: "#e2e8f0", fontSize: 11 }} />
          <Line type="monotone" dataKey="cal" stroke="#6366f1" strokeWidth={2} dot={{ fill: "#6366f1", r: 3 }} name="kcal" />
          <Line type="monotone" dataKey={() => student?.calories || 2000} stroke="#ef4444" strokeWidth={1} strokeDasharray="5 3" dot={false} name="Hedef" />
        </LineChart>
      </ResponsiveContainer>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
        {weeklyKcal.map((d, i) => (
          <div key={i} style={{ textAlign: "center" }}>
            <div style={{ color: "#475569", fontSize: 9 }}>{d.day}</div>
            <div style={{ color: d.cal >= (student?.calories || 2000) * 0.9 ? "#10b981" : "#f59e0b", fontSize: 10, fontWeight: 700 }}>{d.cal}</div>
          </div>
        ))}
      </div>
    </div>

    {/* Haftalık Su */}
    <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <span style={{ color: "#94a3b8", fontSize: 13, fontWeight: 700 }}>💧 Haftalık Su</span>
        <div style={{ textAlign: "right" }}>
          <div style={{ color: "#06b6d4", fontSize: 16, fontWeight: 800 }}>{weekAvgWater} L</div>
          <div style={{ color: "#475569", fontSize: 10 }}>haftalık ort. · hedef {waterGoal}L</div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={110}>
        <LineChart data={weeklyWater}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="day" stroke="#475569" tick={{ fill: "#94a3b8", fontSize: 10 }} />
          <YAxis stroke="#475569" tick={{ fill: "#94a3b8", fontSize: 10 }} domain={[0, waterGoal * 1.3]} width={28} />
          <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(6,182,212,0.4)", borderRadius: 8, color: "#e2e8f0", fontSize: 11 }} />
          <Line type="monotone" dataKey="su" stroke="#06b6d4" strokeWidth={2} dot={{ fill: "#06b6d4", r: 3 }} name="L" />
          <Line type="monotone" dataKey={() => waterGoal} stroke="#3b82f6" strokeWidth={1} strokeDasharray="5 3" dot={false} name="Hedef" />
        </LineChart>
      </ResponsiveContainer>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
        {weeklyWater.map((d, i) => (
          <div key={i} style={{ textAlign: "center" }}>
            <div style={{ color: "#475569", fontSize: 9 }}>{d.day}</div>
            <div style={{ color: d.su >= waterGoal * 0.9 ? "#10b981" : "#f59e0b", fontSize: 10, fontWeight: 700 }}>{d.su}L</div>
          </div>
        ))}
      </div>
    </div>
  </div>

  {/* Notlar */}
  <div style={{ color: "#94a3b8", fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Öğrenci Notları</div>
  {studentNotes.length === 0 ? (
    <div style={{ color: "#475569", textAlign: "center", padding: 40 }}>Henüz not yok.</div>
  ) : (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {studentNotes.map((n, i) => (
        <div key={i} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: 16 }}>
          <div style={{ color: "#64748b", fontSize: 12, marginBottom: 8 }}>📅 {n.date}</div>
          <div style={{ color: "#e2e8f0", fontSize: 14, lineHeight: 1.5 }}>{n.text}</div>
        </div>
      ))}
    </div>
  )}
</div>
```

);
}

// ── Coach: Supplements ────────────────────────────────────────────────────────
function CoachSupplements({ students, supplements, setSupplements }) {
const [selId, setSelId] = useState(students[0]?.id || “”);
const [form, setForm] = useState({ name: “”, dose: “”, timing: “”, note: “” });
const [adding, setAdding] = useState(false);

const studentSupps = supplements[selId] || [];

const addSupp = () => {
if (!form.name.trim()) return;
const newSupp = { id: “sup_” + Date.now(), …form };
setSupplements(p => ({ …p, [selId]: […(p[selId] || []), newSupp] }));
setForm({ name: “”, dose: “”, timing: “”, note: “” });
setAdding(false);
};

const removeSupp = (id) => {
setSupplements(p => ({ …p, [selId]: p[selId].filter(s => s.id !== id) }));
};

const SUPP_ICONS = { “Whey”: “🥛”, “Kreatin”: “⚡”, “Omega”: “🐟”, “Vitamin”: “💊”, “Magnezyum”: “🌙”, “Kafein”: “☕”, “Collagen”: “🦴”, “BCAA”: “🔬” };
const getSuppIcon = (name) => {
const key = Object.keys(SUPP_ICONS).find(k => name.includes(k));
return key ? SUPP_ICONS[key] : “💊”;
};

return (
<div>
<h2 style={{ color: “#818cf8”, marginBottom: 20 }}>💊 Supplement Programı</h2>

```
  <div style={{ display: "flex", gap: 12, marginBottom: 20, alignItems: "center", flexWrap: "wrap" }}>
    <div>
      <label style={{ color: "#64748b", fontSize: 12, display: "block", marginBottom: 4 }}>Öğrenci</label>
      <select value={selId} onChange={e => setSelId(e.target.value)}
        style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "8px 12px", color: "#e2e8f0", fontSize: 14 }}>
        {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
    </div>
    <button onClick={() => setAdding(p => !p)}
      style={{ marginTop: 16, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontWeight: 700, fontSize: 13 }}>
      + Supplement Ekle
    </button>
  </div>

  {/* Add form */}
  {adding && (
    <div style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.25)", borderRadius: 12, padding: 16, marginBottom: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
        {[["Supplement Adı", "name"], ["Doz", "dose"], ["Zamanlama", "timing"], ["Not", "note"]].map(([label, key]) => (
          <div key={key}>
            <label style={{ color: "#94a3b8", fontSize: 11, display: "block", marginBottom: 3 }}>{label}</label>
            <input value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
              placeholder={label}
              style={{ width: "100%", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 7, padding: "7px 10px", color: "#e2e8f0", fontSize: 13, boxSizing: "border-box" }} />
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={addSupp} style={{ background: "linear-gradient(135deg,#10b981,#059669)", color: "#fff", border: "none", borderRadius: 7, padding: "8px 18px", cursor: "pointer", fontWeight: 700, fontSize: 13 }}>Kaydet</button>
        <button onClick={() => setAdding(false)} style={{ background: "rgba(255,255,255,0.08)", color: "#94a3b8", border: "none", borderRadius: 7, padding: "8px 14px", cursor: "pointer", fontSize: 13 }}>İptal</button>
      </div>
    </div>
  )}

  {/* Supplement list */}
  {studentSupps.length === 0 ? (
    <div style={{ color: "#475569", textAlign: "center", padding: 50 }}>Bu öğrenci için supplement eklenmemiş.</div>
  ) : (
    <div style={{ display: "grid", gap: 10 }}>
      {studentSupps.map(s => (
        <div key={s.id} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "14px 16px", display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontSize: 28 }}>{getSuppIcon(s.name)}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 3 }}>{s.name}</div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <span style={{ color: "#818cf8", fontSize: 12 }}>📏 {s.dose}</span>
              <span style={{ color: "#10b981", fontSize: 12 }}>⏰ {s.timing}</span>
              {s.note && <span style={{ color: "#64748b", fontSize: 12 }}>💬 {s.note}</span>}
            </div>
          </div>
          <button onClick={() => removeSupp(s.id)}
            style={{ background: "rgba(239,68,68,0.15)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 7, padding: "5px 10px", cursor: "pointer", fontSize: 12 }}>🗑️</button>
        </div>
      ))}
    </div>
  )}
</div>
```

);
}

// ─── STUDENT PANEL ────────────────────────────────────────────────────────────
function StudentPanel({ student, workoutHistory, setWorkoutHistory, measurements, setMeasurements, notes, setNotes, mealPlans, customPrograms, supplements, onBack }) {
const [tab, setTab] = useState(“today”);
const [water, setWater] = useState(0);

const tabs = [
{ id: “today”,    label: “🏠 Bugün” },
{ id: “workout”,  label: “🏋️ Antrenman” },
{ id: “progress”, label: “📈 Gelişimim” },
{ id: “measurements”, label: “📏 Ölçülerim” },
{ id: “meals”,    label: “🥗 Beslenme” },
{ id: “notes”,    label: “📝 Koça Not” },
];

return (
<div style={{ minHeight: “100vh”, background: “#0f172a”, color: “#e2e8f0”, fontFamily: “‘Segoe UI’,sans-serif” }}>
<div style={{ background: “rgba(30,27,75,0.9)”, borderBottom: “1px solid rgba(99,102,241,0.3)”, padding: “12px 24px”, display: “flex”, alignItems: “center”, justifyContent: “space-between” }}>
<div style={{ display: “flex”, alignItems: “center”, gap: 12 }}>
<span style={{ fontSize: 24 }}>🦅</span>
<span style={{ fontWeight: 800, fontSize: 18, color: “#818cf8” }}>HawkCoach Pro</span>
<span style={{ color: “#64748b”, fontSize: 13 }}>— {student.name}</span>
</div>
<button onClick={onBack} style={{ background: “rgba(255,255,255,0.1)”, color: “#94a3b8”, border: “none”, borderRadius: 8, padding: “6px 14px”, cursor: “pointer”, fontSize: 13 }}>← Çıkış</button>
</div>

```
  <div style={{ display: "flex", gap: 4, padding: "12px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)", overflowX: "auto" }}>
    {tabs.map(t => (
      <button key={t.id} onClick={() => setTab(t.id)} style={{ background: tab === t.id ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "rgba(255,255,255,0.06)", color: tab === t.id ? "#fff" : "#94a3b8", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13, fontWeight: tab === t.id ? 700 : 400, whiteSpace: "nowrap" }}>{t.label}</button>
    ))}
  </div>

  <div style={{ padding: 24, maxWidth: 900, margin: "0 auto" }}>
    {tab === "today"   && <StudentToday student={student} water={water} setWater={setWater} mealPlans={mealPlans} onGoWorkout={() => setTab("workout")} />}
    {tab === "workout" && <StudentWorkout student={student} workoutHistory={workoutHistory} setWorkoutHistory={setWorkoutHistory} customPrograms={customPrograms} />}
    {tab === "progress" && <StudentProgress student={student} workoutHistory={workoutHistory} customPrograms={customPrograms} />}
    {tab === "measurements" && <StudentMeasurements student={student} measurements={measurements} setMeasurements={setMeasurements} />}
    {tab === "meals"   && <StudentMeals student={student} mealPlans={mealPlans} supplements={supplements} />}
    {tab === "notes"   && <StudentNotes student={student} notes={notes} setNotes={setNotes} />}
  </div>
</div>
```

);
}

// ── Student: Today’s Focus ────────────────────────────────────────────────────
function StudentToday({ student, water, setWater, mealPlans, onGoWorkout }) {
const today = new Date().toLocaleDateString(“tr-TR”, { weekday: “long”, day: “numeric”, month: “long” });
const waterGoal = student.waterGoal || 3.0;
const waterPct = Math.min(100, Math.round((water / waterGoal) * 100));

// Macro rings from meal plan
const SLOTS = [“Kahvaltı”, “Öğle Yemeği”, “Ara Öğün”, “Akşam Yemeği”];
const plan = mealPlans[student.id];
const eaten = plan ? SLOTS.reduce((acc, slot) => {
(plan[slot] || []).forEach(f => {
const r = (f.amount || 100) / 100;
acc.cal += f.cal * r; acc.p += f.p * r; acc.c += f.c * r; acc.fat += f.f * r;
});
return acc;
}, { cal: 0, p: 0, c: 0, fat: 0 }) : { cal: 0, p: 0, c: 0, fat: 0 };

const pPct = Math.min(100, Math.round((eaten.p / student.protein) * 100));
const cPct = Math.min(100, Math.round((eaten.c / student.carbs) * 100));
const fPct = Math.min(100, Math.round((eaten.fat / student.fat) * 100));
const remainCal = Math.max(0, student.calories - eaten.cal);

// Next workout day
const program = PROGRAMS[student.program];
const nextDay = program?.days.find(d => d.exercises.length > 0);

return (
<div>
<div style={{ color: “#64748b”, fontSize: 13, marginBottom: 4 }}>{today}</div>
<h2 style={{ color: “#e2e8f0”, fontSize: 22, fontWeight: 800, margin: “0 0 24px” }}>Bugünkü Görevlerin 👋</h2>

```
  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
    {/* Workout card */}
    <div style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 14, padding: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ color: "#818cf8", fontWeight: 800, fontSize: 16, marginBottom: 4 }}>🏋️ Antrenman</div>
          <div style={{ color: "#e2e8f0", fontSize: 14 }}>{nextDay?.name || "Program yüklü"}</div>
          <div style={{ color: "#64748b", fontSize: 12, marginTop: 2 }}>{student.program}</div>
        </div>
        <button onClick={onGoWorkout} style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", borderRadius: 10, padding: "10px 18px", cursor: "pointer", fontWeight: 700, fontSize: 13 }}>
          ▶ Başlat
        </button>
      </div>
    </div>

    {/* Macro rings card */}
    <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 18 }}>
      <div style={{ color: "#94a3b8", fontWeight: 800, fontSize: 15, marginBottom: 14 }}>🥗 Makro Takibi</div>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 36, fontWeight: 900, color: remainCal < 200 ? "#10b981" : "#e2e8f0" }}>{Math.round(remainCal)}</div>
          <div style={{ color: "#64748b", fontSize: 12 }}>Kalan kcal</div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        {[
          { label: "Protein", pct: pPct, eaten: Math.round(eaten.p), goal: student.protein, color: "#3b82f6" },
          { label: "Karbo", pct: cPct, eaten: Math.round(eaten.c), goal: student.carbs, color: "#f59e0b" },
          { label: "Yağ", pct: fPct, eaten: Math.round(eaten.fat), goal: student.fat, color: "#ef4444" },
        ].map(m => (
          <div key={m.label} style={{ textAlign: "center" }}>
            <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 8, height: 6, marginBottom: 6, overflow: "hidden" }}>
              <div style={{ background: m.color, height: 6, borderRadius: 8, width: `${m.pct}%`, transition: "width 0.5s" }} />
            </div>
            <div style={{ color: m.color, fontWeight: 700, fontSize: 13 }}>{m.eaten}g <span style={{ color: "#475569", fontWeight: 400 }}>/ {m.goal}g</span></div>
            <div style={{ color: "#64748b", fontSize: 11 }}>{m.label} %{m.pct}</div>
          </div>
        ))}
      </div>
    </div>

    {/* Water card */}
    <div style={{ background: "rgba(6,182,212,0.08)", border: "1px solid rgba(6,182,212,0.25)", borderRadius: 14, padding: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div>
          <div style={{ color: "#06b6d4", fontWeight: 800, fontSize: 15 }}>💧 Su Takibi</div>
          <div style={{ color: "#94a3b8", fontSize: 12, marginTop: 2 }}>{water.toFixed(1)} / {waterGoal} L — %{waterPct}</div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {[0.25, 0.5, 1].map(amt => (
            <button key={amt} onClick={() => setWater(w => Math.min(waterGoal + 1, +(w + amt).toFixed(2)))}
              style={{ background: "rgba(6,182,212,0.2)", color: "#06b6d4", border: "1px solid rgba(6,182,212,0.3)", borderRadius: 8, padding: "6px 10px", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>
              +{amt}L
            </button>
          ))}
          <button onClick={() => setWater(0)} style={{ background: "rgba(239,68,68,0.15)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, padding: "6px 8px", cursor: "pointer", fontSize: 11 }}>Sıfırla</button>
        </div>
      </div>
      <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 8, height: 8, overflow: "hidden" }}>
        <div style={{ background: "linear-gradient(90deg,#06b6d4,#0ea5e9)", height: 8, borderRadius: 8, width: `${waterPct}%`, transition: "width 0.4s" }} />
      </div>
      {/* Water glasses */}
      <div style={{ display: "flex", gap: 4, marginTop: 10, flexWrap: "wrap" }}>
        {Array.from({ length: Math.round(waterGoal / 0.25) }, (_, i) => (
          <span key={i} style={{ fontSize: 16, opacity: i < Math.round(water / 0.25) ? 1 : 0.2 }}>🥤</span>
        ))}
      </div>
    </div>
  </div>
</div>
```

);
}

// ── Student: Workout Log ──────────────────────────────────────────────────────
function StudentWorkout({ student, workoutHistory, setWorkoutHistory, customPrograms }) {
const program = getStudentProgram(student, customPrograms || {});
const [dayIdx, setDayIdx] = useState(0);
const [sessionSets, setSessionSets] = useState({});
const [saved, setSaved] = useState(false);
const [restTimer, setRestTimer] = useState(null); // { seconds, active, exName }
const [restSecondsLeft, setRestSecondsLeft] = useState(0);
const timerRef = useRef(null);

if (!program) return <div style={{ color: “#64748b” }}>Program bulunamadı.</div>;

const day = program.days[dayIdx];
const today = new Date().toISOString().slice(0, 10);

const setVal = (exName, setIdx, field, val) => {
setSessionSets(p => ({
…p,
[exName]: { …p[exName], [setIdx]: { …(p[exName]?.[setIdx] || {}), [field]: val } }
}));
};

const parseSetCount = (setsStr) => {
const parts = setsStr.split(”+”).map(p => p.trim());
let total = 0;
parts.forEach(part => { const m = part.match(/^(\d+)/); if (m) total += parseInt(m[1]); });
return total || 3;
};

const startRest = (exName, seconds = 90) => {
if (timerRef.current) clearInterval(timerRef.current);
setRestSecondsLeft(seconds);
setRestTimer({ seconds, active: true, exName });
timerRef.current = setInterval(() => {
setRestSecondsLeft(prev => {
if (prev <= 1) { clearInterval(timerRef.current); setRestTimer(null); return 0; }
return prev - 1;
});
}, 1000);
};

const stopRest = () => { clearInterval(timerRef.current); setRestTimer(null); setRestSecondsLeft(0); };

const saveSession = () => {
const newHistory = { …workoutHistory };
if (!newHistory[student.id]) newHistory[student.id] = {};
// map display name back to original name for storage
const nameMap = {};
(program?.days || []).forEach(d => d.exercises.forEach(ex => {
nameMap[ex.name] = ex._origName || ex.name;
}));
Object.entries(sessionSets).forEach(([exName, sets]) => {
const storageKey = nameMap[exName] || exName;
const setsArr = Object.entries(sets).map(([, s]) => ({
kg: +(s.kg || 0), reps: +(s.reps || 0), rpe: +(s.rpe || 0)
})).filter(s => s.kg > 0);
if (setsArr.length > 0) {
if (!newHistory[student.id][storageKey]) newHistory[student.id][storageKey] = [];
newHistory[student.id][storageKey] = […newHistory[student.id][storageKey], { date: today, sets: setsArr }];
}
});
setWorkoutHistory(newHistory);
setSaved(true);
setTimeout(() => setSaved(false), 2500);
setSessionSets({});
};

const fmtTime = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

return (
<div>
{/* Rest timer banner */}
{restTimer && (
<div style={{ background: “linear-gradient(135deg,rgba(99,102,241,0.25),rgba(139,92,246,0.25))”, border: “1px solid rgba(99,102,241,0.5)”, borderRadius: 12, padding: “12px 16px”, marginBottom: 16, display: “flex”, alignItems: “center”, justifyContent: “space-between” }}>
<div>
<div style={{ color: “#818cf8”, fontWeight: 700, fontSize: 13 }}>⏱️ Dinlenme — {restTimer.exName}</div>
<div style={{ color: “#e2e8f0”, fontSize: 28, fontWeight: 900, fontVariantNumeric: “tabular-nums” }}>{fmtTime(restSecondsLeft)}</div>
</div>
<div style={{ display: “flex”, gap: 8 }}>
<div style={{ width: 60, height: 60, borderRadius: “50%”, background: “conic-gradient(#6366f1 “ + Math.round((1 - restSecondsLeft / restTimer.seconds) * 360) + “deg, rgba(255,255,255,0.1) 0deg)”, display: “flex”, alignItems: “center”, justifyContent: “center” }}>
<div style={{ width: 48, height: 48, borderRadius: “50%”, background: “#0f172a” }} />
</div>
<button onClick={stopRest} style={{ background: “rgba(239,68,68,0.2)”, color: “#ef4444”, border: “1px solid rgba(239,68,68,0.3)”, borderRadius: 8, padding: “8px 12px”, cursor: “pointer”, fontSize: 12 }}>Atla</button>
</div>
</div>
)}

```
  <div style={{ marginBottom: 20 }}>
    <div style={{ color: "#64748b", fontSize: 13, marginBottom: 8 }}>{student.program}</div>
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
      {program.days.map((d, i) => (
        <button key={i} onClick={() => { setDayIdx(i); setSessionSets({}); stopRest(); }}
          style={{ background: dayIdx === i ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "rgba(255,255,255,0.06)", color: dayIdx === i ? "#fff" : "#94a3b8", border: "none", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 12, fontWeight: dayIdx === i ? 700 : 400 }}>
          {d.name}
        </button>
      ))}
    </div>
  </div>

  {day.exercises.length === 0 ? (
    <div style={{ color: "#475569", textAlign: "center", padding: 60, fontSize: 18 }}>😴 Dinlenme Günü</div>
  ) : (
    <>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {day.exercises.map(ex => {
          const numSets = parseSetCount(ex.sets);
          const lastSession = (workoutHistory[student.id]?.[ex.name] || []).at(-1);
          return (
            <div key={ex.name} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{ex.name}</div>
                  <div style={{ color: "#6366f1", fontSize: 12, marginTop: 2 }}>{ex.sets}</div>
                </div>
                {lastSession && (
                  <div style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 8, padding: "5px 10px", textAlign: "right" }}>
                    <div style={{ color: "#64748b", fontSize: 10 }}>Geçen hafta</div>
                    <div style={{ color: "#10b981", fontSize: 12, fontWeight: 700 }}>
                      {lastSession.sets.map(s => `${s.kg}kg×${s.reps}${s.rpe ? ` RPE${s.rpe}` : ""}`).join(" · ")}
                    </div>
                  </div>
                )}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {Array.from({ length: numSets }, (_, i) => {
                  const setDone = sessionSets[ex.name]?.[i]?.kg && sessionSets[ex.name]?.[i]?.reps;
                  return (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, background: setDone ? "rgba(16,185,129,0.06)" : "transparent", borderRadius: 8, padding: "4px 6px" }}>
                      <span style={{ color: setDone ? "#10b981" : "#475569", fontSize: 12, minWidth: 44, fontWeight: 600 }}>
                        {setDone ? "✓" : ""} Set {i + 1}
                      </span>
                      <input type="number" placeholder="kg" value={sessionSets[ex.name]?.[i]?.kg || ""}
                        onChange={e => setVal(ex.name, i, "kg", e.target.value)}
                        style={{ width: 64, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "6px 8px", color: "#e2e8f0", fontSize: 14, textAlign: "center" }} />
                      <span style={{ color: "#475569", fontSize: 11 }}>kg</span>
                      <input type="number" placeholder="×" value={sessionSets[ex.name]?.[i]?.reps || ""}
                        onChange={e => setVal(ex.name, i, "reps", e.target.value)}
                        style={{ width: 56, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "6px 8px", color: "#e2e8f0", fontSize: 14, textAlign: "center" }} />
                      <span style={{ color: "#475569", fontSize: 11 }}>tekrar</span>
                      {/* RPE */}
                      <select value={sessionSets[ex.name]?.[i]?.rpe || ""}
                        onChange={e => setVal(ex.name, i, "rpe", e.target.value)}
                        style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "6px 6px", color: sessionSets[ex.name]?.[i]?.rpe ? "#f59e0b" : "#475569", fontSize: 12 }}>
                        <option value="">RPE</option>
                        {[6,7,7.5,8,8.5,9,9.5,10].map(r => <option key={r} value={r}>RPE {r}</option>)}
                      </select>
                      {/* Rest timer trigger */}
                      {setDone && (
                        <button onClick={() => startRest(ex.name, 90)}
                          style={{ background: "rgba(99,102,241,0.2)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 7, padding: "5px 8px", cursor: "pointer", fontSize: 11 }}>
                          ⏱ 90s
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <button onClick={saveSession} style={{ marginTop: 24, background: saved ? "linear-gradient(135deg,#10b981,#059669)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", borderRadius: 12, padding: "14px 32px", cursor: "pointer", fontSize: 15, fontWeight: 700, width: "100%" }}>
        {saved ? "✅ Kaydedildi!" : "💾 Antrenmanı Kaydet"}
      </button>
    </>
  )}
</div>
```

);
}

// ── Student: My Progress ──────────────────────────────────────────────────────
function StudentProgress({ student, workoutHistory, customPrograms }) {
const history = workoutHistory[student.id] || {};
const program = getStudentProgram(student, customPrograms || {});

// ALL exercises from program grouped by day
const exercisesByDay = program
? program.days.filter(d => d.exercises.length > 0).map(d => ({ dayName: d.name, exercises: d.exercises }))
: [];

const firstEx = exercisesByDay[0]?.exercises[0]?.name || “”;
const [selEx, setSelEx] = useState(firstEx);
const activeEx = selEx || firstEx;
const exData = history[activeEx] || [];
const hasHistory = exData.length > 0;

const chartData = exData.map(s => ({
date: s.date.slice(5),
maxKg: Math.max(…s.sets.map(x => x.kg)),
volume: s.sets.reduce((a, b) => a + b.kg * b.reps, 0),
}));

return (
<div>
<h2 style={{ color: “#818cf8”, marginBottom: 8 }}>📈 Gelişimim</h2>
<div style={{ color: “#64748b”, fontSize: 13, marginBottom: 16 }}>{student.program}</div>

```
  {/* Exercise picker grouped by day */}
  {exercisesByDay.length > 0 && (
    <div style={{ marginBottom: 24 }}>
      {exercisesByDay.map(group => (
        <div key={group.dayName} style={{ marginBottom: 12 }}>
          <div style={{ color: "#475569", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 5 }}>{group.dayName}</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {group.exercises.map(ex => {
              const hasData = (history[ex.name] || []).length > 0;
              const isActive = activeEx === ex.name;
              return (
                <button key={ex.name} onClick={() => setSelEx(ex.name)}
                  style={{
                    background: isActive ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : hasData ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.06)",
                    color: isActive ? "#fff" : hasData ? "#10b981" : "#64748b",
                    border: isActive ? "none" : hasData ? "1px solid rgba(16,185,129,0.3)" : "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 8, padding: "5px 11px", cursor: "pointer", fontSize: 12, fontWeight: isActive ? 700 : 400,
                  }}>
                  {ex.name}{hasData ? " ●" : ""}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div style={{ fontSize: 11, color: "#475569" }}><span style={{ color: "#10b981" }}>●</span> = kayıt var</div>
    </div>
  )}

  {hasHistory ? (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 20 }}>
        {[
          { label: "Mevcut Maks", value: chartData.at(-1).maxKg + " kg", color: "#818cf8" },
          { label: "Başlangıç", value: chartData[0].maxKg + " kg", color: "#64748b" },
          { label: "Fark", value: (chartData.at(-1).maxKg - chartData[0].maxKg > 0 ? "+" : "") + (chartData.at(-1).maxKg - chartData[0].maxKg).toFixed(1) + " kg", color: "#10b981" },
        ].map(c => (
          <div key={c.label} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "12px 16px", textAlign: "center" }}>
            <div style={{ color: "#64748b", fontSize: 11, marginBottom: 4 }}>{c.label}</div>
            <div style={{ color: c.color, fontSize: 20, fontWeight: 800 }}>{c.value}</div>
          </div>
        ))}
      </div>
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 20 }}>
        <div style={{ color: "#94a3b8", fontSize: 13, marginBottom: 12 }}>{activeEx} — Maks Ağırlık (kg)</div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="date" stroke="#475569" tick={{ fill: "#94a3b8", fontSize: 11 }} />
            <YAxis stroke="#475569" tick={{ fill: "#94a3b8", fontSize: 11 }} domain={["auto", "auto"]} />
            <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(99,102,241,0.4)", borderRadius: 8, color: "#e2e8f0" }} />
            <Line type="monotone" dataKey="maxKg" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: "#6366f1", r: 5 }} name="Maks kg" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </>
  ) : (
    <div style={{ background: "rgba(255,255,255,0.03)", border: "1px dashed rgba(255,255,255,0.1)", borderRadius: 12, padding: 40, textAlign: "center" }}>
      <div style={{ fontSize: 28, marginBottom: 8 }}>📊</div>
      <div style={{ color: "#475569", fontSize: 14 }}>
        {activeEx ? `"${activeEx}" için henüz kayıt yok.` : "Bir egzersiz seç."}
      </div>
      <div style={{ color: "#334155", fontSize: 12, marginTop: 4 }}>Antrenman sekmesinden kg + tekrar girdikçe burada grafik görünecek.</div>
    </div>
  )}
</div>
```

);
}

// ── Student: Measurements ─────────────────────────────────────────────────────
function StudentMeasurements({ student, measurements, setMeasurements }) {
const myData = measurements[student.id] || [];
const [form, setForm] = useState({ bel: “”, omuz: “”, kol: “”, gogus: “”, kalca: “”, bacak: “” });
const [saved, setSaved] = useState(false);
const [selMetric, setSelMetric] = useState(“bel”);

const save = () => {
const entry = { date: new Date().toISOString().slice(0, 10), …Object.fromEntries(Object.entries(form).map(([k, v]) => [k, +v])) };
setMeasurements(p => ({ …p, [student.id]: […(p[student.id] || []), entry] }));
setSaved(true);
setTimeout(() => setSaved(false), 2000);
setForm({ bel: “”, omuz: “”, kol: “”, gogus: “”, kalca: “”, bacak: “” });
};

const chartData = myData.map(m => ({ date: m.date.slice(5), …m }));

return (
<div>
<h2 style={{ color: “#818cf8”, marginBottom: 20 }}>📏 Haftalık Vücut Ölçüleri</h2>

```
  {/* Entry form */}
  <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: 16, marginBottom: 24 }}>
    <div style={{ color: "#94a3b8", fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Bu Haftanın Ölçüleri (cm)</div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
      {Object.keys(MEAS_LABELS).map(k => (
        <div key={k}>
          <label style={{ color: "#64748b", fontSize: 11, display: "block", marginBottom: 3 }}>{MEAS_LABELS[k]}</label>
          <input type="number" placeholder="cm" value={form[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
            style={{ width: "100%", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "7px 10px", color: "#e2e8f0", fontSize: 14, boxSizing: "border-box" }} />
        </div>
      ))}
    </div>
    <button onClick={save} style={{ marginTop: 12, background: saved ? "linear-gradient(135deg,#10b981,#059669)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", borderRadius: 10, padding: "10px 24px", cursor: "pointer", fontWeight: 700 }}>
      {saved ? "✅ Kaydedildi!" : "Ölçüleri Kaydet"}
    </button>
  </div>

  {chartData.length > 0 && (
    <>
      {/* Metric selector */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
        {Object.keys(MEAS_LABELS).map(m => (
          <button key={m} onClick={() => setSelMetric(m)}
            style={{ background: selMetric === m ? MEAS_COLORS[m] : "rgba(255,255,255,0.06)", color: selMetric === m ? "#fff" : "#94a3b8", border: "none", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 12 }}>
            {MEAS_LABELS[m]}
          </button>
        ))}
      </div>
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 20 }}>
        <div style={{ color: "#94a3b8", fontSize: 13, marginBottom: 12 }}>{MEAS_LABELS[selMetric]} — cm</div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="date" stroke="#475569" tick={{ fill: "#94a3b8", fontSize: 11 }} />
            <YAxis stroke="#475569" tick={{ fill: "#94a3b8", fontSize: 11 }} domain={["auto", "auto"]} />
            <Tooltip contentStyle={{ background: "#1e293b", border: `1px solid ${MEAS_COLORS[selMetric]}66`, borderRadius: 8, color: "#e2e8f0" }} />
            <Line type="monotone" dataKey={selMetric} stroke={MEAS_COLORS[selMetric]} strokeWidth={2.5} dot={{ fill: MEAS_COLORS[selMetric], r: 4 }} name={MEAS_LABELS[selMetric]} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </>
  )}
</div>
```

);
}

// ── Student: Meals ────────────────────────────────────────────────────────────
function StudentMeals({ student, mealPlans, supplements }) {
const SLOTS = [“Kahvaltı”, “Öğle Yemeği”, “Ara Öğün”, “Akşam Yemeği”];
const plan = mealPlans[student.id];
const calGoal = student.calories || 2000;
const pGoal = student.protein || 150;
const cGoal = student.carbs || 200;
const fGoal = student.fat || 60;

// Mock weekly calorie history (last 7 days) for demo
const today = new Date();
const weeklyData = Array.from({ length: 7 }, (_, i) => {
const d = new Date(today);
d.setDate(d.getDate() - (6 - i));
const label = d.toLocaleDateString(“tr-TR”, { weekday: “short” });
// simulate some daily cals based on plan
const baseCal = plan ? SLOTS.reduce((acc, slot) => {
return acc + (plan[slot] || []).reduce((a, f) => a + f.cal * (f.amount || 100) / 100, 0);
}, 0) : 0;
const variance = (Math.random() - 0.5) * 400;
return { day: label, cal: Math.max(0, Math.round(baseCal + variance)) };
});
const weekAvg = Math.round(weeklyData.reduce((a, b) => a + b.cal, 0) / 7);

if (!plan || SLOTS.every(s => (plan[s] || []).length === 0)) {
return (
<div>
<h2 style={{ color: “#818cf8”, marginBottom: 20 }}>🥗 Beslenme Planım</h2>
<div style={{ color: “#475569”, textAlign: “center”, padding: 60 }}>Koçun henüz beslenme planı oluşturmadı.</div>
</div>
);
}

const totalMacros = SLOTS.reduce((acc, slot) => {
const items = plan[slot] || [];
items.forEach(f => {
const r = (f.amount || 100) / 100;
acc.cal += f.cal * r; acc.p += f.p * r; acc.c += f.c * r; acc.fat += f.f * r;
});
return acc;
}, { cal: 0, p: 0, c: 0, fat: 0 });

const pct = (v, g) => Math.min(100, Math.round(v / g * 100));
const barColor = (p) => p >= 100 ? “#ef4444” : p >= 85 ? “#f59e0b” : “#10b981”;
const calPct = pct(totalMacros.cal, calGoal);
const calColor = barColor(calPct);

return (
<div>
<h2 style={{ color: “#818cf8”, marginBottom: 16 }}>🥗 Beslenme Planım</h2>

```
  {/* Günlük kalori hedefi */}
  <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "16px 20px", marginBottom: 16 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 6 }}>
      <div>
        <span style={{ color: calColor, fontSize: 28, fontWeight: 800 }}>{Math.round(totalMacros.cal)}</span>
        <span style={{ color: "#475569", fontSize: 14 }}> / {calGoal} kcal</span>
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ color: calColor, fontSize: 14, fontWeight: 700 }}>%{calPct} tamamlandı</div>
        <div style={{ color: "#475569", fontSize: 11 }}>{calGoal - Math.round(totalMacros.cal) > 0 ? `Kalan: ${calGoal - Math.round(totalMacros.cal)} kcal` : "Hedef aşıldı!"}</div>
      </div>
    </div>
    <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 6, height: 10, marginBottom: 12 }}>
      <div style={{ background: calColor, height: 10, borderRadius: 6, width: calPct + "%", transition: "width 0.5s" }} />
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
      {[
        { label: "Protein", val: totalMacros.p, goal: pGoal, color: "#818cf8" },
        { label: "Karbonhidrat", val: totalMacros.c, goal: cGoal, color: "#f59e0b" },
        { label: "Yağ", val: totalMacros.fat, goal: fGoal, color: "#ef4444" },
      ].map(m => {
        const mp = pct(m.val, m.goal);
        return (
          <div key={m.label}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
              <span style={{ color: "#94a3b8", fontSize: 11 }}>{m.label}</span>
              <span style={{ color: m.color, fontSize: 11, fontWeight: 700 }}>{Math.round(m.val)}/{m.goal}g</span>
            </div>
            <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 3, height: 5 }}>
              <div style={{ background: barColor(mp), height: 5, borderRadius: 3, width: mp + "%" }} />
            </div>
          </div>
        );
      })}
    </div>
  </div>

  {/* Haftalık Kalori Grafiği */}
  <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 16, marginBottom: 20 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
      <span style={{ color: "#94a3b8", fontSize: 13, fontWeight: 700 }}>Haftalık Kalori</span>
      <span style={{ color: "#818cf8", fontSize: 12 }}>Ort: <b>{weekAvg}</b> kcal</span>
    </div>
    <ResponsiveContainer width="100%" height={140}>
      <LineChart data={weeklyData}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis dataKey="day" stroke="#475569" tick={{ fill: "#94a3b8", fontSize: 11 }} />
        <YAxis stroke="#475569" tick={{ fill: "#94a3b8", fontSize: 11 }} domain={[0, calGoal * 1.2]} />
        <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(99,102,241,0.4)", borderRadius: 8, color: "#e2e8f0" }} />
        <Line type="monotone" dataKey="cal" stroke="#6366f1" strokeWidth={2} dot={{ fill: "#6366f1", r: 4 }} name="kcal" />
        <Line type="monotone" dataKey={() => calGoal} stroke="#ef4444" strokeWidth={1} strokeDasharray="6 3" dot={false} name="Hedef" />
      </LineChart>
    </ResponsiveContainer>
  </div>

  {/* Öğünler */}
  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
    {SLOTS.map(slot => {
      const items = plan[slot] || [];
      if (items.length === 0) return null;
      const slotCal = Math.round(items.reduce((a, f) => a + f.cal * (f.amount || 100) / 100, 0));
      const slotP = (items.reduce((a, f) => a + f.p * (f.amount || 100) / 100, 0)).toFixed(1);
      const slotC = (items.reduce((a, f) => a + f.c * (f.amount || 100) / 100, 0)).toFixed(1);
      const slotF = (items.reduce((a, f) => a + f.f * (f.amount || 100) / 100, 0)).toFixed(1);
      return (
        <div key={slot} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span style={{ color: "#818cf8", fontWeight: 700, fontSize: 14 }}>{slot}</span>
            <span style={{ color: "#6366f1", fontSize: 12, fontWeight: 700 }}>{slotCal} kcal</span>
          </div>
          <div style={{ color: "#475569", fontSize: 10, marginBottom: 10 }}>P:{slotP}g · K:{slotC}g · Y:{slotF}g</div>
          {items.map(f => {
            const r = (f.amount || 100) / 100;
            return (
              <div key={f.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "5px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <span style={{ color: "#e2e8f0", fontSize: 13 }}>{f.name}</span>
                <div style={{ textAlign: "right" }}>
                  <div style={{ color: "#94a3b8", fontSize: 12 }}>{f.amount || 100}g · <b style={{ color: "#818cf8" }}>{Math.round(f.cal * r)}</b> kcal</div>
                  <div style={{ color: "#475569", fontSize: 10 }}>P:{(f.p*r).toFixed(1)} K:{(f.c*r).toFixed(1)} Y:{(f.f*r).toFixed(1)}</div>
                </div>
              </div>
            );
          })}
        </div>
      );
    })}
  </div>

  {/* Supplement programı */}
  {(() => {
    const supps = (supplements || {})[student.id] || [];
    if (supps.length === 0) return null;
    const SUPP_ICONS = { "Whey": "🥛", "Kreatin": "⚡", "Omega": "🐟", "Vitamin": "💊", "Magnezyum": "🌙", "Kafein": "☕", "Collagen": "🦴", "BCAA": "🔬" };
    const getIcon = (name) => { const k = Object.keys(SUPP_ICONS).find(k => name.includes(k)); return k ? SUPP_ICONS[k] : "💊"; };
    return (
      <div style={{ marginTop: 20 }}>
        <div style={{ color: "#94a3b8", fontSize: 14, fontWeight: 700, marginBottom: 12 }}>💊 Supplement Programım</div>
        <div style={{ display: "grid", gap: 8 }}>
          {supps.map(s => (
            <div key={s.id} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "12px 14px", display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 24 }}>{getIcon(s.name)}</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{s.name}</div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 2 }}>
                  <span style={{ color: "#818cf8", fontSize: 12 }}>📏 {s.dose}</span>
                  <span style={{ color: "#10b981", fontSize: 12 }}>⏰ {s.timing}</span>
                  {s.note && <span style={{ color: "#64748b", fontSize: 12 }}>💬 {s.note}</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  })()}
</div>
```

);
}

// ── Student: Notes to Coach ───────────────────────────────────────────────────
function StudentNotes({ student, notes, setNotes }) {
const myNotes = notes[student.id] || [];
const [text, setText] = useState(””);
const MAX = 300;
const [saved, setSaved] = useState(false);

const send = () => {
if (!text.trim()) return;
const entry = { date: new Date().toISOString().slice(0, 10), text: text.trim() };
setNotes(p => ({ …p, [student.id]: [entry, …(p[student.id] || [])] }));
setText(””);
setSaved(true);
setTimeout(() => setSaved(false), 2000);
};

return (
<div>
<h2 style={{ color: “#818cf8”, marginBottom: 8 }}>📝 Koça Not Yaz</h2>
<p style={{ color: “#64748b”, fontSize: 13, marginBottom: 20 }}>Koçuna kısa bir not bırak (max 300 karakter)</p>

```
  <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: 16, marginBottom: 24 }}>
    <textarea value={text} onChange={e => setText(e.target.value.slice(0, MAX))} placeholder="Bugün nasıl hissettin? Bir ağrı var mı? Koçuna söylemek istediğin bir şey?"
      style={{ width: "100%", minHeight: 100, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "10px 12px", color: "#e2e8f0", fontSize: 14, resize: "vertical", boxSizing: "border-box", outline: "none", lineHeight: 1.5 }} />
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
      <span style={{ color: text.length >= MAX * 0.9 ? "#ef4444" : "#475569", fontSize: 12 }}>{text.length}/{MAX}</span>
      <button onClick={send} style={{ background: saved ? "linear-gradient(135deg,#10b981,#059669)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", borderRadius: 8, padding: "8px 20px", cursor: "pointer", fontWeight: 700 }}>
        {saved ? "✅ Gönderildi!" : "📤 Gönder"}
      </button>
    </div>
  </div>

  {myNotes.length > 0 && (
    <div>
      <div style={{ color: "#94a3b8", fontSize: 13, marginBottom: 12 }}>Geçmiş Notlar</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {myNotes.map((n, i) => (
          <div key={i} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "10px 14px" }}>
            <div style={{ color: "#64748b", fontSize: 11, marginBottom: 4 }}>📅 {n.date}</div>
            <div style={{ color: "#e2e8f0", fontSize: 13 }}>{n.text}</div>
          </div>
        ))}
      </div>
    </div>
  )}
</div>
```

);
}

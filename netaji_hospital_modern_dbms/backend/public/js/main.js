const API = {
  token: localStorage.getItem("token") || null,
  setToken(t){ this.token=t; if(t) localStorage.setItem("token",t); else localStorage.removeItem("token"); },
  headers(){ return this.token ? { "Content-Type":"application/json", "x-auth-token": this.token } : { "Content-Type":"application/json" }; },
  async get(path){ const r = await fetch(`/api${path}`, { headers: this.headers() }); if(!r.ok) throw new Error(await r.text()); return r.json(); },
  async post(path, body){ const r = await fetch(`/api${path}`, { method:"POST", headers: this.headers(), body: JSON.stringify(body) }); if(!r.ok) throw new Error(await r.text()); return r.json(); },
  async patch(path, body){ const r = await fetch(`/api${path}`, { method:"PATCH", headers: this.headers(), body: JSON.stringify(body) }); if(!r.ok) throw new Error(await r.text()); return r.json(); },
};

(function(){
  const link = document.getElementById("loginLink");
  if(!link) return;
  const u = JSON.parse(localStorage.getItem("user") || "null");
  if(u){ link.textContent = `${u.role[0].toUpperCase()+u.role.slice(1)}: ${u.name.split(" ")[0]}`; link.href="/dashboard.html"; }
})();

(async function(){
  if(document.getElementById("statPatients")){
    try{
      const s = await API.get("/stats");
      ["statPatients","statDoctors","statAppointments"].forEach((id,i)=>{
        const map = [s.patients, s.doctors, s.appointments];
        document.getElementById(id).textContent = map[i];
      });
      document.getElementById("statPatients2")?.replaceChildren(document.createTextNode(s.patients));
      document.getElementById("statDoctors2")?.replaceChildren(document.createTextNode(s.doctors));
      document.getElementById("statAppointments2")?.replaceChildren(document.createTextNode(s.appointments));
    }catch{}
  }
})();

(function(){
  const form = document.getElementById("loginForm");
  if(!form) return;
  form.addEventListener("submit", async (e)=>{
    e.preventDefault();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    try{
      const res = await API.post("/auth/login",{ email, password });
      API.setToken(res.token);
      localStorage.setItem("user", JSON.stringify(res.user));
      window.location.href="/dashboard.html";
    }catch{ alert("Login failed. Use demo accounts on page."); }
  });
})();

(async function(){
  const tbody = document.getElementById("apptTable");
  if(!tbody) return;
  const u = JSON.parse(localStorage.getItem("user") || "null");
  if(!u){ window.location.href="/login.html"; return; }
  document.getElementById("helloUser").textContent = `Welcome, ${u.name} (${u.role})`;
  try{
    const data = await API.get("/appointments");
    tbody.innerHTML = data.map(a=>`
      <tr class="border-t">
        <td class="py-2 pr-4">${new Date(a.appt_date).toLocaleString()}</td>
        <td class="py-2 pr-4">${a.patient_name || "-"}</td>
        <td class="py-2 pr-4">${a.doctor_name || "-"}</td>
        <td class="py-2 pr-4"><span class="px-2 py-1 rounded bg-slate-100">${a.status}</span></td>
      </tr>`).join("");
  }catch{ tbody.innerHTML = `<tr><td colspan="4" class="py-3 text-slate-500">Failed to load appointments</td></tr>`; }
})();

(async function(){
  const sel = document.getElementById("doctorSelect");
  const list = document.getElementById("myAppts");
  const form = document.getElementById("bookForm");
  if(!sel || !form) return;
  const u = JSON.parse(localStorage.getItem("user") || "null");
  if(!u){ window.location.href="/login.html"; return; }
  try{
    const docs = await API.get("/doctors");
    sel.innerHTML = `<option value="">Select doctor</option>` + docs.map(d=>`<option value="${d.id}">${d.name} — ${d.specialty}</option>`).join("");
  }catch{ sel.innerHTML = `<option>Failed to load doctors</option>`; }
  async function loadMine(){
    try{
      const data = await API.get("/appointments");
      list.innerHTML = data.map(a=>`<li class="p-3 bg-white rounded-xl shadow flex justify-between"><span>${new Date(a.appt_date).toLocaleString()} — ${a.doctor_name || a.patient_name} (${a.status})</span></li>`).join("");
    }catch{ list.innerHTML = `<li class="text-slate-500">Failed to load</li>`; }
  }
  loadMine();
  form.addEventListener("submit", async (e)=>{
    e.preventDefault();
    const doctor_id = Number(sel.value);
    const appt_date = document.getElementById("dateInput").value;
    const reason = document.getElementById("reasonInput").value;
    if(!doctor_id || !appt_date) return alert("Please select doctor and date");
    try{
      await API.post("/appointments",{ doctor_id, appt_date, reason });
      alert("Booked successfully!");
      loadMine();
    }catch{ alert("Failed to book. Maybe the slot is taken."); }
  });
})();

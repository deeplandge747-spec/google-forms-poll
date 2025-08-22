const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";


export async function createForm(form){
  const res = await fetch(`${API}/api/forms`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(form)
  });
  const data = await res.json();
  try{
    const list = JSON.parse(localStorage.getItem("my_forms") || "[]");
    list.unshift({ id: data.id, title: form.title || "(untitled)", type: form.type || "form", createdAt: new Date().toISOString() });
    localStorage.setItem("my_forms", JSON.stringify(list.slice(0,50)));
  } catch(e){}
  return data;
}
export async function fetchForm(id){
  const res = await fetch(`${API}/api/forms/${id}`);
  return res.json();
}
export async function submitResponse(id, payload){
  const res = await fetch(`${API}/api/forms/${id}/responses`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(payload)
  });
  return res.json();
}
export async function fetchResponses(id){
  const res = await fetch(`${API}/api/forms/${id}/responses`);
  return res.json();
}
export function csvUrl(id){
  return `${API}/api/forms/${id}/responses?format=csv`;
}
export async function fetchAnalytics(id){
  const res = await fetch(`${API}/api/forms/${id}/analytics`);
  return res.json();
}
export async function listForms(){
  const res = await fetch(`${API}/api/forms`);
  return res.json();
}

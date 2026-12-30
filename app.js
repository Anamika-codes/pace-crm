import { icons as I } from "./icons.js";
import {
  stages,
  day,
  seed,
  active,
  sum,
  followups,
  stats,
  update,
  find,
} from "./model.mjs";
const $ = (q) => document.querySelector(q);
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const money = (n) => "₹" + n.toLocaleString("en-IN");
const date = (d) =>
  d
    ? new Date(d + "T12:00:00").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      })
    : "No date";
const key = "pace.crm.v1";
let data = seed(),
  page = 0,
  list = false,
  sort = "default",
  q = "",
  timer;
function notify(text) {
  $("#toast").textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").textContent = ""), 2700);
}
try {
  data = JSON.parse(localStorage.getItem(key)) ?? data;
} catch {
  notify("Storage unavailable. Changes are temporary.");
}
function save(text) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    text = "Storage unavailable. Changes are temporary.";
  }
  dialog.close();
  render();
  notify(text);
}
const dialog = $("dialog");
const names = ["Pipeline", "Contacts", "Follow-ups", "Lost deals"];
const badge = (d) =>
  '<span class="pill s' + d.stage + '">' + stages[d.stage] + "</span>";
const due = (d) =>
  active(d)
    ? '<span class="due ' +
      (d.due && d.due < day() ? "late" : d.due === day() ? "now" : "") +
      '">' +
      I.CalendarDays +
      (d.due === day()
        ? "Today"
        : d.due === day(1)
          ? "Tomorrow"
          : date(d.due)) +
      "</span>"
    : '<span class="due">' + I.CircleCheck + stages[d.stage] + "</span>";
const logos = [
  "Diamond",
  "Hexagon",
  "Flower2",
  "Orbit",
  "Layers3",
  "Feather",
  "Triangle",
  "Leaf",
  "Box",
  "Coffee",
  "Sun",
];
function logo(d) {
  const i = d.id.startsWith("sample")
    ? Number(d.id.slice(6))
    : d.company.charCodeAt(0) % logos.length;
  return '<span class="logo c' + (i % 6) + '">' + I[logos[i]] + "</span>";
}
function card(d) {
  return `<button class="card" draggable="true" data-id="${d.id}"><span class="company">${logo(d)}<b>${esc(d.company)}</b></span><span class="project">${esc(d.title)}</span><strong>${money(d.value)}</strong><span class="bottom"><span class="person">${I.UserRound}${esc(d.name.split(" ")[0])}</span>${due(d)}</span></button>`;
}
function row(d) {
  return `<button class="item" data-id="${d.id}">${logo(d)}<span><b>${esc(page === 1 ? d.name : d.company)}</b><small>${esc(page === 1 ? d.email || d.company : d.title)}</small></span><span>${esc(page === 1 ? d.company : d.name)}</span>${badge(d)}<b>${money(d.value)}</b>${due(d)}${I.ChevronRight}</button>`;
}
function navigate(n) {
  page = n;
  q = "";
  $("input[type=search]").value = "";
  sort = "default";
  render();
}
function render() {
  const s = stats(data);
  $("nav").innerHTML = names
    .map(
      (label, i) =>
        `<button class="${i === page ? "selected" : ""}" data-page="${i}">${I[["Columns3", "UsersRound", "CalendarCheck", "CircleX"][i]]}${label}${i === 2 ? "<b>" + s.due + "</b>" : ""}</button>`,
    )
    .join("");
  $("#crumb").innerHTML =
    "Workspace " + I.ChevronRight + " <b>" + names[page] + "</b>";
  $("h1").textContent = page === 0 ? "Sales pipeline" : names[page];
  $("#metrics").hidden = !!page;
  $("#metrics").innerHTML = [
    ["Open pipeline", money(s.open), s.count + " active deals", "Wallet"],
    ["Won value", money(s.won), s.wins + " deals won", "Trophy"],
    [
      "Win rate",
      s.rate === null ? "—" : s.rate + "%",
      "Of closed deals",
      "Target",
    ],
    ["Follow-ups", s.due, "Due or overdue", "CalendarCheck"],
  ]
    .map(
      ([k, v, l, icon], i) =>
        `<div class="metric"><div><span>${k}</span><strong>${v}</strong><small>${l}</small></div><span class="logo c${[0, 3, 1, 4][i]}">${I[icon]}</span></div>`,
    )
    .join("");
  $("#bar").innerHTML =
    (page === 0
      ? `<div class="switch"><button class="${list ? "" : "chosen"}" data-view="board">${I.Columns3} Board</button><button class="${list ? "chosen" : ""}" data-view="list">${I.LayoutList} List</button></div>`
      : "<b>" +
        [
          "",
          "Contacts by deal",
          "Upcoming and overdue",
          "Closed without a sale",
        ][page] +
        "</b>") +
    `<select aria-label="Order or filter deals" id="sort"><option value="default">${page === 2 ? "By date" : "All deals"}</option><option value="value">Highest value</option><option value="due">Due now</option><option value="active">Open only</option></select>`;
  $("#sort").value = sort;
  $("#sort").onchange = (e) => {
    sort = e.target.value;
    display();
  };
  display();
}
function display() {
  let ds = find(page === 2 ? followups(data) : data, q).filter((d) =>
    page === 0 ? d.stage !== 4 : page === 3 ? d.stage === 4 : true,
  );
  if (sort === "value") ds.sort((a, b) => b.value - a.value);
  if (sort === "active") ds = ds.filter(active);
  if (sort === "due")
    ds = ds.filter((d) => active(d) && d.due && d.due <= day());
  const board = page === 0 && !list;
  $("#results").className = board ? "board" : "rows";
  $("#results").innerHTML = board
    ? stages
        .slice(0, 4)
        .map((name, i) => {
          const group = ds.filter((d) => d.stage === i);
          return `<div class="column s${i}" data-stage="${i}"><div class="stage"><i></i>${name}<small>${group.length}</small><button data-add="${i}" aria-label="Add deal to ${name}">${I.Plus}</button></div><div class="total">${money(sum(group))}</div>${group.map(card).join("") || '<span class="empty">No deals here</span>'}</div>`;
        })
        .join("")
    : ds.map(row).join("") || '<div class="empty">No matching deals.</div>';
}
const close =
  '<button type="button" class="close" aria-label="Close">' + I.X + "</button>";
function show(html) {
  dialog.innerHTML = html + close;
  $(".close").onclick = () => dialog.close();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function edit(d, stage = 0) {
  const current = d?.stage ?? stage;
  function input(label, k, type = "text", attrs = "", def = "") {
    return `<label>${label}<input type="${type}" name="${k}" value="${esc(d?.[k] ?? def)}" ${attrs} /></label>`;
  }
  show(`<h2 id="dialogTitle">${d ? "Deal details" : "New deal"}</h2><p>Demo only · Enter fictional details.</p><form>
 ${input("Company", "company", "text", 'required maxlength="48"')}
 ${input("Project", "title", "text", 'required maxlength="70"')}
 ${input("Contact name", "name", "text", 'required maxlength="60"')}
 ${input("Email", "email", "email", 'maxlength="120"')}
 ${input("Value (₹)", "value", "number", 'required min="0" max="999999999" step="1"')}
 <label>Stage<select name="stage">${stages.map((s, i) => '<option value="' + i + '" ' + (current === i ? "selected" : "") + ">" + s + "</option>").join("")}</select></label>
 ${input("Next follow-up", "due", "date", 'max="9999-12-31"', day(1))}
 <label class="full">Notes<textarea name="note" maxlength="900" rows="3">${esc(d?.note)}</textarea></label>
 <div class="full" id="err" role="alert"></div>
 <div class="full controls">${d ? '<button type="button" id="delete" aria-label="Delete deal">' + I.Trash2 + "</button>" : ""}<button class="primary">${d ? "Save changes" : "Create deal"}</button></div></form>
 ${d ? `<div class="history"><b>Activity</b>${d.log.map((l) => "<p>" + date(l.date) + " · " + esc(l.text) + "</p>").join("")}</div>` : ""}`);
  const form = $("form");
  const sync = () => {
    form.elements.due.disabled = Number(form.elements.stage.value) >= 3;
  };
  form.elements.stage.onchange = sync;
  sync();
  if (d)
    $("#delete").onclick = () => {
      if (confirm("Delete this demo deal?")) {
        data = data.filter((x) => x !== d);
        save("Deal removed");
      }
    };
  form.onsubmit = (e) => {
    e.preventDefault();
    const fields = Object.fromEntries(
      [...new FormData(form)].map(([k, v]) => [k, v.trim()]),
    );
    try {
      const record = update(d, {
        ...fields,
        id: d?.id ?? crypto.randomUUID(),
        value: Number(fields.value),
        stage: Number(fields.stage),
      });
      data = d ? data.map((x) => (x === d ? record : x)) : [record, ...data];
      if (!d) {
        page = record.stage === 4 ? 3 : 0;
        q = "";
        $("input[type=search]").value = "";
        sort = "default";
      }
      save(
        !d
          ? "Deal created"
          : current !== record.stage
            ? "Moved to " + stages[record.stage]
            : "Changes saved",
      );
    } catch (e) {
      $("#err").textContent = e.message;
    }
  };
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const { page: n, view, id, add } = b.dataset;
  if (n !== undefined) navigate(+n);
  else if (view) {
    list = view === "list";
    render();
  } else if (id) edit(data.find((d) => d.id === id));
  else if (add !== undefined) edit(null, +add);
});
let dragged;
const results = $("#results");
results.ondragstart = (e) => {
  dragged = e.target.closest("[data-id]")?.dataset.id;
  if (dragged) e.dataTransfer.setData("text/plain", dragged);
};
results.ondragover = (e) => {
  const col = e.target.closest(".column");
  if (dragged && col) {
    e.preventDefault();
    col.classList.add("over");
  }
};
results.ondragleave = (e) =>
  e.target.closest(".column")?.classList.remove("over");
results.ondragend = () => {
  dragged = null;
  document.querySelectorAll(".over").forEach((c) => c.classList.remove("over"));
};
results.ondrop = (e) => {
  e.preventDefault();
  const col = e.target.closest(".column"),
    d = data.find((x) => x.id === dragged);
  if (!col || !d) return;
  const stage = +col.dataset.stage;
  results.ondragend();
  if (d.stage === stage) return;
  data = data.map((x) => (x === d ? update(d, { stage }) : x));
  save("Moved to " + stages[stage]);
};
$("#new").insertAdjacentHTML("afterbegin", I.Plus);
$("#new").onclick = () => edit();
$("#search").insertAdjacentHTML("afterbegin", I.Search);
$("input[type=search]").oninput = (e) => {
  q = e.target.value;
  display();
};
$("#mobileReset").onclick = $("#reset").onclick = () => {
  if (confirm("Replace all local edits with the original sample deals?")) {
    data = seed();
    list = false;
    navigate(0);
    save("Demo restored");
  }
};
render();

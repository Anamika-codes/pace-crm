export const stages = ["New lead", "Qualified", "Proposal", "Won", "Lost"];
export const day = (offset = 0, now = new Date()) =>
  new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + offset))
    .toISOString()
    .slice(0, 10);
export function seed() {
  return [
    [
      "Northstar",
      "Website redesign",
      "Riya Sen",
      48000,
      0,
      0,
      "Send a portfolio link and book a discovery call.",
    ],
    [
      "Ember Labs",
      "Product landing page",
      "Kabir Patel",
      32000,
      0,
      2,
      "Confirm launch date.",
    ],
    [
      "Studio Bloom",
      "Booking portal",
      "Nina Das",
      65000,
      0,
      4,
      "Check which services need deposits.",
    ],
    [
      "Orbit Health",
      "Clinic dashboard",
      "Arjun Rao",
      85000,
      1,
      -2,
      "Confirm reporting requirements.",
    ],
    [
      "Forma",
      "Brand website",
      "Meera Shah",
      42000,
      1,
      1,
      "Ask for brand guidelines.",
    ],
    [
      "Bluebird",
      "Store migration",
      "Tanvi Jain",
      70000,
      1,
      5,
      "Review the existing catalogue.",
    ],
    [
      "Layer Studio",
      "Client portal",
      "Maya Shah",
      75000,
      2,
      0,
      "Follow up on the proposal and agree on a start date.",
    ],
    [
      "Wildfern",
      "Online store",
      "Dev Joshi",
      95000,
      2,
      3,
      "Confirm catalogue size.",
    ],
    [
      "Atlas Works",
      "Marketing website",
      "Aarav Roy",
      54000,
      3,
      null,
      "Kickoff booked.",
    ],
    [
      "Sol Coffee",
      "Subscription store",
      "Sara Khan",
      68000,
      3,
      null,
      "Contract signed.",
    ],
    ["Cove", "Mobile app", "Ali Das", 55000, 4, null, "Project postponed."],
  ].map(([company, title, name, value, stage, offset, note], i) => ({
    id: "sample" + i,
    company,
    title,
    name,
    value,
    stage,
    due: offset === null ? "" : day(offset),
    note,
    email: name.split(" ")[0].toLowerCase() + "@example.com",
    log: [{ date: day(-8), text: "Sample deal · " + stages[stage] }],
  }));
}
export const active = (d) => d.stage < 3;
export const sum = (ds) => ds.reduce((n, d) => n + d.value, 0);
export const followups = (ds) =>
  ds
    .filter((d) => active(d) && d.due)
    .sort((a, b) => a.due.localeCompare(b.due));
export function stats(ds, today = day()) {
  const open = ds.filter(active),
    won = ds.filter((d) => d.stage === 3),
    closed = ds.length - open.length;
  return {
    open: sum(open),
    count: open.length,
    won: sum(won),
    wins: won.length,
    rate: closed ? Math.round((won.length / closed) * 100) : null,
    due: followups(ds).filter((d) => d.due <= today).length,
  };
}
export function update(previous, fields, action) {
  const deal = { ...previous, ...fields };
  if (!active(deal)) deal.due = "";
  if (
    !stages[deal.stage] ||
    !Number.isSafeInteger(deal.value) ||
    deal.value < 0 ||
    deal.value > 999999999 ||
    ![deal.name, deal.company, deal.title].every((s) => s?.trim())
  )
    throw Error("Enter a contact, company, project and valid deal value.");
  const text =
    action ||
    (!previous
      ? "Created · " + stages[deal.stage]
      : previous.stage !== deal.stage
        ? stages[previous.stage] + " → " + stages[deal.stage]
        : "Updated details");
  return { ...deal, log: [{ date: day(), text }, ...(previous?.log || [])] };
}
export const find = (ds, q) =>
  ds.filter((d) =>
    [d.company, d.name, d.title, d.email]
      .join(" ")
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );

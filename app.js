const main = document.querySelector("main");
const reviewPage = main.dataset.view === "review";
const euro = new Intl.NumberFormat("en-IE", {
  style: "currency", currency: "EUR", maximumFractionDigits: 0
});
const money = amount => amount === null ? "Unquantified" : euro.format(amount);
const escape = value => String(value).replace(/[&<>"']/g, char => (
  {"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[char]
));
const refs = evidence => evidence.map(ref => {
  const [id] = ref.split(":");
  return `<a href="${reviewPage ? "/" : ""}#${escape(id)}">${escape(ref)}</a>`;
}).join(" ");
const section = (id, title, contents) => `<section id="${id}">
  <h2>${escape(title)}</h2>${contents}</section>`;
const collapsible = (title, body, open = false, id = "") => `<details${open ? " open" : ""}${id ? ` id="${escape(id)}"` : ""}>
  <summary>${title}</summary><div class="detail">${body}</div></details>`;
const badge = (text, warn = false) => `<span class="badge${warn ? " warn" : ""}">${escape(text)}</span>`;

function table(caption, headings, rows) {
  return `<div class="table-wrap"><table aria-label="${escape(caption)}"><thead><tr>${headings.map(([label, numeric]) =>
    `<th scope="col"${numeric ? ' class="amount"' : ""}>${escape(label)}</th>`).join("")}</tr></thead>
    <tbody>${rows.join("")}</tbody></table></div>`;
}

function ledger(statement) {
  const rows = statement.rows.map(row => `<tr${row.total ? ' class="total"' : ""}>
    <th scope="row">${escape(row.label)}</th><td class="amount">${money(row.amount)}</td>
    <td class="basis">${escape(row.basis)} <span class="sources">${refs(row.evidence)}</span></td></tr>`);
  const note = statement.note ? `<p class="muted">${escape(statement.note)}</p>` : "";
  return note + table(statement.title, [["Line"], ["EUR", true], ["Basis and evidence"]], rows);
}

const detailFields = {
  revenueAndReceivables: [["customer", "Customer"], ["invoice", "Invoice"], ["cutoff", "Performance"],
    ["revenue","Revenue",true], ["collections","Cash",true], ["grossAR","Gross AR",true],
    ["impairment","Loss",true], ["netAR","Net AR",true]],
  inventoryAndCOGS: [["supplier","Supplier"], ["openingPayable","Inferred opening AP",true],
    ["purchases","Purchases",true], ["cashPaid","Cash paid",true], ["closingPayable","Closing AP",true]],
  payroll: [["department","Department"], ["classification","Treatment"], ["expense","Expense",true],
    ["cashPaid","Cash paid",true], ["accrualMovement","Net movement",true]],
};

function schedule(key, value) {
  const summary = ledger(value);
  if (!value.detail) return summary;
  const fields = detailFields[key];
  const rows = value.detail.map(item => `<tr>${fields.map(([name, , numeric], index) => {
    if (index === 0) return `<th scope="row">${escape(item[name])}</th>`;
    return numeric ? `<td class="amount">${money(item[name])}</td>` : `<td>${escape(item[name])}</td>`;
  }).join("")}<td class="sources">${refs(item.evidence)}</td></tr>`);
  return summary + "<h3>Source detail</h3>" + table(value.title + " detail",
    [...fields.map(([,label,numeric]) => [label,numeric]), ["Evidence"]], rows);
}

function uncertainty(items) {
  return `<div class="stack">${items.map(item => `<article class="surface">
    <h3>${escape(item.title)}</h3><p>${escape(item.description)}</p>
    <div class="sources">${refs(item.evidence)}</div></article>`).join("")}</div>`;
}

function boardRecommendation(board) {
  return `<article class="surface"><h3>${escape(board.headline)}</h3>
    <p>${escape(board.rationale)}</p><p>${escape(board.liquidity)}</p>
    <h3>Immediate control actions</h3><ol>${board.actions.map(action => `<li>${escape(action)}</li>`).join("")}</ol>
    <p><strong>Continuation.</strong> ${escape(board.continuation)}</p>
    <p><strong>Valuation and earn-out.</strong> ${escape(board.valuation)}</p>
    <div class="sources">${refs(board.evidence)}</div></article>`;
}

function header(data, metrics) {
  return `<div class="hero"><p class="eyebrow">${escape(data.caseId)} · 31 August 2026</p>
    <h1>${reviewPage ? "Assessor review" : "Divorce Party International"}</h1>
    <p class="meta">${escape(data.student.name)} · ${reviewPage ? "Divorce Party International Ltd." : "Financial reconstruction"}</p></div>
    <div class="metrics" aria-label="Key figures">${metrics.map(([value, name]) =>
    `<div class="metric"><strong>${value}</strong><span>${escape(name)}</span></div>`).join("")}</div>`;
}

function links(items) {
  return `<nav class="jump" aria-label="On this page">${items.map(([id,label]) => `<a href="#${id}">${escape(label)}</a>`).join("")}</nav>`;
}

function decision(item, expanded = false) {
  const flags = [
    badge(item.confidence + " confidence", item.confidence === "low"),
    item.agentDisagreement ? badge("Agent disagreement", true) : "",
    item.changedFromAI ? badge("Student override", true) : "",
  ].join("");
  const final = `<p class="certification"><strong>Final decision.</strong> ${escape(item.answer)}</p>
    <div class="sources">${refs(item.evidence)}</div>`;
  const detail = item.reviewTier === "material_judgment" ? `
    <div class="columns"><div class="position"><h3>Agent 1 proposal</h3><p>${escape(item.aiProposal)}</p></div>
    <div class="position"><h3>Agent 2 independent position</h3><p>${escape(item.independentChallenge)}</p></div></div>
    ${final}<p><strong>My reasoning.</strong> ${escape(item.studentReasoning)}</p>
    <dl class="effects">${Object.entries(item.statementEffect).map(([label, value]) =>
      `<div><dt>${escape(label)}</dt><dd>${money(value)}</dd></div>`).join("")}</dl>` : final;
  return collapsible(`<span>${escape(item.id)} · ${escape(item.question)}</span>`, flags + detail, expanded, item.id);
}

function filters(review) {
  const options = [["all","All decisions"], ["material","Material judgments"], ["operational","Operational decisions"],
    ["disagreement","Agent disagreements"], ["override","Student overrides"], ["low","Low confidence"]];
  return `<div class="filters"><label>Search decisions<input id="decision-search" type="search" placeholder="Decision ID, customer or treatment"></label>
    <label>Show<select id="decision-filter">${options.map(([value,label]) =>
      `<option value="${value}"${review && value === "material" ? " selected" : ""}>${label}</option>`).join("")}</select></label></div>
    <p id="decision-count" class="muted" role="status"></p><div class="stack" id="decision-list"></div>`;
}

function checks(items) {
  return `<div class="stack">${items.map(item => collapsible(
    badge(item.status === "pass" ? "Agrees" : "Open", item.status !== "pass") + escape(item.label),
    `<p>${escape(item.formula)}</p><p>Calculated <strong>${money(item.actual)}</strong> · Comparison <strong>${money(item.expected)}</strong> · Difference <strong>${money(item.difference)}</strong></p>
    <div class="sources">${refs(item.evidence)}</div>`, item.status !== "pass")).join("")}</div>`;
}

function sources(items) {
  return `<div class="stack">${items.map(source => `<article class="surface source-target" id="${escape(source.id)}">
    <h3>${escape(source.id)} · ${escape(source.file)}</h3>
    <p class="sources">${escape(source.location)}</p><p>${escape(source.takeaway)}</p></article>`).join("")}</div>`;
}

function render(data) {
  const material = data.decisions.filter(item => item.reviewTier === "material_judgment");
  const disagreements = material.filter(item => item.agentDisagreement).length;
  const overrides = material.filter(item => item.changedFromAI).length;
  const low = data.decisions.filter(item => item.confidence === "low").length;
  const profitRows = data.statements.profitAndLoss.rows;
  const cashRows = data.statements.cashFlow.rows;
  const balanceRows = data.statements.balanceSheet.rows;
  if (reviewPage) {
    main.innerHTML = header(data, [[material.length,"Material judgments"], [disagreements,"Agent disagreements"],
      [overrides,"Student overrides"], [low,"Low-confidence decisions"]]) +
      links([["exceptions","Open issues"], ["trail","AI review trail"], ["reconciliations","Reconciliations"]]) +
      section("exceptions", "Open issues", uncertainty(data.uncertainties)) +
      section("trail", "AI review trail", `<p class="muted">${escape(data.effectConvention)}</p>` + filters(true)) +
      section("reconciliations", "Reconciliations", checks(data.reconciliations));
  } else {
    main.innerHTML = header(data, [[money(profitRows[0].amount),"Delivered revenue"], [money(profitRows.at(-1).amount),"Provisional net profit"],
      [money(cashRows.at(-1).amount),"Closing bank cash"], [money(balanceRows.at(-2).amount),"Closing equity"]]) +
      '<p class="alert">August close remains provisional. <a href="#uncertainty">Review the inventory difference and missing evidence.</a></p>' +
      links([["statements","Statements"],["schedules","Schedules"],["decisions","Decisions"],["reconciliations","Reconciliations"],
        ["uncertainty","Uncertainty"],["board","Board recommendation"],["evidence","Evidence"]]) +
      section("statements","Financial statements",'<div class="stack">' + Object.values(data.statements).map((value,index) =>
        collapsible(escape(value.title),ledger(value),index === 0)).join("") + "</div>") +
      section("schedules","Supporting schedules",'<div class="stack">' + Object.entries(data.schedules).map(([key,value]) =>
        collapsible(escape(value.title),schedule(key,value))).join("") + "</div>") +
      section("decisions","Decision register",filters(false)) +
      section("reconciliations","Reconciliations",checks(data.reconciliations)) +
      section("uncertainty","Uncertainty",uncertainty(data.uncertainties)) +
      section("board","Board recommendation",boardRecommendation(data.boardRecommendation)) +
      section("evidence","Evidence index",sources(data.evidence));
  }
  const search = document.querySelector("#decision-search");
  const filter = document.querySelector("#decision-filter");
  const count = document.querySelector("#decision-count");
  const list = document.querySelector("#decision-list");
  const matchers = {
    all: () => true,
    material: item => item.reviewTier === "material_judgment",
    operational: item => item.reviewTier === "operational",
    disagreement: item => item.agentDisagreement,
    override: item => item.changedFromAI,
    low: item => item.confidence === "low",
  };
  function show() {
    const query = search.value.toLowerCase().trim();
    const filtered = data.decisions.filter(item => matchers[filter.value](item) &&
      [item.id, item.question, item.answer, ...item.evidence].some(field => field.toLowerCase().includes(query)));
    count.textContent = `${filtered.length} of ${data.decisions.length} decisions`;
    list.innerHTML = filtered.length ? filtered.map(item => decision(item, location.hash === "#" + item.id)).join("") : "<p>No decisions match.</p>";
  }
  search.addEventListener("input",show);
  filter.addEventListener("change",show);
  if (/^#D\d{3}$/.test(location.hash)) filter.value = "all";
  show();
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

try {
  const response = await fetch("/submission.json");
  if (!response.ok) throw new Error("Submission unavailable");
  render(await response.json());
} catch (error) {
  main.innerHTML = '<p class="alert" role="alert">The case could not load. <a href="/submission.json">Open the submission data.</a></p>';
  console.error(error);
}

export const pricingToggleHtml = "<!-- Billing Toggle Pill -->\n          <div class=\"mt-6 inline-flex items-center p-1 rounded-2xl bg-white border-2 border-stone-900 shadow-[3px_3px_0px_#1c1917]\">\n            <button id=\"billingYearlyBtn\" type=\"button\" class=\"px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-stone-900 text-white transition-colors flex items-center gap-1.5\">\n              <span>yearly</span>\n              <span class=\"px-1.5 py-0.5 rounded bg-emerald-400 text-stone-900 text-[10px] font-mono-retro font-bold\">-20%</span>\n            </button>\n            <button id=\"billingMonthlyBtn\" type=\"button\" class=\"px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-stone-600 hover:text-stone-900 transition-colors\">\n              monthly\n            </button>\n          </div>";

export const pricingCardsHtml = "<!-- 3 Pricing Cards -->\n        <div class=\"mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch\">\n          <!-- FREE -->\n          <div class=\"reveal-item os-window p-6 flex flex-col justify-between bg-white hover:-translate-y-1.5\" style=\"--stagger:0ms;\">\n            <div>\n              <div class=\"text-xl font-extrabold text-stone-900\">free</div>\n              <p class=\"text-sm text-stone-600 mt-1\">see what the fuss is about.</p>\n              <p class=\"text-xs font-mono-retro text-stone-400 mt-0.5\">best for trying it out</p>\n\n              <div class=\"mt-6 flex items-baseline gap-1.5\">\n                <span class=\"text-4xl font-extrabold text-stone-900\">$0</span>\n              </div>\n              <p class=\"text-xs font-mono-retro text-stone-500 mt-1\">free forever, no card needed</p>\n\n              <a href=\"/register\" data-plan=\"free\" class=\"btn-retro block text-center w-full mt-5 bg-white hover:bg-stone-100 text-stone-900 font-semibold text-sm py-2.5 rounded-xl\">\n                start free\n              </a>\n\n              <div class=\"mt-6 pt-5 border-t border-dashed border-stone-300\">\n                <div class=\"text-xs font-mono-retro text-stone-400 mb-3\">includes</div>\n                <ul class=\"space-y-2.5 text-sm text-stone-700\">\n                  <li class=\"flex items-start gap-2\"><span class=\"text-emerald-600 font-bold\">✓</span><span>up to 5 active daily habits</span></li>\n                  <li class=\"flex items-start gap-2\"><span class=\"text-emerald-600 font-bold\">✓</span><span>menu bar + mobile widget</span></li>\n                  <li class=\"flex items-start gap-2\"><span class=\"text-emerald-600 font-bold\">✓</span><span>30-day pixel heatmap</span></li>\n                  <li class=\"flex items-start gap-2\"><span class=\"text-emerald-600 font-bold\">✓</span><span>1 streak freeze shield / month</span></li>\n                  <li class=\"flex items-start gap-2\"><span class=\"text-emerald-600 font-bold\">✓</span><span>mac, windows, ios &amp; web</span></li>\n                </ul>\n              </div>\n            </div>\n          </div>\n\n          <!-- PRO (Popular) -->\n          <div class=\"reveal-item os-window p-6 flex flex-col justify-between bg-[#fffdf2] relative ring-4 ring-yellow-300 shadow-[6px_6px_0px_#1c1917] md:-translate-y-2 hover:-translate-y-3 transition-transform\" style=\"--stagger:90ms;\">\n            <span class=\"sticker absolute -top-3.5 right-5 bg-stone-900 text-yellow-300 text-xs font-mono-retro font-bold px-3.5 py-1 rounded-full rotate-2 border-2 border-stone-900 shadow-[2px_2px_0px_#fde047]\">\n              ★ most popular\n            </span>\n            <div>\n              <div class=\"-mx-6 -mt-6 px-6 pt-6 pb-5 bg-yellow-300 border-b-2 border-stone-900 rounded-t-[14px]\">\n                <div class=\"flex items-center justify-between gap-2\">\n                  <div class=\"text-xl font-extrabold text-stone-900\">pro</div>\n                  <span class=\"text-[10px] font-mono-retro font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/90 text-stone-900 border border-stone-900\">recommended</span>\n                </div>\n                <p class=\"text-sm font-medium text-stone-800 mt-1\">build streaks that stick, all year.</p>\n                <p class=\"text-xs font-mono-retro text-stone-700 mt-0.5\">best for everyday use</p>\n\n                <div class=\"mt-5 flex items-baseline gap-2\">\n                  <span id=\"proPrice\" class=\"text-5xl font-extrabold text-stone-900 leading-none\">$4</span>\n                  <span id=\"proSavings\" class=\"text-xs font-mono-retro font-bold px-2.5 py-0.5 rounded-full bg-emerald-300 text-stone-900 border-2 border-stone-900 shadow-[2px_2px_0px_#1c1917]\">save $1/mo</span>\n                </div>\n                <p id=\"proBillingNote\" class=\"text-xs font-mono-retro font-semibold text-stone-800 mt-1.5\">per month, billed yearly</p>\n\n                <a href=\"/register\" data-plan=\"pro\" class=\"btn-retro block text-center w-full mt-5 bg-stone-900 hover:bg-stone-800 text-yellow-300 font-bold text-sm py-3 rounded-xl shadow-[3px_3px_0px_#ffffff]\">\n                  get pro →\n                </a>\n              </div>\n\n              <div class=\"mt-5\">\n                <div class=\"text-xs font-mono-retro font-bold text-stone-500 mb-3\">everything in free, plus</div>\n                <ul class=\"space-y-2.5 text-sm font-medium text-stone-800\">\n                  <li class=\"flex items-start gap-2.5\"><span class=\"inline-grid place-items-center w-5 h-5 shrink-0 rounded bg-yellow-300 border border-stone-900 text-stone-900 text-xs font-bold\">✓</span><span>unlimited habits &amp; routines</span></li>\n                  <li class=\"flex items-start gap-2.5\"><span class=\"inline-grid place-items-center w-5 h-5 shrink-0 rounded bg-yellow-300 border border-stone-900 text-stone-900 text-xs font-bold\">✓</span><span>full multi-year pixel archive</span></li>\n                  <li class=\"flex items-start gap-2.5\"><span class=\"inline-grid place-items-center w-5 h-5 shrink-0 rounded bg-yellow-300 border border-stone-900 text-stone-900 text-xs font-bold\">✓</span><span>unlimited streak freeze shields</span></li>\n                  <li class=\"flex items-start gap-2.5\"><span class=\"inline-grid place-items-center w-5 h-5 shrink-0 rounded bg-yellow-300 border border-stone-900 text-stone-900 text-xs font-bold\">✓</span><span>custom kaomoji buddy themes</span></li>\n                  <li class=\"flex items-start gap-2.5\"><span class=\"inline-grid place-items-center w-5 h-5 shrink-0 rounded bg-yellow-300 border border-stone-900 text-stone-900 text-xs font-bold\">✓</span><span>apple health, notion &amp; calendar sync</span></li>\n                </ul>\n              </div>\n            </div>\n          </div>\n\n          <!-- SQUAD / MAX -->\n          <div class=\"reveal-item os-window p-6 flex flex-col justify-between bg-white hover:-translate-y-1.5\" style=\"--stagger:180ms;\">\n            <div>\n              <div class=\"text-xl font-extrabold text-stone-900\">squad</div>\n              <p class=\"text-sm text-stone-600 mt-1\">all the accountability you need.</p>\n              <p class=\"text-xs font-mono-retro text-stone-400 mt-0.5\">best for friends &amp; teams</p>\n\n              <div class=\"mt-6 flex items-baseline gap-2\">\n                <span id=\"squadPrice\" class=\"text-4xl font-extrabold text-stone-900\">$12</span>\n                <span id=\"squadSavings\" class=\"text-xs font-mono-retro font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300\">save $3/mo</span>\n              </div>\n              <p id=\"squadBillingNote\" class=\"text-xs font-mono-retro text-stone-500 mt-1\">per month, billed yearly</p>\n\n              <a href=\"/register\" data-plan=\"squad\" class=\"btn-retro block text-center w-full mt-5 bg-white hover:bg-yellow-200 text-stone-900 font-semibold text-sm py-2.5 rounded-xl\">\n                get squad\n              </a>\n\n              <div class=\"mt-6 pt-5 border-t border-dashed border-stone-300\">\n                <div class=\"text-xs font-mono-retro text-stone-400 mb-3\">everything in pro, plus</div>\n                <ul class=\"space-y-2.5 text-sm text-stone-700\">\n                  <li class=\"flex items-start gap-2\"><span class=\"text-emerald-600 font-bold\">✓</span><span>up to 6 seats for friends or family</span></li>\n                  <li class=\"flex items-start gap-2\"><span class=\"text-emerald-600 font-bold\">✓</span><span>shared group streak boards</span></li>\n                  <li class=\"flex items-start gap-2\"><span class=\"text-emerald-600 font-bold\">✓</span><span>send high-five nudges to friends</span></li>\n                  <li class=\"flex items-start gap-2\"><span class=\"text-emerald-600 font-bold\">✓</span><span>csv &amp; json data export anytime</span></li>\n                  <li class=\"flex items-start gap-2\"><span class=\"text-emerald-600 font-bold\">✓</span><span>priority founder support</span></li>\n                </ul>\n              </div>\n            </div>\n          </div>\n        </div>\n\n        ";

let yearly = true;

export function pricingIsYearly() {
  return yearly;
}

export function bindPricingToggle(root: ParentNode) {
  const yearlyBtn = root.querySelector<HTMLElement>("#billingYearlyBtn");
  const monthlyBtn = root.querySelector<HTMLElement>("#billingMonthlyBtn");
  if (!yearlyBtn || !monthlyBtn) return () => {};
  const yearButton = yearlyBtn;
  const monthButton = monthlyBtn;

  function paint() {
    yearButton.className = yearly
      ? "px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-stone-900 text-white transition-colors flex items-center gap-1.5"
      : "px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-stone-600 hover:text-stone-900 transition-colors flex items-center gap-1.5";
    monthButton.className = yearly
      ? "px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-stone-600 hover:text-stone-900 transition-colors"
      : "px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-stone-900 text-white transition-colors";
    const proPrice = root.querySelector<HTMLElement>("#proPrice");
    const proSavings = root.querySelector<HTMLElement>("#proSavings");
    const proNote = root.querySelector<HTMLElement>("#proBillingNote");
    const squadPrice = root.querySelector<HTMLElement>("#squadPrice");
    const squadSavings = root.querySelector<HTMLElement>("#squadSavings");
    const squadNote = root.querySelector<HTMLElement>("#squadBillingNote");
    if (!proPrice || !proSavings || !proNote || !squadPrice || !squadSavings || !squadNote) return;
    proPrice.textContent = yearly ? "$4" : "$5";
    squadPrice.textContent = yearly ? "$12" : "$15";
    proNote.textContent = yearly ? "per month, billed yearly" : "per month, billed monthly";
    squadNote.textContent = yearly ? "per month, billed yearly" : "per month, billed monthly";
    proSavings.classList.toggle("hidden", !yearly);
    squadSavings.classList.toggle("hidden", !yearly);
    [proPrice, squadPrice].forEach((el) => {
      el.classList.remove("price-flip");
      void el.offsetWidth;
      el.classList.add("price-flip");
    });
  }

  const onYear = () => {
    yearly = true;
    paint();
  };
  const onMonth = () => {
    yearly = false;
    paint();
  };
  yearButton.addEventListener("click", onYear);
  monthButton.addEventListener("click", onMonth);
  return () => {
    yearButton.removeEventListener("click", onYear);
    monthButton.removeEventListener("click", onMonth);
  };
}

const check = '<span class="text-emerald-600 font-bold">✓</span>';
function item(mark: string, text: string, strong = false) {
  const row = strong ? "flex items-start gap-2.5" : "flex items-start gap-2";
  const copy = strong ? "font-medium text-stone-800" : "text-stone-700";
  return `<li class="${row} text-sm ${copy}">${mark}<span>${text}</span></li>`;
}

export const pricingToggleHtml = `<!-- Billing Toggle Pill -->
          <div class="mt-6 inline-flex items-center p-1 rounded-2xl bg-white border-2 border-stone-900 shadow-[3px_3px_0px_#1c1917]">
            <button id="billingYearlyBtn" type="button" class="px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-stone-900 text-white transition-colors flex items-center gap-1.5">
              <span>yearly</span>
              <span class="px-1.5 py-0.5 rounded bg-emerald-400 text-stone-900 text-[10px] font-mono-retro font-bold">-20%</span>
            </button>
            <button id="billingMonthlyBtn" type="button" class="px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-stone-600 hover:text-stone-900 transition-colors">
              monthly
            </button>
          </div>`;

export const pricingCardsHtml = `<!-- 3 Pricing Cards -->
        <div class="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          <!-- FREE -->
          <div class="reveal-item os-window p-6 flex flex-col justify-between bg-white hover:-translate-y-1.5" style="--stagger:0ms;">
            <div>
              <div class="flex items-center justify-between gap-2">
                <div class="text-xl font-extrabold text-stone-900">free</div>
                <span class="starter-plan rounded-full border border-stone-300 bg-stone-100 px-2.5 py-0.5 font-mono-retro text-[10px] font-bold uppercase text-stone-700">starter</span>
                <span class="current-plan hidden rounded-full border-2 border-stone-900 bg-white px-2.5 py-0.5 font-mono-retro text-[10px] font-bold uppercase text-stone-900">current plan</span>
              </div>
              <p class="text-sm text-stone-600 mt-1">see what the fuss is about.</p>
              <p class="text-xs font-mono-retro text-stone-400 mt-0.5">best for trying it out</p>

              <div class="mt-6 flex items-baseline gap-1.5">
                <span class="text-4xl font-extrabold text-stone-900">$0</span>
              </div>
              <p class="min-h-[2.25rem] text-xs font-mono-retro text-stone-500 mt-1">free forever, no card needed · ready right now.</p>

              <a href="/register?plan=free" data-plan="free" class="btn-retro block text-center w-full mt-5 bg-white hover:bg-stone-100 text-stone-900 font-semibold text-sm py-2.5 rounded-xl">
                start free
              </a>
              <p class="mt-2 min-h-[2.25rem] text-xs font-medium leading-snug text-stone-500"></p>

              <div class="mt-4 pt-5 border-t border-dashed border-stone-300">
                <div class="text-xs font-mono-retro text-stone-400 mb-3">includes</div>
                <ul class="space-y-2.5">
                  ${item(check, "up to 5 active daily habits")}
                  ${item(check, "full tasks, focus timer &amp; calendar")}
                  ${item(check, "7 &amp; 30-day progress + 30-day heatmap")}
                  ${item(check, "1 streak freeze shield / month")}
                  ${item(check, "csv export anytime")}
                </ul>
              </div>
            </div>
          </div>

          <!-- PRO (Popular) -->
          <div class="reveal-item os-window p-6 flex flex-col justify-between bg-[#fffef5] relative ring-2 ring-yellow-300 hover:-translate-y-1.5" style="--stagger:90ms;">
            <span class="sticker absolute -top-3.5 right-5 bg-yellow-300 text-stone-900 text-xs font-mono-retro font-bold px-3 py-0.5 rounded-full rotate-2">
              popular
            </span>
            <div>
              <div class="flex items-center justify-between gap-2">
                <div class="text-xl font-extrabold text-stone-900">pro</div>
                <span class="rounded-full border-2 border-stone-900 bg-emerald-200 px-2.5 py-0.5 font-mono-retro text-[10px] font-bold uppercase text-stone-900">recommended</span>
              </div>
              <p class="text-sm text-stone-600 mt-1">build streaks that stick, all year.</p>
              <p class="text-xs font-mono-retro text-stone-400 mt-0.5">best for everyday use</p>

              <div class="mt-6 flex items-baseline gap-2">
                <span id="proPrice" class="text-4xl font-extrabold text-stone-900">$4</span>
                <span id="proSavings" class="text-xs font-mono-retro font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300">save $1/mo</span>
              </div>
              <p id="proBillingCaption" class="min-h-[2.25rem] text-xs font-mono-retro text-stone-500 mt-1">per month, billed yearly</p>

              <a href="/register?plan=pro" data-plan="pro" class="btn-retro block text-center w-full mt-5 bg-stone-900 hover:bg-blue-600 text-white font-semibold text-sm py-2.5 rounded-xl">
                get pro
              </a>
              <p class="mt-2 min-h-[2.25rem] text-xs font-medium leading-snug text-stone-600"></p>

              <div class="mt-4 pt-5 border-t border-dashed border-stone-300">
                <div class="text-xs font-mono-retro text-stone-400 mb-3">everything in free, plus</div>
                <ul class="space-y-2.5">
                  ${item(check, "unlimited habits &amp; routines")}
                  ${item(check, "12-week &amp; 1-year progress + full heatmap")}
                  ${item(check, "unlimited streak freeze shields")}
                  ${item(check, "private &amp; public challenges with invites")}
                  ${item(check, "all accent colors, themes &amp; csv/json import")}
                  ${item(check, "past weekly reviews &amp; the reflection archive")}
                  ${item(check, "journal search &amp; on this day")}
                  ${item(check, "custom focus lengths &amp; focus history")}
                </ul>
              </div>
            </div>
          </div>

          <!-- SQUAD / MAX -->
          <div class="reveal-item os-window p-6 flex flex-col justify-between bg-white hover:-translate-y-1.5" style="--stagger:180ms;">
            <div>
              <div class="flex items-center justify-between gap-2">
                <div class="text-xl font-extrabold text-stone-900">squad</div>
                <span class="rounded-full border-2 border-stone-900 bg-sky-200 px-2.5 py-0.5 font-mono-retro text-[10px] font-bold uppercase text-stone-900">waitlist</span>
              </div>
              <p class="text-sm text-stone-600 mt-1">all the accountability you need.</p>
              <p class="text-xs font-mono-retro text-stone-400 mt-0.5">best for friends &amp; teams</p>

              <div class="mt-6 flex items-baseline gap-2">
                <span id="squadPrice" class="text-4xl font-extrabold text-stone-900">$12</span>
                <span id="squadSavings" class="text-xs font-mono-retro font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300">save $3/mo</span>
              </div>
              <p id="squadBillingNote" class="min-h-[2.25rem] text-xs font-mono-retro text-stone-500 mt-1">per month, billed yearly</p>

              <a href="/register?plan=squad" data-plan="squad" class="btn-retro block text-center w-full mt-5 bg-white hover:bg-yellow-200 text-stone-900 font-semibold text-sm py-2.5 rounded-xl">
                join waitlist
              </a>
              <p class="mt-2 min-h-[2.25rem] text-xs font-medium leading-snug text-stone-600"></p>

              <div class="mt-4 pt-5 border-t border-dashed border-stone-300">
                <div class="text-xs font-mono-retro text-stone-400 mb-3">everything in pro, plus</div>
                <ul class="space-y-2.5">
                  ${item(check, "up to 6 seats for friends or family")}
                  ${item(check, "shared group streak boards")}
                  ${item(check, "send high-five nudges to friends")}
                  ${item(check, "group challenges with live ranks")}
                  ${item(check, "priority founder support")}
                </ul>
              </div>
            </div>
          </div>
        </div>
        `;

let yearly = true;

export function pricingIsYearly() {
  return yearly;
}

export function paintPricing(root: ParentNode, isYearly: boolean) {
  yearly = isYearly;
  const proPrice = root.querySelector<HTMLElement>("#proPrice");
  const proBillingCaption = root.querySelector<HTMLElement>("#proBillingCaption");
  const proSavings = root.querySelector<HTMLElement>("#proSavings");
  const squadPrice = root.querySelector<HTMLElement>("#squadPrice");
  const squadSavings = root.querySelector<HTMLElement>("#squadSavings");
  const squadNote = root.querySelector<HTMLElement>("#squadBillingNote");
  if (!proPrice || !proBillingCaption || !proSavings || !squadPrice || !squadSavings || !squadNote) return;
  const nextPro = isYearly ? "$4" : "$5";
  const nextSquad = isYearly ? "$12" : "$15";
  const changed = proPrice.textContent !== nextPro || squadPrice.textContent !== nextSquad;
  proPrice.textContent = nextPro;
  squadPrice.textContent = nextSquad;
  proBillingCaption.textContent = isYearly ? "per month, billed yearly" : "per month, billed monthly";
  squadNote.textContent = isYearly ? "per month, billed yearly" : "per month, billed monthly";
  proSavings.classList.toggle("hidden", !isYearly);
  squadSavings.classList.toggle("hidden", !isYearly);
  proSavings.style.display = isYearly ? "" : "none";
  squadSavings.style.display = isYearly ? "" : "none";
  if (!changed) return;
  [proPrice, squadPrice].forEach((el) => {
    el.classList.remove("price-flip");
    void el.offsetWidth;
    el.classList.add("price-flip");
  });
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
    paintPricing(root, yearly);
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

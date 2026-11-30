// 1. Our rates, all measured against 1 USD (placeholder numbers)
const rates = { USD: 1, ZMW: 27, EUR: 0.92, GBP: 0.79, AUD: 1.52, ZAR: 18.2 };

// 2. Grab the elements from the page using their ids
const amountInput = document.getElementById("amount");
const resultInput = document.getElementById("result");
const rateInput = document.getElementById("rate");
const fromSelect = document.getElementById("from");
const toSelect = document.getElementById("to");
const swapButton = document.getElementById("swap");

// 3. Fill both dropdowns from the rates object
for (const code of Object.keys(rates)) {
  fromSelect.add(new Option(code, code));
  toSelect.add(new Option(code, code));
}

// 4. Choose the starting currencies
fromSelect.value = "USD";
toSelect.value = "ZMW";
// 5. The conversion
function convert() {
  const amount = parseFloat(amountInput.value);
  const rate = rates[toSelect.value] / rates[fromSelect.value];

  rateInput.value = `1.00 ${fromSelect.value} = ${rate.toFixed(2)} ${toSelect.value}`;

  if (isNaN(amount) || amount < 0) {
    resultInput.value = "";
    return;
  }

  resultInput.value = (amount * rate).toFixed(2);
}

// 6. Swap the two currencies
swapButton.addEventListener("click", () => {
  const temp = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = temp;
  convert();
});

// 7. Recalculate whenever something changes
amountInput.addEventListener("input", convert);
fromSelect.addEventListener("change", convert);
toSelect.addEventListener("change", convert);

// 8. Run once when the page loads
convert();
const statusText = document.getElementById("status");

async function loadRates() {
  try {
    const response = await fetch("https://open.er-api.com/v6/latest/USD");
    const data = await response.json();

    if (data.result !== "success") {
      throw new Error("API error");
    }

    // Overwrite our sample numbers with the live ones
    for (const code of Object.keys(rates)) {
      if (data.rates[code]) {
        rates[code] = data.rates[code];
      }
    }
    const updated = new Date(data.time_last_update_utc);
    const timeText = updated.toLocaleString("en-GB", {
  timeZone: "Africa/Lusaka",
  dateStyle: "medium",
  timeStyle: "short"
});
statusText.textContent = "Live rates. Updated " + timeText + " CAT";
  } catch (error) {
    statusText.textContent = "Offline: showing sample rates";
  }

  convert(); // recalculate with whichever rates we ended up with
}

loadRates();
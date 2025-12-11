const OdeModule = (function () {
    let chart = null;

    function createFunction2Var(expr) {
        try {
            return new Function("t", "y", "with (Math) { return " + expr + "; }");
        } catch (e) {
            throw new Error("La función f(t, y) no es válida.");
        }
    }

    function createFunction1Var(expr) {
        try {
            return new Function("t", "with (Math) { return " + expr + "; }");
        } catch (e) {
            throw new Error("La función y_exacta(t) no es válida.");
        }
    }

    function euler(f, t0, y0, h, N) {
        const data = [];
        let t = t0;
        let y = y0;
        data.push({ n: 0, t, y });

        for (let n = 1; n <= N; n++) {
            const k1 = f(t, y);
            y = y + h * k1;
            t = t0 + n * h;
            data.push({ n, t, y });
        }

        return data;
    }

    function heun(f, t0, y0, h, N) {
        const data = [];
        let t = t0;
        let y = y0;
        data.push({ n: 0, t, y });

        for (let n = 1; n <= N; n++) {
            const k1 = f(t, y);
            const yPred = y + h * k1;
            const tNext = t + h;
            const k2 = f(tNext, yPred);

            y = y + (h / 2) * (k1 + k2);
            t = tNext;

            data.push({ n, t, y });
        }

        return data;
    }

    function buildTable(results, yExactFn) {
        const thead = document.getElementById("ode-table-head");
        const tbody = document.getElementById("ode-table-body");

        thead.innerHTML = `
            <tr>
                <th>n</th>
                <th>tₙ</th>
                <th>yₙ (numérico)</th>
                <th>yₙ (exacto)</th>
                <th>Error abs.</th>
                <th>Error rel. (%)</th>
            </tr>
        `;
        tbody.innerHTML = "";

        results.forEach(row => {
            let yExact = null;
            let errAbs = null;
            let errRel = null;

            if (yExactFn) {
                yExact = yExactFn(row.t);
                errAbs = Math.abs(row.y - yExact);
                errRel = Math.abs(errAbs / (yExact === 0 ? 1 : yExact));
            }

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${row.n}</td>
                <td>${row.t.toFixed(4)}</td>
                <td>${row.y.toFixed(6)}</td>
                <td>${yExact !== null ? yExact.toFixed(6) : "-"}</td>
                <td>${errAbs !== null ? errAbs.toExponential(3) : "-"}</td>
                <td>${errRel !== null ? (errRel * 100).toExponential(3) : "-"}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    function drawChart(results, yExactFn) {
        const canvas = document.getElementById("ode-chart");
        if (!canvas) return;
        const ctx = canvas.getContext("2d");

        const labels = results.map(r => r.t);
        const yNum = results.map(r => r.y);
        const datasets = [
            {
                label: "Solución numérica",
                data: yNum
            }
        ];

        if (yExactFn) {
            const yExact = results.map(r => yExactFn(r.t));
            datasets.push({
                label: "Solución exacta",
                data: yExact
            });
        }

        if (chart) chart.destroy();

        chart = new Chart(ctx, {
            type: "line",
            data: {
                labels,
                datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: { display: true, text: "t (min)" }
                    },
                    y: {
                        title: { display: true, text: "Temperatura (°C)" }
                    }
                }
            }
        });
    }

    function run(config) {
        const output = document.getElementById("ode-output");
        output.classList.remove("text-danger");
        output.textContent = "";

        try {
            const { fExpr, yExactExpr, t0, y0, h, N, method } = config;

            if (!fExpr) {
                throw new Error("Debes definir f(t, y).");
            }
            if (isNaN(t0) || isNaN(y0) || isNaN(h) || isNaN(N)) {
                throw new Error("t₀, y₀, h y N deben ser valores válidos.");
            }
            if (N <= 0) {
                throw new Error("N debe ser mayor a 0.");
            }

            const f = createFunction2Var(fExpr);
            let yExactFn = null;
            if (yExactExpr) {
                yExactFn = createFunction1Var(yExactExpr);
            }

            let results;
            if (method === "euler") {
                results = euler(f, t0, y0, h, N);
            } else if (method === "heun") {
                results = heun(f, t0, y0, h, N);
            } else {
                throw new Error("Método no reconocido.");
            }

            buildTable(results, yExactFn);
            drawChart(results, yExactFn);

            const last = results[results.length - 1];
            let msg = `Último punto (t = ${last.t.toFixed(4)}): y ≈ ${last.y.toFixed(6)} (método ${method === "euler" ? "Euler" : "Heun"}).`;

            if (yExactFn) {
                const yEx = yExactFn(last.t);
                const errAbs = Math.abs(last.y - yEx);
                const errRel = Math.abs(errAbs / (yEx === 0 ? 1 : yEx));
                msg += ` Error absoluto ≈ ${errAbs.toExponential(3)}, error relativo ≈ ${(errRel * 100).toExponential(3)} %.`;
            }

            output.innerHTML = `<strong>${msg}</strong>`;
        } catch (err) {
            output.classList.add("text-danger");
            output.textContent = err.message;
            document.getElementById("ode-table-head").innerHTML = "";
            document.getElementById("ode-table-body").innerHTML = "";
            if (chart) {
                chart.destroy();
                chart = null;
            }
        }
    }

    return { run };
})();

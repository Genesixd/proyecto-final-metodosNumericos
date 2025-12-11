const RootsModule = (function () {
    let chart = null;

    function createFunction1Var(expr) {
        try {
            return new Function("x", "with (Math) { return " + expr + "; }");
        } catch (e) {
            throw new Error("La función f(x) no es válida.");
        }
    }

    function solveBisection(f, a, b, tol, maxIter) {
        const iterations = [];
        let fa = f(a);
        let fb = f(b);

        if (isNaN(fa) || isNaN(fb)) {
            throw new Error("No se pudo evaluar f(a) o f(b). Revisa la función y el intervalo.");
        }

        if (fa * fb > 0) {
            throw new Error("f(a) y f(b) tienen el mismo signo. Bisección requiere cambio de signo en [a, b].");
        }

        let c, fc, error;

        for (let n = 1; n <= maxIter; n++) {
            c = (a + b) / 2;
            fc = f(c);
            error = Math.abs(b - a) / 2;

            iterations.push({ n, a, b, c, fa, fb, fc, error });

            if (error < tol || fc === 0) break;

            if (fa * fc < 0) {
                b = c;
                fb = fc;
            } else {
                a = c;
                fa = fc;
            }
        }

        return iterations;
    }

    function solveNewton(f, x0, tol, maxIter) {
        const iterations = [];
        let x = x0;

        function derivative(x) {
            const h = 1e-6;
            return (f(x + h) - f(x - h)) / (2 * h);
        }

        for (let n = 1; n <= maxIter; n++) {
            const fx = f(x);
            const dfx = derivative(x);

            if (isNaN(fx) || isNaN(dfx)) {
                throw new Error("No se pudo evaluar f(x) o f'(x).");
            }

            if (Math.abs(dfx) < 1e-14) {
                throw new Error("Derivada casi cero. Método de Newton puede fallar.");
            }

            const xNext = x - fx / dfx;
            const error = Math.abs(xNext - x);

            iterations.push({ n, x, fx, dfx, xNext, error });

            x = xNext;
            if (error < tol) break;
        }

        return iterations;
    }

    function buildTableBisection(iterations) {
        const thead = document.getElementById("roots-table-head");
        const tbody = document.getElementById("roots-table-body");

        thead.innerHTML = `
            <tr>
                <th>n</th>
                <th>a</th>
                <th>b</th>
                <th>c</th>
                <th>f(a)</th>
                <th>f(b)</th>
                <th>f(c)</th>
                <th>Error</th>
            </tr>
        `;
        tbody.innerHTML = "";

        iterations.forEach(row => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${row.n}</td>
                <td>${row.a.toFixed(6)}</td>
                <td>${row.b.toFixed(6)}</td>
                <td>${row.c.toFixed(6)}</td>
                <td>${row.fa.toExponential(3)}</td>
                <td>${row.fb.toExponential(3)}</td>
                <td>${row.fc.toExponential(3)}</td>
                <td>${row.error.toExponential(3)}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    function buildTableNewton(iterations) {
        const thead = document.getElementById("roots-table-head");
        const tbody = document.getElementById("roots-table-body");

        thead.innerHTML = `
            <tr>
                <th>n</th>
                <th>xₙ</th>
                <th>f(xₙ)</th>
                <th>f'(xₙ) aprox.</th>
                <th>xₙ₊₁</th>
                <th>Error</th>
            </tr>
        `;
        tbody.innerHTML = "";

        iterations.forEach(row => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${row.n}</td>
                <td>${row.x.toFixed(6)}</td>
                <td>${row.fx.toExponential(3)}</td>
                <td>${row.dfx.toExponential(3)}</td>
                <td>${row.xNext.toFixed(6)}</td>
                <td>${row.error.toExponential(3)}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    function drawChart(f, a, b, rootApprox) {
        const canvas = document.getElementById("roots-chart");
        if (!canvas) return;
        const ctx = canvas.getContext("2d");

        // Rango de graficación
        let left = a;
        let right = b;

        if (!isFinite(left) || !isFinite(right)) {
            if (isFinite(rootApprox)) {
                left = rootApprox - 20;
                right = rootApprox + 20;
            } else {
                left = -10;
                right = 10;
            }
        }

        const N = 200;
        const points = [];
        const step = (right - left) / (N - 1);

        for (let i = 0; i < N; i++) {
            const x = left + i * step;
            let y = f(x);
            if (!isFinite(y)) y = NaN;
            points.push({ x, y });
        }

        const datasets = [
            {
                label: "f(x)",
                data: points,
                showLine: true,
                pointRadius: 0
            }
        ];

        if (isFinite(rootApprox)) {
            datasets.push({
                label: "Raíz aproximada",
                data: [{ x: rootApprox, y: 0 }],
                pointRadius: 5,
                pointHoverRadius: 7,
                showLine: false
            });
        }

        if (chart) chart.destroy();

        chart = new Chart(ctx, {
            type: "scatter",
            data: {
                datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                parsing: false,
                scales: {
                    x: {
                        type: "linear",
                        title: { display: true, text: "x" }
                    },
                    y: {
                        title: { display: true, text: "f(x)" }
                    }
                }
            }
        });
    }

    function run(config) {
        const output = document.getElementById("roots-output");
        output.classList.remove("text-danger");
        output.textContent = "";

        try {
            const { fxExpr, method, a, b, x0, tol, maxIter } = config;

            if (!fxExpr) {
                throw new Error("Debes definir f(x).");
            }
            if (isNaN(tol) || isNaN(maxIter)) {
                throw new Error("Tolerancia y máximo de iteraciones deben ser válidos.");
            }

            const f = createFunction1Var(fxExpr);
            let iterations = [];
            let rootApprox = null;
            let message = "";

            if (method === "bisection") {
                if (isNaN(a) || isNaN(b)) {
                    throw new Error("Debes ingresar a y b para el método de Bisección.");
                }
                iterations = solveBisection(f, a, b, tol, maxIter);
                const last = iterations[iterations.length - 1];
                rootApprox = last.c;
                message = `Raíz aproximada por Bisección: x ≈ ${rootApprox.toFixed(6)} (error ≈ ${last.error.toExponential(3)}).`;
                buildTableBisection(iterations);
                drawChart(f, a, b, rootApprox);
            } else if (method === "newton") {
                if (isNaN(x0)) {
                    throw new Error("Debes ingresar x₀ para el método de Newton-Raphson.");
                }
                iterations = solveNewton(f, x0, tol, maxIter);
                const last = iterations[iterations.length - 1];
                rootApprox = last.xNext;
                message = `Raíz aproximada por Newton-Raphson: x ≈ ${rootApprox.toFixed(6)} (error ≈ ${last.error.toExponential(3)}).`;
                buildTableNewton(iterations);
                drawChart(f, NaN, NaN, rootApprox);
            } else {
                throw new Error("Método no reconocido.");
            }

            output.innerHTML = `<strong>${message}</strong>`;
        } catch (err) {
            output.classList.add("text-danger");
            output.textContent = err.message;
            document.getElementById("roots-table-head").innerHTML = "";
            document.getElementById("roots-table-body").innerHTML = "";
            if (chart) {
                chart.destroy();
                chart = null;
            }
        }
    }

    return { run };
})();

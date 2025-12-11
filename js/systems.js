const SystemsModule = (function () {

    function gaussSeidel(A, b, x0, tol, maxIter) {
        const n = 3;
        const iterations = [];
        let xNew = x0.slice();

        for (let k = 1; k <= maxIter; k++) {
            let maxDiff = 0;

            for (let i = 0; i < n; i++) {
                let sum = 0;
                for (let j = 0; j < n; j++) {
                    if (j !== i) sum += A[i][j] * xNew[j];
                }
                if (Math.abs(A[i][i]) < 1e-14) {
                    throw new Error("Elemento diagonal cercano a cero. Gauss-Seidel puede fallar.");
                }
                const value = (b[i] - sum) / A[i][i];
                maxDiff = Math.max(maxDiff, Math.abs(value - xNew[i]));
                xNew[i] = value;
            }

            iterations.push({
                k,
                x1: xNew[0],
                x2: xNew[1],
                x3: xNew[2],
                error: maxDiff
            });

            if (maxDiff < tol) break;
        }

        return { iterations, approx: xNew };
    }

    function solveExact(A, b) {
        const n = 3;
        const M = [
            [A[0][0], A[0][1], A[0][2], b[0]],
            [A[1][0], A[1][1], A[1][2], b[1]],
            [A[2][0], A[2][1], A[2][2], b[2]]
        ];

        for (let i = 0; i < n; i++) {
            let pivot = M[i][i];
            if (Math.abs(pivot) < 1e-14) {
                throw new Error("No se puede calcular solución exacta (pivot ~ 0).");
            }
            for (let j = i; j <= n; j++) {
                M[i][j] /= pivot;
            }

            for (let k = 0; k < n; k++) {
                if (k !== i) {
                    const factor = M[k][i];
                    for (let j = i; j <= n; j++) {
                        M[k][j] -= factor * M[i][j];
                    }
                }
            }
        }

        return [M[0][3], M[1][3], M[2][3]];
    }

    function buildTable(iterations) {
        const thead = document.getElementById("systems-table-head");
        const tbody = document.getElementById("systems-table-body");

        thead.innerHTML = `
            <tr>
                <th>Iter.</th>
                <th>x₁</th>
                <th>x₂</th>
                <th>x₃</th>
                <th>Error máx.</th>
            </tr>
        `;
        tbody.innerHTML = "";

        iterations.forEach(row => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${row.k}</td>
                <td>${row.x1.toFixed(6)}</td>
                <td>${row.x2.toFixed(6)}</td>
                <td>${row.x3.toFixed(6)}</td>
                <td>${row.error.toExponential(3)}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    function run(config) {
        const output = document.getElementById("systems-output");
        output.classList.remove("text-danger");
        output.textContent = "";

        try {
            const { A, b, x0, tol, maxIter } = config;

            if (A.flat().some(v => isNaN(v)) || b.some(v => isNaN(v))) {
                throw new Error("Todos los coeficientes de A y b deben ser números válidos.");
            }
            if (x0.some(v => isNaN(v))) {
                throw new Error("Los valores iniciales x⁽⁰⁾ deben ser numéricos.");
            }
            if (isNaN(tol) || isNaN(maxIter)) {
                throw new Error("Tolerancia y máximo de iteraciones deben ser válidos.");
            }

            const { iterations, approx } = gaussSeidel(A, b, x0, tol, maxIter);
            let exact = null;
            let errorGlobal = null;

            try {
                exact = solveExact(A, b);
                errorGlobal = Math.max(
                    Math.abs(approx[0] - exact[0]),
                    Math.abs(approx[1] - exact[1]),
                    Math.abs(approx[2] - exact[2])
                );
            } catch (e) {
                exact = null;
                errorGlobal = null;
            }

            buildTable(iterations);

            let html = `
                <p class="mb-1">
                    <strong>Solución aproximada (Gauss-Seidel):</strong><br>
                    x₁ ≈ ${approx[0].toFixed(6)}, 
                    x₂ ≈ ${approx[1].toFixed(6)}, 
                    x₃ ≈ ${approx[2].toFixed(6)}.
                </p>
            `;

            if (exact) {
                html += `
                    <p class="mb-1">
                        <strong>Solución exacta (eliminación gaussiana):</strong><br>
                        x₁ = ${exact[0].toFixed(6)}, 
                        x₂ = ${exact[1].toFixed(6)}, 
                        x₃ = ${exact[2].toFixed(6)}.
                    </p>
                    <p class="mb-0">
                        Error máximo entre solución numérica y exacta: 
                        <strong>${errorGlobal.toExponential(3)}</strong>
                    </p>
                `;
            } else {
                html += `
                    <p class="mb-0">
                        No se pudo calcular la solución exacta (matriz singular o mal condicionada).
                    </p>
                `;
            }

            output.innerHTML = html;
        } catch (err) {
            output.classList.add("text-danger");
            output.textContent = err.message;
            document.getElementById("systems-table-head").innerHTML = "";
            document.getElementById("systems-table-body").innerHTML = "";
        }
    }

    return { run };
})();

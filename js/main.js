document.addEventListener("DOMContentLoaded", () => {
    setupNavigation();
    setupRootsForm();
    setupSystemsForm();
    setupOdeForm();
});

/* NAV ENTRE SECCIONES */
function setupNavigation() {
    const buttons = document.querySelectorAll(".nav-section-btn");
    const sections = document.querySelectorAll(".section-page");

    buttons.forEach(btn => {
        btn.addEventListener("click", () => {
            const targetId = btn.getAttribute("data-target");

            buttons.forEach(b => b.classList.remove("active"));
            sections.forEach(s => s.classList.remove("active"));

            btn.classList.add("active");
            document.getElementById(targetId).classList.add("active");
        });
    });
}

/* RAÍCES */
function setupRootsForm() {
    const form = document.getElementById("roots-form");
    const exampleBtn = document.getElementById("roots-load-example");

    exampleBtn.addEventListener("click", () => {
        document.getElementById("roots-fx").value = "20*x - 1000";
        document.getElementById("roots-a").value = "0";
        document.getElementById("roots-b").value = "100";
        document.getElementById("roots-x0").value = "10";
        document.getElementById("roots-method").value = "bisection";
        document.getElementById("roots-tol").value = "0.000001";
        document.getElementById("roots-maxiter").value = "30";
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const fxExpr = document.getElementById("roots-fx").value.trim();
        const method = document.getElementById("roots-method").value;

        const a = parseFloat(document.getElementById("roots-a").value);
        const b = parseFloat(document.getElementById("roots-b").value);
        const x0 = parseFloat(document.getElementById("roots-x0").value);
        const tol = parseFloat(document.getElementById("roots-tol").value);
        const maxIter = parseInt(document.getElementById("roots-maxiter").value, 10);

        RootsModule.run({
            fxExpr,
            method,
            a,
            b,
            x0,
            tol,
            maxIter
        });
    });
}

/* SISTEMAS */
function setupSystemsForm() {
    const form = document.getElementById("systems-form");
    const exampleBtn = document.getElementById("systems-load-example");

    exampleBtn.addEventListener("click", () => {
        // Ejemplo de producción (el de la teoría)
        document.getElementById("a11").value = "3";
        document.getElementById("a12").value = "1";
        document.getElementById("a13").value = "1";

        document.getElementById("a21").value = "1";
        document.getElementById("a22").value = "4";
        document.getElementById("a23").value = "2";

        document.getElementById("a31").value = "0";
        document.getElementById("a32").value = "2";
        document.getElementById("a33").value = "5";

        document.getElementById("b1").value = "7";
        document.getElementById("b2").value = "18";
        document.getElementById("b3").value = "17";

        document.getElementById("x1_0").value = "0";
        document.getElementById("x2_0").value = "0";
        document.getElementById("x3_0").value = "0";

        document.getElementById("systems-tol").value = "0.0001";
        document.getElementById("systems-maxiter").value = "30";
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const A = [
            [
                parseFloat(document.getElementById("a11").value),
                parseFloat(document.getElementById("a12").value),
                parseFloat(document.getElementById("a13").value)
            ],
            [
                parseFloat(document.getElementById("a21").value),
                parseFloat(document.getElementById("a22").value),
                parseFloat(document.getElementById("a23").value)
            ],
            [
                parseFloat(document.getElementById("a31").value),
                parseFloat(document.getElementById("a32").value),
                parseFloat(document.getElementById("a33").value)
            ]
        ];

        const b = [
            parseFloat(document.getElementById("b1").value),
            parseFloat(document.getElementById("b2").value),
            parseFloat(document.getElementById("b3").value)
        ];

        const x0 = [
            parseFloat(document.getElementById("x1_0").value),
            parseFloat(document.getElementById("x2_0").value),
            parseFloat(document.getElementById("x3_0").value)
        ];

        const tol = parseFloat(document.getElementById("systems-tol").value);
        const maxIter = parseInt(document.getElementById("systems-maxiter").value, 10);

        SystemsModule.run({
            A,
            b,
            x0,
            tol,
            maxIter
        });
    });
}

/* EDO */
function setupOdeForm() {
    const form = document.getElementById("ode-form");
    const exampleBtn = document.getElementById("ode-load-example");

    exampleBtn.addEventListener("click", () => {
        document.getElementById("ode-f").value = "-0.1*(y - 25)";
        document.getElementById("ode-yexact").value = "25 + 65*exp(-0.1*t)";
        document.getElementById("ode-t0").value = "0";
        document.getElementById("ode-y0").value = "90";
        document.getElementById("ode-h").value = "1";
        document.getElementById("ode-n").value = "5";
        document.getElementById("ode-method").value = "euler";
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const fExpr = document.getElementById("ode-f").value.trim();
        const yExactExpr = document.getElementById("ode-yexact").value.trim();
        const t0 = parseFloat(document.getElementById("ode-t0").value);
        const y0 = parseFloat(document.getElementById("ode-y0").value);
        const h = parseFloat(document.getElementById("ode-h").value);
        const N = parseInt(document.getElementById("ode-n").value, 10);
        const method = document.getElementById("ode-method").value;

        OdeModule.run({
            fExpr,
            yExactExpr,
            t0,
            y0,
            h,
            N,
            method
        });
    });
}

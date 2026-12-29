
// =====================================
// CALCULATOR - JAVASCRIPT
// =====================================

const currentDisplay = document.getElementById("current-display");
const previousDisplay = document.getElementById("previous-operation");

const buttons = document.querySelectorAll(".btn");

let expression = "";

// Update calculator display
function updateDisplay() {

    currentDisplay.textContent = expression || "0";

}

// Add a number or operator
function addToExpression(value) {

    const operators = ["+", "-", "*", "/", "%"];

    // Prevent consecutive operators
    if (operators.includes(value)) {

        if (expression === "") {

            if (value === "-") {
                expression = "-";
            }

            updateDisplay();
            return;

        }

        const lastCharacter = expression.slice(-1);

        if (operators.includes(lastCharacter)) {
            expression = expression.slice(0, -1);
        }

    }

    // Handle decimal points
    if (value === ".") {

        const lastNumber = expression.split(/[+\-*/%]/).pop();

        if (lastNumber.includes(".")) {
            return;
        }

        if (lastNumber === "") {
            value = "0.";
        }

    }

    expression += value;

    updateDisplay();

}


// Calculate the expression without using eval()
function calculateExpression(input) {

    const tokens = input.match(/\d*\.?\d+|[+\-*/%]/g);

    if (!tokens || tokens.join("") !== input) {
        throw new Error("Invalid expression");
    }

    const values = [];
    const operators = [];

    const precedence = {
        "+": 1,
        "-": 1,
        "*": 2,
        "/": 2,
        "%": 2
    };

    function applyOperation() {

        const operator = operators.pop();
        const second = values.pop();
        const first = values.pop();

        let result;

        switch (operator) {

            case "+":
                result = first + second;
                break;

            case "-":
                result = first - second;
                break;

            case "*":
                result = first * second;
                break;

            case "/":

                if (second === 0) {
                    throw new Error("Cannot divide by zero");
                }

                result = first / second;
                break;

            case "%":
                result = first % second;
                break;

        }

        values.push(result);

    }

    for (let i = 0; i < tokens.length; i++) {

        const token = tokens[i];

        if (!isNaN(token)) {

            values.push(Number(token));

        } else {

            while (
                operators.length > 0 &&
                precedence[operators[operators.length - 1]] >= precedence[token]
            ) {

                applyOperation();

            }

            operators.push(token);

        }

    }

    while (operators.length > 0) {
        applyOperation();
    }

    if (values.length !== 1 || !Number.isFinite(values[0])) {
        throw new Error("Invalid calculation");
    }

    return Number(values[0].toPrecision(12));

}


// Perform calculation
function calculate() {

    if (expression === "" || /[+\-*/%]$/.test(expression)) {
        return;
    }

    try {

        previousDisplay.textContent = expression + " =";

        const result = calculateExpression(expression);

        expression = String(result);

        updateDisplay();

    } catch (error) {

        currentDisplay.textContent = "Error";
        previousDisplay.textContent = error.message;

        expression = "";

    }

}


// Clear everything
function clearCalculator() {

    expression = "";

    previousDisplay.textContent = "";

    updateDisplay();

}


// Delete last character
function deleteLast() {

    expression = expression.slice(0, -1);

    updateDisplay();

}


// Button event listeners
buttons.forEach(button => {

    button.addEventListener("click", () => {

        const value = button.dataset.value;
        const action = button.dataset.action;

        if (action === "clear") {

            clearCalculator();

        } else if (action === "delete") {

            deleteLast();

        } else if (action === "calculate") {

            calculate();

        } else if (value !== undefined) {

            addToExpression(value);

        }

    });

});


// Keyboard support
document.addEventListener("keydown", event => {

    const key = event.key;

    if (/^[0-9.]$/.test(key)) {

        addToExpression(key);

    } else if (["+", "-", "*", "/", "%"].includes(key)) {

        addToExpression(key);

    } else if (key === "Enter" || key === "=") {

        event.preventDefault();
        calculate();

    } else if (key === "Backspace") {

        deleteLast();

    } else if (key === "Escape") {

        clearCalculator();

    }

});


// Initial display
updateDisplay();

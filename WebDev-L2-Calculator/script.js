const currentDisplay = document.getElementById("current-display");
const previousDisplay = document.getElementById("previous-display");
const buttons = document.querySelector(".buttons");

let expression = "";
let resultShown = false;

// Update calculator display
function updateDisplay() {
  currentDisplay.textContent = expression || "0";
}

// Add a number
function addNumber(number) {
  if (resultShown) {
    expression = "";
    resultShown = false;
  }

  expression += number;
  updateDisplay();
}

// Add decimal point
function addDecimal() {
  if (resultShown) {
    expression = "";
    resultShown = false;
  }

  const currentNumber = expression.split(/[+\-*/]/).pop();

  if (currentNumber.includes(".")) {
    return;
  }

  if (expression === "" || /[+\-*/]$/.test(expression)) {
    expression += "0";
  }

  expression += ".";
  updateDisplay();
}

// Add an arithmetic operator
function addOperator(operator) {
  if (resultShown) {
    resultShown = false;
  }

  if (expression === "") {
    if (operator === "-") {
      expression = "-";
    }
    updateDisplay();
    return;
  }

  if (/[+\-*/]$/.test(expression)) {
    // Allow a negative number after another operator
    if (operator === "-" && !expression.endsWith("-")) {
      expression += operator;
    } else if (expression.length > 1 && /[+\-*/]-$/.test(expression)) {
      return;
    } else {
      expression = expression.slice(0, -1) + operator;
    }
  } else {
    expression += operator;
  }

  updateDisplay();
}

// Calculate without using eval()
function calculateExpression(input) {
  const tokens = input.match(/(?:\d+\.?\d*|\.\d+)|[+\-*/]/g);

  if (!tokens || tokens.join("") !== input) {
    throw new Error("Invalid expression");
  }

  let position = 0;

  function parseNumber() {
    let sign = 1;

    if (tokens[position] === "-") {
      sign = -1;
      position++;
    } else if (tokens[position] === "+") {
      position++;
    }

    const token = tokens[position];

    if (!token || !/^(?:\d+\.?\d*|\.\d+)$/.test(token)) {
      throw new Error("Invalid number");
    }

    position++;

    return sign * Number(token);
  }

  function parseTerm() {
    let value = parseNumber();

    while (tokens[position] === "*" || tokens[position] === "/") {
      const operator = tokens[position];
      position++;

      const nextValue = parseNumber();

      if (operator === "*") {
        value *= nextValue;
      } else {
        if (nextValue === 0) {
          throw new Error("Cannot divide by zero");
        }

        value /= nextValue;
      }
    }

    return value;
  }

  function parseExpression() {
    let value = parseTerm();

    while (tokens[position] === "+" || tokens[position] === "-") {
      const operator = tokens[position];
      position++;

      const nextValue = parseTerm();

      if (operator === "+") {
        value += nextValue;
      } else {
        value -= nextValue;
      }
    }

    return value;
  }

  const result = parseExpression();

  if (position !== tokens.length || !Number.isFinite(result)) {
    throw new Error("Invalid calculation");
  }

  return result;
}

// Calculate the final answer
function calculate() {
  if (!expression || /[+\-*/.]$/.test(expression)) {
    return;
  }

  try {
    const answer = calculateExpression(expression);

    previousDisplay.textContent = expression + " =";
    expression = String(Number(answer.toPrecision(12)));
    resultShown = true;

    updateDisplay();
  } catch (error) {
    currentDisplay.textContent = "Error";
    previousDisplay.textContent = error.message;
    expression = "";
    resultShown = false;
  }
}

// Clear everything
function clearCalculator() {
  expression = "";
  resultShown = false;
  previousDisplay.textContent = "";
  updateDisplay();
}

// Remove the last character
function backspace() {
  if (resultShown) {
    clearCalculator();
    return;
  }

  expression = expression.slice(0, -1);
  updateDisplay();
}

// Handle all button clicks using event delegation
buttons.addEventListener("click", function (event) {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  if (button.dataset.number !== undefined) {
    addNumber(button.dataset.number);
  } else if (button.dataset.operator) {
    addOperator(button.dataset.operator);
  } else if (button.dataset.action === "decimal") {
    addDecimal();
  } else if (button.dataset.action === "calculate") {
    calculate();
  } else if (button.dataset.action === "clear") {
    clearCalculator();
  } else if (button.dataset.action === "backspace") {
    backspace();
  }
});

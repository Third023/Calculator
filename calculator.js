const display = document.getElementById('display');
const historyEl = document.getElementById('history');

let currentInput = '0';
let previousInput = '';
let operator = null;
let shouldResetDisplay = false;
let expression = '';

const opSymbols = { '*': '×', '/': '÷', '-': '−', '+': '+' };

function formatOp(op) {
    return opSymbols[op] || op;
}

function updateDisplay() {
    display.textContent = currentInput;
    historyEl.textContent = expression;
}

function appendNumber(num) {
    if (num === '.' && currentInput.includes('.')) return;

    if (shouldResetDisplay) {
        currentInput = num === '.' ? '0.' : num;
        shouldResetDisplay = false;
    } else if (currentInput === '0' && num !== '.') {
        currentInput = num;
    } else {
        currentInput += num;
    }

    // update expression preview
    if (operator && previousInput !== '') {
        expression = `${previousInput} ${formatOp(operator)} ${currentInput}`;
    } else {
        expression = currentInput;
    }

    updateDisplay();
}

function appendOperator(op) {
    if (operator !== null && !shouldResetDisplay) {
        calculateResult();
    }

    previousInput = currentInput;
    operator = op;
    shouldResetDisplay = true;
    expression = `${previousInput} ${formatOp(operator)}`;
    updateDisplay();
}

function calculateResult() {
    if (operator === null) return;

    const prev = parseFloat(previousInput);
    const curr = parseFloat(currentInput);
    let result;

    switch (operator) {
        case '+': result = prev + curr; break;
        case '-': result = prev - curr; break;
        case '*': result = prev * curr; break;
        case '/':
            if (curr === 0) {
                alert('Cannot divide by zero');
                clearDisplay();
                return;
            }
            result = prev / curr;
            break;
        default: return;
    }

    // Clean small floating precision issues
    if (Number.isFinite(result)) {
        result = Math.round((result + Number.EPSILON) * 1e12) / 1e12;
    }

    expression = `${previousInput} ${formatOp(operator)} ${currentInput} = ${result}`;
    currentInput = result.toString();
    operator = null;
    previousInput = '';
    shouldResetDisplay = true;
    updateDisplay();
}

function clearDisplay() {
    currentInput = '0';
    previousInput = '';
    operator = null;
    shouldResetDisplay = false;
    expression = '';
    updateDisplay();
}

function deleteLast() {
    if (shouldResetDisplay) {
        // if result was just shown, clear current
        currentInput = '0';
        shouldResetDisplay = false;
    } else if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }

    if (operator && previousInput !== '') {
        expression = `${previousInput} ${formatOp(operator)} ${currentInput}`;
    } else {
        expression = currentInput === '0' ? '' : currentInput;
    }

    updateDisplay();
}

function toggleSign() {
    if (currentInput === '0') return;
    const num = parseFloat(currentInput);
    currentInput = (num * -1).toString();

    if (operator && previousInput !== '') {
        expression = `${previousInput} ${formatOp(operator)} ${currentInput}`;
    } else {
        expression = currentInput;
    }

    updateDisplay();
}

// Keyboard support
window.addEventListener('keydown', (e) => {
    const key = e.key;
    if ((/^[0-9]$/).test(key)) {
        appendNumber(key);
    } else if (key === '.') {
        appendNumber(key);
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
        appendOperator(key);
    } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        calculateResult();
    } else if (key === 'Backspace') {
        deleteLast();
    } else if (key === 'Escape') {
        clearDisplay();
    }
});

// Initialize
updateDisplay();

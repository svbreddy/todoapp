class Calculator {
    constructor() {
        this.display = document.getElementById('display');
        this.expression = '';
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.dataset.action;
                const value = e.target.dataset.value;

                switch (action) {
                    case 'number':
                        this.addNumber(value);
                        break;
                    case 'operator':
                        this.addOperator(value);
                        break;
                    case 'decimal':
                        this.addDecimal();
                        break;
                    case 'equals':
                        this.calculate();
                        break;
                    case 'clear':
                        this.clear();
                        break;
                }
            });
        });

        document.addEventListener('keydown', (e) => {
            if (/[0-9.]/.test(e.key)) this.addNumber(e.key);
            if (/[+\-*/]/.test(e.key)) this.addOperator(e.key);
            if (e.key === 'Enter') this.calculate();
            if (e.key === 'Backspace') this.backspace();
            if (e.key === 'Escape') this.clear();
        });
    }

    addNumber(num) {
        this.expression += num;
        this.updateDisplay();
    }

    addOperator(op) {
        if (this.expression && !/[+\-*/]$/.test(this.expression)) {
            this.expression += op;
            this.updateDisplay();
        }
    }

    addDecimal() {
        const lastNumber = this.expression.split(/[+\-*/]/).pop();
        if (!lastNumber.includes('.')) {
            this.expression += '.';
            this.updateDisplay();
        }
    }

    backspace() {
        this.expression = this.expression.slice(0, -1);
        this.updateDisplay();
    }

    clear() {
        this.expression = '';
        this.updateDisplay();
    }

    updateDisplay() {
        this.display.value = this.expression || '0';
    }

    async calculate() {
        if (!this.expression) return;

        try {
            const response = await fetch('/api/calculate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ expression: this.expression })
            });

            const data = await response.json();
            if (response.ok) {
                this.expression = data.result.toString();
                this.updateDisplay();
            } else {
                this.display.value = 'Error';
                this.expression = '';
            }
        } catch (error) {
            this.display.value = 'Error';
            this.expression = '';
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
});

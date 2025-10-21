// Global variables
let numProcesses = 5;
let numResources = 3;
let allocation = [];
let max = [];
let available = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    generateTables();
});

function initializeEventListeners() {
    document.getElementById('generateBtn').addEventListener('click', generateTables);
    document.getElementById('calculateBtn').addEventListener('click', calculateSafeSequence);
    document.getElementById('resetBtn').addEventListener('click', resetAll);

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

function generateTables() {
    numProcesses = parseInt(document.getElementById('numProcesses').value);
    numResources = parseInt(document.getElementById('numResources').value);

    if (numProcesses < 1 || numResources < 1) {
        alert('Please enter valid numbers (minimum 1)');
        return;
    }

    const container = document.getElementById('tablesContainer');
    container.innerHTML = '';

    // Initialize matrices
    allocation = Array(numProcesses).fill(0).map(() => Array(numResources).fill(0));
    max = Array(numProcesses).fill(0).map(() => Array(numResources).fill(0));
    available = Array(numResources).fill(0);

    // Create Allocation table
    container.appendChild(createMatrixTable('Allocation Matrix', 'allocation', allocation));

    // Create Max table
    container.appendChild(createMatrixTable('Maximum Matrix', 'max', max));

    // Create Available table
    container.appendChild(createAvailableTable());

    // Clear previous results
    document.getElementById('resultContainer').innerHTML = '';
}

function createMatrixTable(title, id, matrix) {
    const card = document.createElement('div');
    card.className = 'table-card';

    const heading = document.createElement('h3');
    heading.textContent = title;
    card.appendChild(heading);

    const table = document.createElement('table');
    table.className = 'matrix-table';

    // Header row
    const headerRow = document.createElement('tr');
    const emptyHeader = document.createElement('th');
    emptyHeader.textContent = 'Process';
    headerRow.appendChild(emptyHeader);

    for (let j = 0; j < numResources; j++) {
        const th = document.createElement('th');
        th.textContent = `R${j}`;
        headerRow.appendChild(th);
    }
    table.appendChild(headerRow);

    // Data rows
    for (let i = 0; i < numProcesses; i++) {
        const row = document.createElement('tr');

        const processCell = document.createElement('td');
        processCell.textContent = `P${i}`;
        processCell.style.fontWeight = '600';
        row.appendChild(processCell);

        for (let j = 0; j < numResources; j++) {
            const cell = document.createElement('td');
            const input = document.createElement('input');
            input.type = 'number';
            input.min = '0';
            input.value = matrix[i][j];
            input.dataset.row = i;
            input.dataset.col = j;
            input.dataset.matrix = id;

            input.addEventListener('input', (e) => {
                const row = parseInt(e.target.dataset.row);
                const col = parseInt(e.target.dataset.col);
                const matrixType = e.target.dataset.matrix;
                const value = parseInt(e.target.value) || 0;

                if (matrixType === 'allocation') {
                    allocation[row][col] = value;
                } else if (matrixType === 'max') {
                    max[row][col] = value;
                }
            });

            cell.appendChild(input);
            row.appendChild(cell);
        }

        table.appendChild(row);
    }

    card.appendChild(table);
    return card;
}

function createAvailableTable() {
    const card = document.createElement('div');
    card.className = 'table-card';

    const heading = document.createElement('h3');
    heading.textContent = 'Available Resources';
    card.appendChild(heading);

    const table = document.createElement('table');
    table.className = 'matrix-table';

    // Header row
    const headerRow = document.createElement('tr');
    for (let j = 0; j < numResources; j++) {
        const th = document.createElement('th');
        th.textContent = `R${j}`;
        headerRow.appendChild(th);
    }
    table.appendChild(headerRow);

    // Data row
    const row = document.createElement('tr');
    for (let j = 0; j < numResources; j++) {
        const cell = document.createElement('td');
        const input = document.createElement('input');
        input.type = 'number';
        input.min = '0';
        input.value = available[j];
        input.dataset.index = j;

        input.addEventListener('input', (e) => {
            const index = parseInt(e.target.dataset.index);
            available[index] = parseInt(e.target.value) || 0;
        });

        cell.appendChild(input);
        row.appendChild(cell);
    }
    table.appendChild(row);

    card.appendChild(table);
    return card;
}

function calculateSafeSequence() {
    // Calculate Need matrix
    const need = [];
    for (let i = 0; i < numProcesses; i++) {
        need[i] = [];
        for (let j = 0; j < numResources; j++) {
            need[i][j] = max[i][j] - allocation[i][j];
            if (need[i][j] < 0) {
                displayResult(false, [], 'Error: Allocation exceeds Maximum for some processes');
                return;
            }
        }
    }

    // Banker's Algorithm
    const work = [...available];
    const finish = Array(numProcesses).fill(false);
    const safeSequence = [];

    let count = 0;
    while (count < numProcesses) {
        let found = false;

        for (let i = 0; i < numProcesses; i++) {
            if (!finish[i]) {
                let canAllocate = true;

                // Check if need[i] <= work
                for (let j = 0; j < numResources; j++) {
                    if (need[i][j] > work[j]) {
                        canAllocate = false;
                        break;
                    }
                }

                if (canAllocate) {
                    // Add allocation to work
                    for (let j = 0; j < numResources; j++) {
                        work[j] += allocation[i][j];
                    }

                    safeSequence.push(i);
                    finish[i] = true;
                    found = true;
                    count++;
                }
            }
        }

        if (!found) {
            displayResult(false, safeSequence);
            return;
        }
    }

    displayResult(true, safeSequence);
}

function displayResult(isSafe, sequence, errorMsg = '') {
    const container = document.getElementById('resultContainer');
    container.innerHTML = '';

    const card = document.createElement('div');
    card.className = `result-card ${isSafe ? 'safe' : 'unsafe'}`;

    const header = document.createElement('div');
    header.className = 'result-header';

    const icon = document.createElement('div');
    icon.className = 'status-icon';
    icon.textContent = isSafe ? '✅' : '❌';

    const title = document.createElement('h3');
    title.className = 'result-title';
    title.textContent = isSafe ? 'System is in SAFE State' : 'System is in UNSAFE State';

    header.appendChild(icon);
    header.appendChild(title);
    card.appendChild(header);

    if (errorMsg) {
        const error = document.createElement('p');
        error.textContent = errorMsg;
        error.style.color = 'var(--error)';
        card.appendChild(error);
    } else if (isSafe) {
        const description = document.createElement('p');
        description.textContent = 'The system can allocate resources safely. Safe sequence found:';
        description.style.marginBottom = '1rem';
        card.appendChild(description);

        const sequenceDiv = document.createElement('div');
        sequenceDiv.className = 'safe-sequence';

        const sequenceTitle = document.createElement('div');
        sequenceTitle.textContent = 'Safe Sequence:';
        sequenceTitle.style.fontWeight = '600';
        sequenceTitle.style.marginBottom = '0.5rem';
        sequenceDiv.appendChild(sequenceTitle);

        const sequenceList = document.createElement('div');
        sequenceList.className = 'sequence-list';

        sequence.forEach((processId, index) => {
            const badge = document.createElement('span');
            badge.className = 'process-badge';
            badge.textContent = `P${processId}`;
            sequenceList.appendChild(badge);

            if (index < sequence.length - 1) {
                const arrow = document.createElement('span');
                arrow.textContent = '→';
                arrow.style.fontSize = '1.5rem';
                arrow.style.color = 'var(--text-secondary)';
                sequenceList.appendChild(arrow);
            }
        });

        sequenceDiv.appendChild(sequenceList);
        card.appendChild(sequenceDiv);
    } else {
        const description = document.createElement('p');
        description.textContent = 'The system cannot find a safe sequence. Potential deadlock detected!';
        description.style.color = 'var(--error)';
        card.appendChild(description);

        if (sequence.length > 0) {
            const partial = document.createElement('p');
            partial.textContent = `Partial sequence before deadlock: ${sequence.map(p => `P${p}`).join(' → ')}`;
            partial.style.marginTop = '1rem';
            partial.style.color = 'var(--text-secondary)';
            card.appendChild(partial);
        }
    }

    container.appendChild(card);

    // Smooth scroll to results
    container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetAll() {
    document.getElementById('numProcesses').value = 5;
    document.getElementById('numResources').value = 3;
    generateTables();
}

// Add sample data for demonstration
function loadSampleData() {
    // Sample safe state
    allocation = [
        [0, 1, 0],
        [2, 0, 0],
        [3, 0, 2],
        [2, 1, 1],
        [0, 0, 2]
    ];

    max = [
        [7, 5, 3],
        [3, 2, 2],
        [9, 0, 2],
        [2, 2, 2],
        [4, 3, 3]
    ];

    available = [3, 3, 2];
}
// ============= Event Listeners and Mode Switching =============

// Mode switching
document.getElementById('nonPeriodicBtn').addEventListener('click', function () {
    document.getElementById('nonPeriodicBtn').classList.add('active');
    document.getElementById('periodicBtn').classList.remove('active');
    document.getElementById('nonPeriodicSection').classList.add('active');
    document.getElementById('periodicSection').classList.remove('active');
    clearResults();
});

document.getElementById('periodicBtn').addEventListener('click', function () {
    document.getElementById('periodicBtn').classList.add('active');
    document.getElementById('nonPeriodicBtn').classList.remove('active');
    document.getElementById('periodicSection').classList.add('active');
    document.getElementById('nonPeriodicSection').classList.remove('active');
    clearResults();
});

// Non-Periodic Algorithm change handler
document.getElementById('nonPeriodicAlgorithm').addEventListener('change', function () {
    const alg = this.value;
    if (alg === 'rr') {
        document.getElementById('quantumSection').classList.remove('hidden');
    } else {
        document.getElementById('quantumSection').classList.add('hidden');
    }
});

// Generate inputs for Non-Periodic
document.getElementById('generateInputsNonPeriodic').addEventListener('click', function () {
    const numProcesses = parseInt(document.getElementById('numProcessesNonPeriodic').value);
    const processInputs = document.getElementById('processInputsNonPeriodic');
    processInputs.innerHTML = '';

    for (let i = 1; i <= numProcesses; i++) {
        const div = document.createElement('div');
        div.classList.add('process-input');
        div.innerHTML = `
            <div>
                <label>Process P${i} - Arrival Time</label>
                <input type="number" class="arrival" min="0" value="${(i - 1) * 2}">
            </div>
            <div>
                <label>Burst Time</label>
                <input type="number" class="burst" min="1" value="${i}">
            </div>
            <div>
                <label>Priority</label>
                <input type="number" class="priority" min="0" value="${i}">
            </div>
        `;
        processInputs.appendChild(div);

        // Add fade-in animation
        setTimeout(() => {
            div.style.animation = 'fadeInUp 0.4s ease';
        }, i * 50);
    }
});

// Generate inputs for Periodic
document.getElementById('generateInputsPeriodic').addEventListener('click', function () {
    const numProcesses = parseInt(document.getElementById('numProcessesPeriodic').value);
    const processInputs = document.getElementById('processInputsPeriodic');
    processInputs.innerHTML = '';

    for (let i = 1; i <= numProcesses; i++) {
        const div = document.createElement('div');
        div.classList.add('process-input');
        div.innerHTML = `
            <div>
                <label>Task T${i} - Arrival Time</label>
                <input type="number" class="arrival" min="0" value="0">
            </div>
            <div>
                <label>Execution Time</label>
                <input type="number" class="burst" min="1" value="${i}">
            </div>
            <div>
                <label>Period</label>
                <input type="number" class="period" min="1" value="${(i + 1) * 3}">
            </div>
        `;
        processInputs.appendChild(div);

        // Add fade-in animation
        setTimeout(() => {
            div.style.animation = 'fadeInUp 0.4s ease';
        }, i * 50);
    }
});

// Simulate Non-Periodic
document.getElementById('simulateNonPeriodic').addEventListener('click', function () {
    const algorithm = document.getElementById('nonPeriodicAlgorithm').value;
    const processes = getProcesses('processInputsNonPeriodic');

    if (processes.length === 0) {
        showNotification('Please generate process inputs first!', 'error');
        return;
    }

    let schedule = [];
    let completed = [];

    try {
        if (algorithm === 'fcfs') {
            schedule = fcfs(processes, completed);
        } else if (algorithm === 'sjf_non') {
            schedule = sjfNonPreemptive(processes, completed);
        } else if (algorithm === 'sjf_pre') {
            schedule = sjfPreemptive(processes, completed);
        } else if (algorithm === 'rr') {
            const quantum = parseInt(document.getElementById('quantum').value);
            schedule = roundRobin(processes, completed, quantum);
        } else if (algorithm === 'priority_non') {
            schedule = priorityNonPreemptive(processes, completed);
        } else if (algorithm === 'priority_pre') {
            schedule = priorityPreemptive(processes, completed);
        }

        displayGanttChart(schedule);
        displayResults(completed, false);
        showNotification('Simulation completed successfully!', 'success');
    } catch (error) {
        showNotification('Error during simulation: ' + error.message, 'error');
    }
});

// Simulate Periodic
document.getElementById('simulatePeriodic').addEventListener('click', function () {
    const algorithm = document.getElementById('periodicAlgorithm').value;
    const simTime = parseInt(document.getElementById('simTime').value);
    const processes = getProcesses('processInputsPeriodic');

    if (processes.length === 0) {
        showNotification('Please generate task inputs first!', 'error');
        return;
    }

    // Validate that all tasks have periods
    let hasInvalidPeriod = false;
    processes.forEach(p => {
        if (!p.period || p.period <= 0) {
            hasInvalidPeriod = true;
        }
    });

    if (hasInvalidPeriod) {
        showNotification('All tasks must have a valid period greater than 0!', 'error');
        return;
    }

    let schedule = [];
    let completed = [];

    try {
        schedule = periodicScheduling(processes, algorithm, simTime, completed);
        displayGanttChart(schedule);
        displayResults(completed, true);
        showNotification('Simulation completed successfully!', 'success');
    } catch (error) {
        showNotification('Error during simulation: ' + error.message, 'error');
    }
});

// Clear Non-Periodic
document.getElementById('clearNonPeriodic').addEventListener('click', function () {
    document.getElementById('numProcessesNonPeriodic').value = 3;
    document.getElementById('nonPeriodicAlgorithm').value = 'fcfs';
    document.getElementById('quantumSection').classList.add('hidden');
    document.getElementById('quantum').value = 2;
    document.getElementById('processInputsNonPeriodic').innerHTML = '';
    clearResults();
    showNotification('All inputs cleared!', 'info');
});

// Clear Periodic
document.getElementById('clearPeriodic').addEventListener('click', function () {
    document.getElementById('numProcessesPeriodic').value = 3;
    document.getElementById('periodicAlgorithm').value = 'edf';
    document.getElementById('simTime').value = 20;
    document.getElementById('processInputsPeriodic').innerHTML = '';
    clearResults();
    showNotification('All inputs cleared!', 'info');
});

// ============= Utility Functions =============

function clearResults() {
    document.getElementById('ganttChart').innerHTML = '';
    document.getElementById('ganttLabels').innerHTML = '';
    document.querySelector('#resultsTable tbody').innerHTML = '';
    document.getElementById('averages').innerHTML = '';
}

function getProcesses(containerId) {
    const container = document.getElementById(containerId);
    const processInputs = container.querySelectorAll('.process-input');
    const processes = [];

    processInputs.forEach((input, index) => {
        const arrivalInput = input.querySelector('.arrival');
        const burstInput = input.querySelector('.burst');
        const priorityInput = input.querySelector('.priority');
        const periodInput = input.querySelector('.period');

        const arrival = arrivalInput ? parseInt(arrivalInput.value) : 0;
        const burst = burstInput ? parseInt(burstInput.value) : 1;
        const priority = priorityInput ? parseInt(priorityInput.value) : 0;
        const period = periodInput ? parseInt(periodInput.value) : 0;

        processes.push({
            pid: containerId.includes('Periodic') ? `T${index + 1}` : `P${index + 1}`,
            arrival: arrival,
            burst: burst,
            priority: priority,
            period: period,
            remaining: burst
        });
    });

    return processes.sort((a, b) => a.arrival - b.arrival);
}

function showNotification(message, type) {
    // Remove existing notification
    const existing = document.querySelector('.notification');
    if (existing) {
        existing.remove();
    }

    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    // Add styles dynamically
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        border-radius: 8px;
        font-weight: 600;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        animation: slideInRight 0.3s ease;
    `;

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
`;
document.head.appendChild(style);

// ============= Non-Preemptive Scheduling Algorithms =============

function fcfs(processes, completedProcesses) {
    const schedule = [];
    let currentTime = 0;

    processes.forEach(proc => {
        if (currentTime < proc.arrival) {
            schedule.push({ pid: 'Idle', start: currentTime, end: proc.arrival });
            currentTime = proc.arrival;
        }
        schedule.push({ pid: proc.pid, start: currentTime, end: currentTime + proc.burst });
        currentTime += proc.burst;
        const ct = currentTime;
        const tat = ct - proc.arrival;
        const wt = tat - proc.burst;
        completedProcesses.push({ ...proc, ct, tat, wt });
    });

    return schedule;
}

function sjfNonPreemptive(processes, completedProcesses) {
    const schedule = [];
    let currentTime = 0;
    let remainingProcesses = [...processes];
    let readyQueue = [];

    while (remainingProcesses.length > 0 || readyQueue.length > 0) {
        remainingProcesses = remainingProcesses.filter(proc => {
            if (proc.arrival <= currentTime) {
                readyQueue.push(proc);
                return false;
            }
            return true;
        });

        if (readyQueue.length === 0) {
            if (remainingProcesses.length > 0) {
                const nextArrival = Math.min(...remainingProcesses.map(p => p.arrival));
                if (currentTime < nextArrival) {
                    schedule.push({ pid: 'Idle', start: currentTime, end: nextArrival });
                    currentTime = nextArrival;
                }
            }
            continue;
        }

        readyQueue.sort((a, b) => a.burst - b.burst || a.arrival - b.arrival);
        const proc = readyQueue.shift();
        schedule.push({ pid: proc.pid, start: currentTime, end: currentTime + proc.burst });
        currentTime += proc.burst;
        const ct = currentTime;
        const tat = ct - proc.arrival;
        const wt = tat - proc.burst;
        completedProcesses.push({ ...proc, ct, tat, wt });
    }

    return schedule;
}

function priorityNonPreemptive(processes, completedProcesses) {
    const schedule = [];
    let currentTime = 0;
    let remainingProcesses = [...processes];
    let readyQueue = [];

    while (remainingProcesses.length > 0 || readyQueue.length > 0) {
        remainingProcesses = remainingProcesses.filter(proc => {
            if (proc.arrival <= currentTime) {
                readyQueue.push(proc);
                return false;
            }
            return true;
        });

        if (readyQueue.length === 0) {
            if (remainingProcesses.length > 0) {
                const nextArrival = Math.min(...remainingProcesses.map(p => p.arrival));
                if (currentTime < nextArrival) {
                    schedule.push({ pid: 'Idle', start: currentTime, end: nextArrival });
                    currentTime = nextArrival;
                }
            }
            continue;
        }

        readyQueue.sort((a, b) => a.priority - b.priority || a.arrival - b.arrival);
        const proc = readyQueue.shift();
        schedule.push({ pid: proc.pid, start: currentTime, end: currentTime + proc.burst });
        currentTime += proc.burst;
        const ct = currentTime;
        const tat = ct - proc.arrival;
        const wt = tat - proc.burst;
        completedProcesses.push({ ...proc, ct, tat, wt });
    }

    return schedule;
}

// ============= Preemptive Scheduling Algorithms =============

function sjfPreemptive(processes, completedProcesses) {
    const schedule = [];
    let currentTime = 0;
    let currentPid = null;
    let startTime = 0;
    let completed = 0;

    processes = processes.map(p => ({ ...p, remaining: p.burst }));

    while (completed < processes.length) {
        const ready = processes.filter(p => p.arrival <= currentTime && p.remaining > 0);
        if (ready.length === 0) {
            const unfinished = processes.filter(p => p.remaining > 0);
            if (unfinished.length > 0) {
                const nextArrival = Math.min(...unfinished.map(p => p.arrival));
                if (currentTime < nextArrival) {
                    if (currentPid !== 'Idle') {
                        if (currentPid !== null) {
                            schedule.push({ pid: currentPid, start: startTime, end: currentTime });
                        }
                        currentPid = 'Idle';
                        startTime = currentTime;
                    }
                    currentTime = nextArrival;
                    continue;
                }
            } else {
                break;
            }
        }

        ready.sort((a, b) => a.remaining - b.remaining || a.arrival - b.arrival);
        const proc = ready[0];

        if (currentPid !== proc.pid) {
            if (currentPid !== null) {
                schedule.push({ pid: currentPid, start: startTime, end: currentTime });
            }
            currentPid = proc.pid;
            startTime = currentTime;
        }

        proc.remaining--;
        currentTime++;

        if (proc.remaining === 0) {
            proc.ct = currentTime;
            proc.tat = proc.ct - proc.arrival;
            proc.wt = proc.tat - proc.burst;
            completedProcesses.push(proc);
            completed++;
        }
    }

    if (currentPid !== null) {
        schedule.push({ pid: currentPid, start: startTime, end: currentTime });
    }

    return schedule;
}

function roundRobin(processes, completedProcesses, quantum) {
    const schedule = [];
    let currentTime = 0;
    let queue = [];
    let i = 0;
    let currentPid = null;
    let startTime = 0;
    let completed = 0;

    processes = processes.map(p => ({ ...p, remaining: p.burst }));

    while (completed < processes.length) {
        while (i < processes.length && processes[i].arrival <= currentTime) {
            queue.push(processes[i]);
            i++;
        }

        if (queue.length === 0) {
            if (i < processes.length) {
                const nextArrival = processes[i].arrival;
                if (currentTime < nextArrival) {
                    if (currentPid !== 'Idle') {
                        if (currentPid !== null) {
                            schedule.push({ pid: currentPid, start: startTime, end: currentTime });
                        }
                        currentPid = 'Idle';
                        startTime = currentTime;
                    }
                    currentTime = nextArrival;
                    continue;
                }
            } else {
                break;
            }
        }

        let proc = queue.shift();

        if (currentPid !== proc.pid) {
            if (currentPid !== null) {
                schedule.push({ pid: currentPid, start: startTime, end: currentTime });
            }
            currentPid = proc.pid;
            startTime = currentTime;
        }

        const execTime = Math.min(quantum, proc.remaining);
        proc.remaining -= execTime;
        currentTime += execTime;

        while (i < processes.length && processes[i].arrival <= currentTime) {
            queue.push(processes[i]);
            i++;
        }

        if (proc.remaining > 0) {
            queue.push(proc);
        } else {
            proc.ct = currentTime;
            proc.tat = proc.ct - proc.arrival;
            proc.wt = proc.tat - proc.burst;
            completedProcesses.push(proc);
            completed++;
        }
    }

    if (currentPid !== null) {
        schedule.push({ pid: currentPid, start: startTime, end: currentTime });
    }

    return schedule;
}

function priorityPreemptive(processes, completedProcesses) {
    const schedule = [];
    let currentTime = 0;
    let currentPid = null;
    let startTime = 0;
    let completed = 0;

    processes = processes.map(p => ({ ...p, remaining: p.burst }));

    while (completed < processes.length) {
        const ready = processes.filter(p => p.arrival <= currentTime && p.remaining > 0);
        if (ready.length === 0) {
            const unfinished = processes.filter(p => p.remaining > 0);
            if (unfinished.length > 0) {
                const nextArrival = Math.min(...unfinished.map(p => p.arrival));
                if (currentTime < nextArrival) {
                    if (currentPid !== 'Idle') {
                        if (currentPid !== null) {
                            schedule.push({ pid: currentPid, start: startTime, end: currentTime });
                        }
                        currentPid = 'Idle';
                        startTime = currentTime;
                    }
                    currentTime = nextArrival;
                    continue;
                }
            } else {
                break;
            }
        }

        ready.sort((a, b) => a.priority - b.priority || a.arrival - b.arrival);
        const proc = ready[0];

        if (currentPid !== proc.pid) {
            if (currentPid !== null) {
                schedule.push({ pid: currentPid, start: startTime, end: currentTime });
            }
            currentPid = proc.pid;
            startTime = currentTime;
        }

        proc.remaining--;
        currentTime++;

        if (proc.remaining === 0) {
            proc.ct = currentTime;
            proc.tat = proc.ct - proc.arrival;
            proc.wt = proc.tat - proc.burst;
            completedProcesses.push(proc);
            completed++;
        }
    }

    if (currentPid !== null) {
        schedule.push({ pid: currentPid, start: startTime, end: currentTime });
    }

    return schedule;
}

// ============= Periodic Scheduling Algorithms =============

function periodicScheduling(tasks, algorithm, simTime, completedJobs) {
    const schedule = [];
    let currentTime = 0;
    let jobs = [];
    let taskNextRelease = tasks.map(task => task.arrival);
    let currentPid = null;
    let startTime = 0;

    if (algorithm === 'rms') {
        tasks.sort((a, b) => a.period - b.period);
        tasks.forEach((task, index) => {
            task.priority = index;
        });
    }

    while (currentTime < simTime) {
        for (let i = 0; i < tasks.length; i++) {
            const task = tasks[i];
            if (task.period > 0 && currentTime === taskNextRelease[i]) {
                jobs.push({
                    tid: task.pid,
                    release: currentTime,
                    deadline: currentTime + task.period,
                    remaining: task.burst,
                    priority: task.priority || 0
                });
                taskNextRelease[i] += task.period;
                if (taskNextRelease[i] > simTime) taskNextRelease[i] = Infinity;
            }
        }

        if (jobs.length === 0) {
            let nextRelease = Math.min(...taskNextRelease.filter(t => t < Infinity));
            if (nextRelease === Infinity || nextRelease > simTime) {
                if (currentPid !== null) {
                    schedule.push({ pid: currentPid, start: startTime, end: currentTime });
                }
                break;
            }
            if (currentTime < nextRelease) {
                if (currentPid !== null) {
                    schedule.push({ pid: currentPid, start: startTime, end: currentTime });
                }
                currentPid = 'Idle';
                startTime = currentTime;
                currentTime = Math.min(nextRelease, simTime);
                if (currentPid === 'Idle' && currentTime > startTime) {
                    schedule.push({ pid: 'Idle', start: startTime, end: currentTime });
                    currentPid = null;
                }
            }
            continue;
        }

        if (algorithm === 'edf') {
            jobs.sort((a, b) => a.deadline - b.deadline || a.release - b.release);
        } else if (algorithm === 'rms') {
            jobs.sort((a, b) => a.priority - b.priority || a.release - b.release);
        }

        const job = jobs[0];

        if (currentPid !== job.tid) {
            if (currentPid !== null) {
                schedule.push({ pid: currentPid, start: startTime, end: currentTime });
            }
            currentPid = job.tid;
            startTime = currentTime;
        }

        job.remaining--;
        currentTime++;

        if (job.remaining === 0) {
            job.ct = currentTime;
            job.response = job.ct - job.release;
            job.missed = job.ct > job.deadline;
            completedJobs.push(job);
            jobs.splice(0, 1);
        }
    }

    if (currentPid !== null) {
        schedule.push({ pid: currentPid, start: startTime, end: currentTime });
    }

    jobs.forEach(job => {
        job.ct = 'Unfinished';
        job.response = 'N/A';
        job.missed = job.deadline <= simTime;
        completedJobs.push(job);
    });

    return schedule;
}

// ============= Display Functions =============

function displayGanttChart(schedule) {
    const ganttChart = document.getElementById('ganttChart');
    const ganttLabels = document.getElementById('ganttLabels');
    ganttChart.innerHTML = '';
    ganttLabels.innerHTML = '';

    if (schedule.length === 0) {
        ganttChart.innerHTML = '<div style="padding: 40px; text-align: center; color: var(--text-secondary);">No schedule to display</div>';
        return;
    }

    let totalTime = schedule[schedule.length - 1].end;
    const widthPerUnit = 100 / totalTime;

    // Modern color palette
    const colors = [
        '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b',
        '#10b981', '#06b6d4', '#6366f1', '#ef4444',
        '#14b8a6', '#f97316'
    ];

    let colorMap = {};
    let colorIndex = 0;

    schedule.forEach(item => {
        if (item.pid !== 'Idle' && !colorMap[item.pid]) {
            colorMap[item.pid] = colors[colorIndex % colors.length];
            colorIndex++;
        }
        const bar = document.createElement('div');
        const duration = item.end - item.start;
        bar.classList.add('gantt-bar');
        bar.style.width = `${duration * widthPerUnit}%`;
        bar.style.backgroundColor = item.pid === 'Idle' ? '#333' : colorMap[item.pid];
        bar.textContent = item.pid === 'Idle' ? '⏸' : item.pid;
        bar.title = `${item.pid}: ${item.start} - ${item.end} (Duration: ${duration})`;
        ganttChart.appendChild(bar);
    });

    // Add time labels
    const step = totalTime > 30 ? Math.ceil(totalTime / 20) : 1;
    for (let t = 0; t <= totalTime; t += step) {
        const label = document.createElement('span');
        label.textContent = t;
        label.style.width = `${widthPerUnit * step}%`;
        label.style.textAlign = 'left';
        label.style.paddingLeft = '2px';
        ganttLabels.appendChild(label);
    }

    if (totalTime % step !== 0) {
        const label = document.createElement('span');
        label.textContent = totalTime;
        label.style.position = 'absolute';
        label.style.right = '0';
        ganttLabels.style.position = 'relative';
        ganttLabels.appendChild(label);
    }
}

function displayResults(completed, isPeriodic) {
    const table = document.getElementById('resultsTable');
    const tableBody = table.querySelector('tbody');
    const tableHead = document.getElementById('tableHeader');
    const averages = document.getElementById('averages');
    tableBody.innerHTML = '';

    if (completed.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px; color: var(--text-secondary);">No results to display</td></tr>';
        return;
    }

    if (isPeriodic) {
        tableHead.innerHTML = `
            <th>Task</th>
            <th>Release</th>
            <th>Deadline</th>
            <th>Completion</th>
            <th>Response Time</th>
            <th>Status</th>
        `;

        completed.sort((a, b) => {
            const tidA = parseInt(a.tid.slice(1));
            const tidB = parseInt(b.tid.slice(1));
            return tidA - tidB || a.release - b.release;
        });

        completed.forEach(job => {
            const row = document.createElement('tr');
            if (job.missed) {
                row.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
            }
            row.innerHTML = `
                <td style="font-weight: 600;">${job.tid}</td>
                <td>${job.release}</td>
                <td>${job.deadline}</td>
                <td>${job.ct}</td>
                <td>${job.response}</td>
                <td style="color: ${job.missed ? '#ef4444' : '#10b981'}; font-weight: 700;">
                    ${job.missed ? '❌ Missed' : '✅ Met'}
                </td>
            `;
            tableBody.appendChild(row);
        });

        const missedCount = completed.filter(j => j.missed).length;
        const totalJobs = completed.length;
        const successRate = totalJobs > 0 ? (((totalJobs - missedCount) / totalJobs) * 100).toFixed(2) : 0;

        averages.innerHTML = `
            <p>Total Jobs <span>${totalJobs}</span></p>
            <p>Missed Deadlines <span style="color: ${missedCount > 0 ? '#ef4444' : '#10b981'};">${missedCount}</span></p>
            <p>Success Rate <span>${successRate}%</span></p>
        `;
    } else {
        tableHead.innerHTML = `
            <th>Process</th>
            <th>Arrival Time</th>
            <th>Burst Time</th>
            <th>Priority</th>
            <th>Completion Time</th>
            <th>Turnaround Time</th>
            <th>Waiting Time</th>
        `;

        completed.sort((a, b) => parseInt(a.pid.slice(1)) - parseInt(b.pid.slice(1)));

        let totalTAT = 0;
        let totalWT = 0;

        completed.forEach(proc => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td style="font-weight: 600;">${proc.pid}</td>
                <td>${proc.arrival}</td>
                <td>${proc.burst}</td>
                <td>${proc.priority}</td>
                <td>${proc.ct}</td>
                <td>${proc.tat}</td>
                <td>${proc.wt}</td>
            `;
            tableBody.appendChild(row);
            totalTAT += proc.tat;
            totalWT += proc.wt;
        });

        const numProcesses = completed.length;
        const avgTAT = numProcesses > 0 ? (totalTAT / numProcesses).toFixed(2) : 0;
        const avgWT = numProcesses > 0 ? (totalWT / numProcesses).toFixed(2) : 0;

        averages.innerHTML = `
            <p>Average Turnaround Time <span>${avgTAT}</span></p>
            <p>Average Waiting Time <span>${avgWT}</span></p>
        `;
    }
}

// ============= Page Load Animations =============

document.addEventListener('DOMContentLoaded', () => {
    // Animate hero header on load
    const heroHeader = document.querySelector('.hero-header');
    if (heroHeader) {
        heroHeader.style.animation = 'fadeInUp 0.8s ease';
    }

    // Add smooth scroll behavior
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Console welcome message
    console.log('%c⚙️ CPU Scheduling Simulator', 'font-size: 20px; font-weight: bold; color: #0070f3;');
    console.log('%cWelcome! Ready to explore scheduling algorithms.', 'font-size: 14px; color: #a0a0a0;');
});
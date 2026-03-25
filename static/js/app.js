const API_URL = '/api/employees';
let currentEditId = null;
let allEmployees = [];

// Load employees when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadEmployees();
});

// Handle form submission
document.getElementById('employeeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const employee = {
        firstName: document.getElementById('firstName').value.trim(),
        lastName: document.getElementById('lastName').value.trim(),
        email: document.getElementById('email').value.trim(),
        department: document.getElementById('department').value.trim(),
        salary: parseFloat(document.getElementById('salary').value)
    };
    
    // Validate required fields
    if (!employee.firstName) {
        showMessage('First name is required', 'error');
        return;
    }
    if (!employee.lastName) {
        showMessage('Last name is required', 'error');
        return;
    }
    if (!employee.email) {
        showMessage('Email is required', 'error');
        return;
    }
    if (!employee.department) {
        showMessage('Department is required', 'error');
        return;
    }
    if (isNaN(employee.salary) || employee.salary <= 0) {
        showMessage('Salary must be greater than 0', 'error');
        return;
    }
    
    if (currentEditId) {
        await updateEmployee(currentEditId, employee);
    } else {
        await createEmployee(employee);
    }
});

// Enhanced email validation function
function validateEmailComprehensive(email) {
    const basicRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
    if (!basicRegex.test(email)) {
        return { 
            valid: false, 
            message: 'Please enter a valid email address (e.g., name@domain.com)' 
        };
    }
    
    const [localPart, domain] = email.split('@');
    const domainLower = domain.toLowerCase();
    
    const domainChecks = {
        'gmail.com': {
            typos: ['gmai.com', 'gamil.com', 'gmial.com', 'gmaiil.com', 'gmail.co', 'gmail.cm', 'gmal.com'],
            message: 'Did you mean gmail.com?'
        },
        'yahoo.com': {
            typos: ['yaho.com', 'yahooo.com', 'yahho.com', 'yhoo.com', 'yahoo.co', 'yahoo.cm'],
            message: 'Did you mean yahoo.com?'
        },
        'hotmail.com': {
            typos: ['hotmal.com', 'hotmail.co', 'hotmail.cm', 'hotmai.com', 'hotmil.com'],
            message: 'Did you mean hotmail.com?'
        },
        'outlook.com': {
            typos: ['outlok.com', 'outllok.com', 'outook.com', 'outlook.co'],
            message: 'Did you mean outlook.com?'
        }
    };
    
    for (const [correctDomain, data] of Object.entries(domainChecks)) {
        if (data.typos.includes(domainLower)) {
            return {
                valid: false,
                message: data.message,
                suggestion: `${localPart}@${correctDomain}`
            };
        }
    }
    
    if (domainLower.includes('gmail') && domainLower !== 'gmail.com') {
        if (domainLower === 'gmaiil.com') {
            return {
                valid: false,
                message: 'Did you mean gmail.com? You have an extra "i" in "gmaiil"',
                suggestion: `${localPart}@gmail.com`
            };
        } else if (domainLower === 'gmial.com') {
            return {
                valid: false,
                message: 'Did you mean gmail.com? You swapped "i" and "a" in "gmial"',
                suggestion: `${localPart}@gmail.com`
            };
        } else if (domainLower === 'gamil.com') {
            return {
                valid: false,
                message: 'Did you mean gmail.com? You have "gamil" instead of "gmail"',
                suggestion: `${localPart}@gmail.com`
            };
        }
    }
    
    if (!domainLower.includes('.')) {
        return {
            valid: false,
            message: `Email domain "${domain}" is missing a dot (e.g., domain.com)`
        };
    }
    
    return { valid: true, message: '' };
}

async function createEmployee(employee) {
    // Email validation
    const emailValidation = validateEmailComprehensive(employee.email);
    
    if (!emailValidation.valid) {
        if (emailValidation.suggestion) {
            const confirmFix = confirm(
                `${emailValidation.message}\n\nWould you like to use ${emailValidation.suggestion} instead?`
            );
            if (confirmFix) {
                employee.email = emailValidation.suggestion;
                document.getElementById('email').value = employee.email;
                return createEmployee(employee);
            } else {
                showMessage(emailValidation.message, 'error');
                return;
            }
        } else {
            showMessage(emailValidation.message, 'error');
            return;
        }
    }
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(employee)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('Employee added successfully!', 'success');
            resetForm();
            loadEmployees();
        } else {
            // Handle different error formats
            let errorMessage = '';
            if (data.error) {
                if (typeof data.error === 'object') {
                    // Handle field-specific errors
                    errorMessage = Object.values(data.error).flat().join(', ');
                } else {
                    errorMessage = data.error;
                }
            } else if (data.message) {
                errorMessage = data.message;
            } else if (data.details) {
                errorMessage = data.details;
            } else {
                errorMessage = JSON.stringify(data);
            }
            
            // Handle duplicate email error
            if (errorMessage.toLowerCase().includes('unique') || errorMessage.toLowerCase().includes('duplicate')) {
                showMessage('This email address is already registered. Please use a different email.', 'error');
            } else {
                showMessage(`Error: ${errorMessage}`, 'error');
            }
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage('Network error. Please check if the server is running.', 'error');
    }
}

async function updateEmployee(id, employee) {
    // Email validation
    const emailValidation = validateEmailComprehensive(employee.email);
    
    if (!emailValidation.valid) {
        if (emailValidation.suggestion) {
            const confirmFix = confirm(
                `${emailValidation.message}\n\nWould you like to use ${emailValidation.suggestion} instead?`
            );
            if (confirmFix) {
                employee.email = emailValidation.suggestion;
                document.getElementById('email').value = employee.email;
                return updateEmployee(id, employee);
            } else {
                showMessage(emailValidation.message, 'error');
                return;
            }
        } else {
            showMessage(emailValidation.message, 'error');
            return;
        }
    }
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(employee)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('Employee updated successfully!', 'success');
            resetForm();
            loadEmployees();
        } else {
            let errorMessage = '';
            if (data.error) {
                if (typeof data.error === 'object') {
                    errorMessage = Object.values(data.error).flat().join(', ');
                } else {
                    errorMessage = data.error;
                }
            } else if (data.message) {
                errorMessage = data.message;
            } else if (data.details) {
                errorMessage = data.details;
            } else {
                errorMessage = JSON.stringify(data);
            }
            
            if (errorMessage.toLowerCase().includes('unique') || errorMessage.toLowerCase().includes('duplicate')) {
                showMessage('This email address is already registered. Please use a different email.', 'error');
            } else {
                showMessage(`Error: ${errorMessage}`, 'error');
            }
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage('Network error. Please check if the server is running.', 'error');
    }
}

async function loadEmployees() {
    try {
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        allEmployees = await response.json();
        displayEmployees(allEmployees);
        updateStats(allEmployees);
    } catch (error) {
        console.error('Error loading employees:', error);
        const tbody = document.getElementById('employeesTableBody');
        tbody.innerHTML = '<tr><td colspan="6" class="loading">Error loading employees. Please check if the server is running.</td></tr>';
        showMessage('Failed to load employees. Make sure the server is running.', 'error');
    }
}

function updateStats(employees) {
    const statsSection = document.getElementById('statsSection');
    if (!employees || employees.length === 0) {
        statsSection.style.display = 'none';
        return;
    }
    
    statsSection.style.display = 'flex';
    document.getElementById('totalEmployees').textContent = employees.length;
    
    const uniqueDepartments = new Set(employees.map(emp => emp.department));
    document.getElementById('totalDepartments').textContent = uniqueDepartments.size;
    
    const totalSalary = employees.reduce((sum, emp) => sum + emp.salary, 0);
    const avgSalary = totalSalary / employees.length;
    document.getElementById('avgSalary').textContent = `KSH ${avgSalary.toFixed(2)}`;
}

function displayEmployees(employees) {
    const tbody = document.getElementById('employeesTableBody');
    
    if (!employees || employees.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="loading">No employees found</td></tr>';
        return;
    }
    
    tbody.innerHTML = '';
    
    employees.forEach(emp => {
        const row = tbody.insertRow();
        row.insertCell(0).textContent = emp.id;
        row.insertCell(1).textContent = `${emp.firstName} ${emp.lastName}`;
        row.insertCell(2).textContent = emp.email;
        row.insertCell(3).textContent = emp.department;
        row.insertCell(4).textContent = `KSH ${emp.salary.toFixed(2)}`;
        
        const actionsCell = row.insertCell(5);
        actionsCell.className = 'action-buttons';
        
        const viewBtn = document.createElement('button');
        viewBtn.textContent = 'View';
        viewBtn.className = 'view-btn';
        viewBtn.onclick = () => viewEmployee(emp);
        
        const editBtn = document.createElement('button');
        editBtn.textContent = 'Edit';
        editBtn.className = 'edit-btn';
        editBtn.onclick = () => editEmployee(emp);
        
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Delete';
        deleteBtn.className = 'delete-btn';
        deleteBtn.onclick = () => deleteEmployee(emp.id);
        
        actionsCell.appendChild(viewBtn);
        actionsCell.appendChild(editBtn);
        actionsCell.appendChild(deleteBtn);
    });
}

function viewEmployee(employee) {
    const detailsDiv = document.getElementById('employeeDetails');
    detailsDiv.innerHTML = `
        <div class="detail-row">
            <span class="detail-label">ID:</span>
            <span class="detail-value">${employee.id}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">First Name:</span>
            <span class="detail-value">${employee.firstName}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Last Name:</span>
            <span class="detail-value">${employee.lastName}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Full Name:</span>
            <span class="detail-value">${employee.firstName} ${employee.lastName}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Email:</span>
            <span class="detail-value">${employee.email}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Department:</span>
            <span class="detail-value">${employee.department}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Salary:</span>
            <span class="detail-value">KSH ${employee.salary.toFixed(2)}</span>
        </div>
    `;
    document.getElementById('viewModal').style.display = 'block';
}

function closeModal() {
    document.getElementById('viewModal').style.display = 'none';
}

async function deleteEmployee(id) {
    if (confirm('Are you sure you want to delete this employee?')) {
        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                showMessage('Employee deleted successfully!', 'success');
                loadEmployees();
            } else {
                const data = await response.json();
                showMessage(`Error: ${data.message || 'Failed to delete employee'}`, 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showMessage('Network error. Please check if the server is running.', 'error');
        }
    }
}

function editEmployee(employee) {
    currentEditId = employee.id;
    document.getElementById('firstName').value = employee.firstName;
    document.getElementById('lastName').value = employee.lastName;
    document.getElementById('email').value = employee.email;
    document.getElementById('department').value = employee.department;
    document.getElementById('salary').value = employee.salary;
    
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.textContent = 'Update Employee';
    submitBtn.style.background = '#10b981';
    
    const cancelBtn = document.getElementById('cancelBtn');
    cancelBtn.style.display = 'inline-block';
    
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
}

function resetForm() {
    currentEditId = null;
    document.getElementById('employeeForm').reset();
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.textContent = 'Add Employee';
    submitBtn.style.background = '#667eea';
    
    const cancelBtn = document.getElementById('cancelBtn');
    cancelBtn.style.display = 'none';
}

function searchEmployees() {
    const searchType = document.getElementById('searchType').value;
    const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
    
    if (!searchTerm) {
        showMessage('Please enter a search term', 'error');
        return;
    }
    
    let filteredEmployees = [];
    
    switch(searchType) {
        case 'name':
            filteredEmployees = allEmployees.filter(emp => 
                `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchTerm)
            );
            break;
        case 'id':
            filteredEmployees = allEmployees.filter(emp => 
                emp.id.toString() === searchTerm
            );
            break;
        case 'email':
            filteredEmployees = allEmployees.filter(emp => 
                emp.email.toLowerCase().includes(searchTerm)
            );
            break;
        case 'department':
            filteredEmployees = allEmployees.filter(emp => 
                emp.department.toLowerCase().includes(searchTerm)
            );
            break;
    }
    
    if (filteredEmployees.length === 0) {
        showMessage('No employees found matching your search', 'error');
    } else {
        showMessage(`Found ${filteredEmployees.length} employee(s)`, 'success');
    }
    
    displayEmployees(filteredEmployees);
}

function showMessage(msg, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = msg;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';
    
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 4000);
}

window.onclick = function(event) {
    const modal = document.getElementById('viewModal');
    if (event.target == modal) {
        closeModal();
    }
}

const state = {
    patients: [],
    doctors: [],
    appointments: [],
    systemUsers: []
};


const loginView = document.getElementById('login-view');
const appWrapper = document.getElementById('app-wrapper');
const views = document.querySelectorAll('.app-view');
const navLinks = document.querySelectorAll('.nav-item[data-target]');
const currentViewTitle = document.getElementById('current-view-title');

const loginForm = document.getElementById('login-form');
const logoutBtn = document.getElementById('btn-logout');

const btnOpenUserModal = document.getElementById('btn-open-user-modal');
const adminModal = document.getElementById('admin-modal');
const btnCloseModal = document.getElementById('btn-close-modal');
const adminUserForm = document.getElementById('admin-user-form');

const patientForm = document.getElementById('patient-form');
const patientsTableBody = document.querySelector('#patients-table tbody');
const patientsEmptyState = document.getElementById('patients-empty-state');

const doctorForm = document.getElementById('doctor-form');
const doctorsTableBody = document.querySelector('#doctors-table tbody');
const doctorsEmptyState = document.getElementById('doctors-empty-state');

const appointmentForm = document.getElementById('appointment-form');
const appointmentsTableBody = document.querySelector('#appointments-table tbody');
const appointmentsEmptyState = document.getElementById('appointments-empty-state');
const appointmentPatientInput = document.getElementById('appointment-patient');
const patientSearchInput = document.getElementById('patient-search-input');
const appointmentDoctorInput = document.getElementById('appointment-doctor');
const doctorSearchInput = document.getElementById('doctor-search-input');
const searchAppointmentsInput = document.getElementById('search-appointments');

const customPatientSelect = document.getElementById('custom-patient-select');
const appointmentPatientDisplay = document.getElementById('appointment-patient-display');
const appointmentPatientText = document.getElementById('appointment-patient-text');
const customPatientDropdown = document.getElementById('custom-patient-dropdown');
const appointmentPatientList = document.getElementById('appointment-patient-list');

const customDoctorSelect = document.getElementById('custom-doctor-select');
const appointmentDoctorDisplay = document.getElementById('appointment-doctor-display');
const appointmentDoctorText = document.getElementById('appointment-doctor-text');
const customDoctorDropdown = document.getElementById('custom-doctor-dropdown');
const appointmentDoctorList = document.getElementById('appointment-doctor-list');

const totalPatientsCount = document.getElementById('total-patients-count');
const totalAppointmentsCount = document.getElementById('total-appointments-count');

const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');


function showToast(message) {
    toastMessage.textContent = message;
    toast.classList.remove('hidden');
    void toast.offsetWidth;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.classList.add('hidden'), 400); 
    }, 3000);
}

function generateId() {
    return Math.random().toString(36).substr(2, 6).toUpperCase();
}


navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('data-target');
        
        navLinks.forEach(nav => nav.classList.remove('active'));
        link.classList.add('active');

        currentViewTitle.textContent = link.querySelector('span').textContent;

        views.forEach(view => {
            if(view.id === targetId) {
                view.classList.remove('hidden');
                setTimeout(() => view.classList.add('active'), 50); // slight delay for transition
            } else {
                view.classList.remove('active');
                setTimeout(() => view.classList.add('hidden'), 400); // hide after transition
            }
        });
    });
});


loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loginView.classList.remove('active');
    setTimeout(() => {
        loginView.classList.add('hidden');
        appWrapper.classList.remove('hidden');
        setTimeout(() => {
            appWrapper.classList.add('active');
            updateDashboard(); 
            showToast('¡Sesión iniciada correctamente!');
        }, 50);
    }, 400);
});

logoutBtn.addEventListener('click', (e) => {
    e.preventDefault();
    appWrapper.classList.remove('active');
    setTimeout(() => {
        appWrapper.classList.add('hidden');
        loginView.classList.remove('hidden');
        setTimeout(() => loginView.classList.add('active'), 50);
    }, 400);
});


function updateDashboard() {
    animateValue(totalPatientsCount, parseInt(totalPatientsCount.textContent), state.patients.length, 500);
    animateValue(totalAppointmentsCount, parseInt(totalAppointmentsCount.textContent), state.appointments.length, 500);
}

function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}



function renderPatients() {
    patientsTableBody.innerHTML = '';
    
    if (state.patients.length === 0) {
        patientsEmptyState.style.display = 'block';
    } else {
        patientsEmptyState.style.display = 'none';
        
        state.patients.forEach(patient => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><strong>#${patient.id}</strong></td>
                <td>${patient.dni}</td>
                <td>${patient.name}</td>
                <td>${patient.age} años</td>
                <td>${patient.sex}</td>
                <td>${patient.phone}</td>
            `;
            patientsTableBody.appendChild(row);
        });
    }
    
    updatePatientSelect();
}

function renderDoctors() {
    doctorsTableBody.innerHTML = '';
    
    if (state.doctors.length === 0) {
        doctorsEmptyState.style.display = 'block';
    } else {
        doctorsEmptyState.style.display = 'none';
        
        state.doctors.forEach(doctor => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><strong>#${doctor.id}</strong></td>
                <td>${doctor.dni}</td>
                <td>${doctor.name}</td>
                <td><span class="status-badge" style="background: rgba(255,255,255,0.1); color: #fff;">${doctor.specialization}</span></td>
                <td>${doctor.age} años</td>
                <td>${doctor.sex}</td>
                <td>${doctor.phone}</td>
            `;
            doctorsTableBody.appendChild(row);
        });
    }
    
    updateDoctorSelect();
}

function updatePatientSelect(filterTerm = '') {
    appointmentPatientList.innerHTML = '';
    const termLower = filterTerm.toLowerCase();
    let hasResults = false;
    
    state.patients.forEach(patient => {
        if (patient.name.toLowerCase().includes(termLower) || patient.dni.toLowerCase().includes(termLower)) {
            hasResults = true;
            const li = document.createElement('li');
            li.textContent = patient.name + ' (' + patient.dni + ')';
            
            li.addEventListener('click', () => {
                appointmentPatientInput.value = patient.id;
                appointmentPatientText.textContent = li.textContent;
                closeCustomSelect();
            });
            
            appointmentPatientList.appendChild(li);
        }
    });

    if (!hasResults && state.patients.length > 0) {
        appointmentPatientList.innerHTML = '<li class="empty-opt">Sin coincidencias</li>';
    } else if (state.patients.length === 0) {
        appointmentPatientList.innerHTML = '<li class="empty-opt">No hay pacientes registrados</li>';
    }
}

function updateDoctorSelect(filterTerm = '') {
    appointmentDoctorList.innerHTML = '';
    const termLower = filterTerm.toLowerCase();
    let hasResults = false;
    
    state.doctors.forEach(doctor => {
        if (doctor.name.toLowerCase().includes(termLower) || doctor.dni.toLowerCase().includes(termLower)) {
            hasResults = true;
            const li = document.createElement('li');
            li.textContent = doctor.name + ' (' + doctor.dni + ')';
            
            li.addEventListener('click', () => {
                appointmentDoctorInput.value = doctor.id;
                appointmentDoctorText.textContent = li.textContent;
                closeCustomDoctorSelect();
            });
            
            appointmentDoctorList.appendChild(li);
        }
    });

    if (!hasResults && state.doctors.length > 0) {
        appointmentDoctorList.innerHTML = '<li class="empty-opt">Sin coincidencias</li>';
    } else if (state.doctors.length === 0) {
        appointmentDoctorList.innerHTML = '<li class="empty-opt">No hay médicos registrados</li>';
    }
}


function toggleCustomSelect() {
    customPatientDropdown.classList.toggle('hidden');
    appointmentPatientDisplay.classList.toggle('open');
    if (!customPatientDropdown.classList.contains('hidden')) {
        patientSearchInput.focus();
    }
}

function closeCustomSelect() {
    customPatientDropdown.classList.add('hidden');
    appointmentPatientDisplay.classList.remove('open');
    patientSearchInput.value = '';
    updatePatientSelect();
}


function toggleCustomDoctorSelect() {
    customDoctorDropdown.classList.toggle('hidden');
    appointmentDoctorDisplay.classList.toggle('open');
    if (!customDoctorDropdown.classList.contains('hidden')) {
        doctorSearchInput.focus();
    }
}

function closeCustomDoctorSelect() {
    customDoctorDropdown.classList.add('hidden');
    appointmentDoctorDisplay.classList.remove('open');
    doctorSearchInput.value = '';
    updateDoctorSelect();
}

patientForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const nameInput = document.getElementById('patient-name');
    const dniInput = document.getElementById('patient-dni');
    const ageInput = document.getElementById('patient-age');
    const sexInput = document.getElementById('patient-sex');
    const phoneInput = document.getElementById('patient-phone');
    
    const newPatient = {
        id: generateId(),
        name: nameInput.value.trim(),
        dni: dniInput.value.trim(),
        age: ageInput.value.trim(),
        sex: sexInput.value,
        phone: phoneInput.value.trim()
    };
    
    state.patients.push(newPatient);
    
    patientForm.reset();
    
    renderPatients();
    updateDashboard();
    
    showToast('Paciente registrado exitosamente');
});

doctorForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const nameInput = document.getElementById('doctor-name');
    const dniInput = document.getElementById('doctor-dni');
    const specialtyInput = document.getElementById('doctor-specialty');
    const ageInput = document.getElementById('doctor-age');
    const sexInput = document.getElementById('doctor-sex');
    const phoneInput = document.getElementById('doctor-phone');
    
    const newDoctor = {
        id: generateId(),
        name: nameInput.value.trim(),
        dni: dniInput.value.trim(),
        specialization: specialtyInput.value.trim(),
        age: ageInput.value.trim(),
        sex: sexInput.value,
        phone: phoneInput.value.trim()
    };
    
    state.doctors.push(newDoctor);
    
    doctorForm.reset();
    
    renderDoctors();
    
    showToast('Médico registrado exitosamente');
});

function renderAppointments(searchTerm = '') {
    appointmentsTableBody.innerHTML = '';
    
    
    const termLower = searchTerm.toLowerCase();
    const filteredAppointments = state.appointments.filter(appointment => {
        const patient = state.patients.find(p => p.id === appointment.patientId);
        const patientName = patient ? patient.name.toLowerCase() : 'desconocido';
        return patientName.includes(termLower);
    });
    
    if (filteredAppointments.length === 0) {
        appointmentsEmptyState.style.display = 'block';
        if (state.appointments.length > 0) {
            appointmentsEmptyState.querySelector('p').textContent = 'No hay citas que coincidan con la búsqueda.';
        } else {
            appointmentsEmptyState.querySelector('p').textContent = 'No hay citas registradas.';
        }
    } else {
        appointmentsEmptyState.style.display = 'none';
        
        filteredAppointments.forEach(appointment => {
            const patient = state.patients.find(p => p.id === appointment.patientId);
            const patientName = patient ? patient.name : 'Desconocido';
            
            const doctor = state.doctors.find(d => d.id === appointment.doctorId);
            const doctorName = doctor ? doctor.name : 'Desconocido';
            
            const dateObj = new Date(appointment.date);
            const formattedDate = dateObj.toLocaleString('es-ES', { 
                dateStyle: 'medium', 
                timeStyle: 'short' 
            });

            const row = document.createElement('tr');
            row.innerHTML = `
                <td><strong>#${appointment.id}</strong></td>
                <td>${patientName}</td>
                <td>${doctorName}</td>
                <td>${formattedDate}</td>
                <td><span class="status-badge">Programada</span></td>
            `;
            appointmentsTableBody.appendChild(row);
        });
    }
}

appointmentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const patientIdInput = document.getElementById('appointment-patient');
    const doctorIdInput = document.getElementById('appointment-doctor');
    const dateInput = document.getElementById('appointment-date');
    
    const newAppointment = {
        id: generateId(),
        patientId: patientIdInput.value,
        doctorId: doctorIdInput.value,
        date: dateInput.value
    };
    
    state.appointments.push(newAppointment);
    
    appointmentForm.reset();
    appointmentPatientText.textContent = 'Seleccione un paciente...';
    appointmentDoctorText.textContent = 'Seleccione un doctor...';
    
    renderAppointments();
    updateDashboard();
    
    showToast('Cita programada exitosamente');
});

searchAppointmentsInput.addEventListener('input', (e) => {
    renderAppointments(e.target.value);
});

if (appointmentPatientDisplay) {
    appointmentPatientDisplay.addEventListener('click', toggleCustomSelect);
}

if (patientSearchInput) {
    patientSearchInput.addEventListener('input', (e) => {
        updatePatientSelect(e.target.value);
    });
}

if (appointmentDoctorDisplay) {
    appointmentDoctorDisplay.addEventListener('click', toggleCustomDoctorSelect);
}

if (doctorSearchInput) {
    doctorSearchInput.addEventListener('input', (e) => {
        updateDoctorSelect(e.target.value);
    });
}

document.addEventListener('click', (e) => {
    if (customPatientSelect && !customPatientSelect.contains(e.target)) {
        closeCustomSelect();
    }
    if (customDoctorSelect && !customDoctorSelect.contains(e.target)) {
        closeCustomDoctorSelect();
    }
});

if (btnOpenUserModal) {
    btnOpenUserModal.addEventListener('click', (e) => {
        e.preventDefault();
        adminModal.classList.remove('hidden');
        setTimeout(() => adminModal.classList.add('show'), 10);
    });
}

function closeAdminModal() {
    adminModal.classList.remove('show');
    setTimeout(() => adminModal.classList.add('hidden'), 300);
}

if (btnCloseModal) {
    btnCloseModal.addEventListener('click', closeAdminModal);
}

if (adminUserForm) {
    adminUserForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const newUser = {
            id: generateId(),
            name: document.getElementById('admin-name').value.trim(),
            dni: document.getElementById('admin-dni').value.trim(),
            birthdate: document.getElementById('admin-birthdate').value,
            sex: document.getElementById('admin-sex').value,
            role: document.getElementById('admin-role').value.trim(),
            phone: document.getElementById('admin-phone').value.trim()
        };
        
        state.systemUsers.push(newUser);
        adminUserForm.reset();
        closeAdminModal();
        showToast('Usuario Admin creado exitosamente');
    });
}


renderPatients();
renderDoctors();
renderAppointments();

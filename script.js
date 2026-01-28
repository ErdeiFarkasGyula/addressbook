const button = document.getElementById('submit');
let editingIndex = null;

function getContacts() {
    const data = localStorage.getItem('contacts');
    return data ? JSON.parse(data) : [];
}

function saveContacts(contacts) {
    localStorage.setItem('contacts', JSON.stringify(contacts));
}

function getGroups() {
    const data = localStorage.getItem('groups');
    return data ? JSON.parse(data) : [];
}

function saveGroups(groups) {
    localStorage.setItem('groups', JSON.stringify(groups));
}

function StorePerson() {
    const firstnameInput = document.getElementById('firstName');
    const lastnameInput = document.getElementById('lastName');
    const homePhoneInput = document.getElementById('homePhone');
    const mobilePhoneInput = document.getElementById('mobilePhone');
    const emailInput = document.getElementById('email');
    const addressInput = document.getElementById('address');
    const birthDateInput = document.getElementById('birthDate');
    const notesInput = document.getElementById('notes');
    const groupInputs = document.querySelectorAll('input[name="groups"]:checked');
    const groups = Array.from(groupInputs).map(g => g.value);

    const person = {
        firstName: firstnameInput.value,
        lastName: lastnameInput.value,
        phone: {
            home: homePhoneInput.value,
            mobile: mobilePhoneInput.value
        },
        email: emailInput.value,
        address: addressInput.value,
        birthDate: birthDateInput.value,
        notes: notesInput.value,
        groups: groups
    };

    const contacts = getContacts();
    if (editingIndex !== null) {
        contacts[editingIndex] = person;
        editingIndex = null;
        document.getElementById('submit').textContent = 'Hozzáadás';
    } else {
        contacts.push(person);
    }
    saveContacts(contacts);
    console.log('Person stored:', person);
}

function LoadPerson() {
    const storedPerson = localStorage.getItem('person');
    if (storedPerson) {
        const person = JSON.parse(storedPerson);
        console.log('Loaded person:', person);
    }
}
function fillTable() {
    const contacts = getContacts();
    const tbody = document.getElementById('personTableBody');
    tbody.innerHTML = '';
    contacts.forEach((person, idx) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${person.lastName}</td>
            <td>${person.firstName}</td>
            <td>${person.phone.home}</td>
            <td>${person.phone.mobile}</td>
            <td>${person.email}</td>
            <td>${person.address}</td>
            <td>${person.birthDate}</td>
            <td>${person.notes}</td>
            <td>${(person.groups || []).join(', ')}</td>
            <td>
                <button onclick="editContact(${idx})">✏️</button>
                <button onclick="deleteContact(${idx})">🗑️</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function deleteContact(index) {
    const contacts = getContacts();
    contacts.splice(index, 1);
    saveContacts(contacts);
    fillTable();
}

function editContact(index) {
    const contacts = getContacts();
    const person = contacts[index];
    document.getElementById('firstName').value = person.firstName;
    document.getElementById('lastName').value = person.lastName;
    document.getElementById('homePhone').value = person.phone.home;
    document.getElementById('mobilePhone').value = person.phone.mobile;
    document.getElementById('email').value = person.email;
    document.getElementById('address').value = person.address;
    document.getElementById('birthDate').value = person.birthDate;
    document.getElementById('notes').value = person.notes;
    const groupInputs = document.querySelectorAll('input[name="groups"]');
    groupInputs.forEach(input => {
        input.checked = (person.groups || []).includes(input.value);
    });
    editingIndex = index;
    document.getElementById('submit').textContent = 'Mentés';
}

window.addEventListener('DOMContentLoaded', function() {
    fillTable();
    renderGroupCheckboxes();
    renderGroupList();

    document.getElementById('contactForm').addEventListener('submit', function(e) {
        e.preventDefault();
        StorePerson();
        fillTable();
        this.reset();
        renderGroupCheckboxes();
    });

    document.getElementById('groupForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('groupName').value.trim();
        const desc = document.getElementById('groupDesc').value.trim();
        if (!name) return;
        const groups = getGroups();
        groups.push({ name, desc });
        saveGroups(groups);
        renderGroupCheckboxes();
        renderGroupList();
        this.reset();
    });
});

function renderGroupCheckboxes() {
    const groups = getGroups();
    const container = document.getElementById('groupCheckboxes');
    container.innerHTML = '';
    groups.forEach(group => {
        const id = 'group_' + group.name.replace(/\s+/g, '_');
        const label = document.createElement('label');
        label.innerHTML = `<input type="checkbox" name="groups" value="${group.name}" id="${id}"> ${group.name}`;
        container.appendChild(label);
        container.appendChild(document.createElement('br'));
    });
}

function renderGroupList() {
    const groups = getGroups();
    const ul = document.getElementById('groupList');
    ul.innerHTML = '';
    groups.forEach((group, idx) => {
        const li = document.createElement('li');
        li.textContent = group.name + (group.desc ? ` – ${group.desc}` : '');
        const delBtn = document.createElement('button');
        delBtn.textContent = '🗑️';
        delBtn.onclick = function() {
            groups.splice(idx, 1);
            saveGroups(groups);
            renderGroupCheckboxes();
            renderGroupList();
        };
        li.appendChild(delBtn);
        ul.appendChild(li);
    });
}


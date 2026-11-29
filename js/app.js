const map = L.map('map').setView([51.0, 10.0], 5);

L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
        attribution: '&copy; OpenStreetMap contributors'
    }
).addTo(map);

let locations = [];
let markers = [];

async function loadLocations() {
    try {
        const response = await fetch('./locations.json');

        if (!response.ok) {
            throw new Error('Could not load locations');
        }

        locations = await response.json();

        displayLocations(locations);

    } catch (error) {
        console.error(error);
        document.getElementById('location-list')
            .textContent = 'Unable to load locations.';
    }
}

function displayLocations(data) {
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];

    const list = document.getElementById('location-list');
    list.replaceChildren();

    data.forEach(location => {

        const marker = L.marker([
            location.latitude,
            location.longitude
        ]).addTo(map);

        marker.bindPopup(`
            <strong>${escapeHTML(location.name)}</strong>
            <p>${escapeHTML(location.address)}</p>
            <p>${escapeHTML(location.description)}</p>
        `);

        markers.push(marker);

        const item = document.createElement('div');
        item.className = 'location-item';

        const name = document.createElement('strong');
        name.textContent = location.name;

        const address = document.createElement('p');
        address.textContent = location.address;

        item.append(name, address);

        item.addEventListener('click', () => {
            map.setView([
                location.latitude,
                location.longitude
            ], 14);

            marker.openPopup();
        });

        list.appendChild(item);
    });
}

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

document.getElementById('search')
    .addEventListener('input', event => {

        const query = event.target.value.toLowerCase();

        const filtered = locations.filter(location =>
            location.name.toLowerCase().includes(query) ||
            location.address.toLowerCase().includes(query) ||
            location.description.toLowerCase().includes(query)
        );

        displayLocations(filtered);
    });

loadLocations();
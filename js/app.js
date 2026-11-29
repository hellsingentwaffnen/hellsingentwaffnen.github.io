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
    const list = document.getElementById('location-list');

    try {
        const response = await fetch('./locations.json');

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        locations = await response.json();

        displayLocations(locations);

        // Automatically zoom to include all locations.
        if (markers.length > 0) {
            const bounds = L.featureGroup(markers).getBounds();
            map.fitBounds(bounds, { padding: [30, 30] });
        }

    } catch (error) {
        console.error('Unable to load locations:', error);
        list.textContent = 'Unable to load locations.';
    }
}

function displayLocations(data) {
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];

    const list = document.getElementById('location-list');
    list.replaceChildren();

    data.forEach(location => {

        // Create map marker.
        const marker = L.marker([
            location.latitude,
            location.longitude
        ]).addTo(map);

        // Build popup safely using DOM elements.
        const popup = document.createElement('div');

        const title = document.createElement('h3');
        title.textContent = location.title;

        const name = document.createElement('strong');
        name.textContent = location.name;

        const address = document.createElement('p');
        address.textContent = location.address;

        const details = document.createElement('div');

        // HTML was generated and sanitized during the build.
        details.innerHTML = location.contentHtml || '';

        popup.append(title, name, address, details);

        marker.bindPopup(popup);

        markers.push(marker);

        // Create location list entry.
        const item = document.createElement('div');
        item.className = 'location-item';

        // const itemTitle = document.createElement('strong');
        // itemTitle.textContent = location.title;

        const itemName = document.createElement('p');
        itemName.textContent = location.name;

        const itemAddress = document.createElement('small');
        itemAddress.textContent = location.address;

        item.append(itemName, itemAddress);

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

// Search locations.
document.getElementById('search')
    .addEventListener('input', event => {

        const query = event.target.value.toLowerCase();

        const filtered = locations.filter(location => {

            const searchable = [
                location.title,
                location.name,
                location.address,
                location.content
            ].join(' ').toLowerCase();

            return searchable.includes(query);
        });

        displayLocations(filtered);
    });

// Initialize application.
loadLocations();

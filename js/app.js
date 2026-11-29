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
    const list = document.getElementById('list');

    try {
        const response = await fetch('./locations.json');

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        locations = await response.json();

        buildMarkers(locations);
        buildList(locations);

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

function buildMarkers(data) {
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];

    const list = document.getElementById('list');
    list.replaceChildren();

    data.forEach(location => {
        const marker = L.marker([location.latitude, location.longitude]).addTo(map);
        marker.bindPopup(buildDescriptor(location, false));
        marker.addEventListener('mouseover', () => {marker.openPopup();});
        marker.addEventListener('mouseout', () => marker.closePopup());
        marker.addEventListener('click', () => {showDetails(location)});
        markers.push(marker);
    });
}

function buildList(data) {
    const list = document.getElementById('list');
    list.replaceChildren();

    data.forEach(location => {
        const item = buildDescriptor(location, false);

        item.addEventListener('click', () => {
            map.setView([
                location.latitude,
                location.longitude
            ], 14);
            showDetails(location);
        });

        list.appendChild(item);
    });
}

function buildDescriptor(location, long=false) {
    /**
     * Builds a descriptor element for a location. Short version for list and popup, long version for details sidebar.
     */
    const descriptor = document.createElement('div');
    descriptor.classList.add('details');

    const title = document.createElement(long?'h1':'h3');
    title.textContent = location.name;

    const address = document.createElement('p');
    address.textContent = location.address;

    descriptor.append(title, address);

    if (long) {
        const content = document.createElement('div');
        content.innerHTML = location.contentHtml || '';
        descriptor.append(content);
    }
    
    return descriptor;
}

function showDetails(location) {
    const details = document.getElementById('details');
    details.replaceChildren(buildDescriptor(location, true));
    document.getElementById('sidebar').classList.remove('hidden');
}

document.getElementById('close-sidebar').addEventListener('click', () => {
    document.getElementById('sidebar').classList.add('hidden');
});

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

        buildMarkers(filtered);
    });

// Initialize application.
loadLocations();

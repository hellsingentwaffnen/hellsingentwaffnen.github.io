const map = L.map('map').setView([51.0, 10.0], 5);

L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
        attribution: '&copy; OpenStreetMap contributors'
    }
).addTo(map);

let locations = [];
let markers = [];

function hasCoordinates(location) {
    return Number.isFinite(location.latitude) && Number.isFinite(location.longitude);
}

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
        if (hasCoordinates(location)) {
            const marker = L.marker([location.latitude, location.longitude]).addTo(map);
            marker.bindPopup(buildDescriptor(location, false));
            marker.addEventListener('mouseover', () => {marker.openPopup();});
            marker.addEventListener('mouseout', () => marker.closePopup());
            marker.addEventListener('click', () => {showDetails(location)});
            markers.push(marker);
        }

        for (const link of Object.keys(location.links || {})) {
            const target = data.find(other => other.id === link);
            if (target && hasCoordinates(location) && hasCoordinates(target)) {
                drawLine(location, target);
            }
        }
    });
    
    // Automatically zoom to include all locations.
    if (markers.length > 0) {
        const bounds = L.featureGroup(markers).getBounds();
        map.fitBounds(bounds, { padding: [30, 30] });
    }
}

function buildList(data) {
    const list = document.getElementById('list');
    list.replaceChildren();

    data.forEach(location => {
        const item = buildDescriptor(location, false);

        item.addEventListener('click', () => {
            showDetails(location);
            if (hasCoordinates(location)) {
                map.setView([location.latitude, location.longitude], 14);
            }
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

        if (location.links) {
            const seeAlso = document.createElement('h2');
            seeAlso.textContent = 'See also';
            descriptor.append(seeAlso);
            linkList = document.createElement('ul');

            for (const [other, description] of Object.entries(location.links || {})) {
                const listItem = document.createElement('li');
                const target = locations.find(target => target.id === other);

                if (target) {
                    
                    const linkElement = document.createElement('a');
                    linkElement.href = '#';
                    linkElement.textContent = `${target.name}`;
                    linkElement.addEventListener('click', event => {
                        event.preventDefault();
                        showDetails(target);
                        if (hasCoordinates(target)) {
                            map.setView([target.latitude, target.longitude], 14);
                        }
                    });
                    listItem.append(linkElement);
                    listItem.append(document.createTextNode(': ' + description));
                    // listItem.textContent = other + ' (found): ' + description;
                } else {
                    listItem.textContent = other + ': ' + description;
                }
                linkList.append(listItem);
            }
            descriptor.append(linkList);
        }
    }
    
    return descriptor;
}

function drawLine(location1, location2) {
    const line = L.polyline([
        [location1.latitude, location1.longitude],
        [location2.latitude, location2.longitude]
    ], { color: 'red', weight: 2 }).addTo(map);
    markers.push(line);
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
        buildList(filtered);
    });

// Initialize application.
loadLocations();

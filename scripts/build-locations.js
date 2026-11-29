
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { marked } = require('marked');
const sanitizeHtml = require('sanitize-html');

const inputDirectory = path.join(__dirname, '../location');
const outputFile = path.join(__dirname, '../locations.json');

async function buildLocations() {
    if (!fs.existsSync(inputDirectory)) {
        throw new Error('Location directory does not exist.');
    }

    const files = fs.readdirSync(inputDirectory)
        .filter(file => file.endsWith('.md'))
        .sort();

    const locations = [];

    for (const file of files) {
        const filePath = path.join(inputDirectory, file);
        const source = fs.readFileSync(filePath, 'utf8');

        const { data, content } = matter(source);

        const latitude = Number(data.lat);
        const longitude = Number(data.lon);

        if (
            !data.title ||
            !data.name ||
            !data.address ||
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
        ) {
            throw new Error(`Invalid frontmatter in ${file}`);
        }

        const links = data.links || {};

        const html = await marked.parse(content);

        const safeHtml = sanitizeHtml(html, {
            allowedTags: [
                'h1', 'h2', 'h3', 'h4',
                'p', 'ul', 'ol', 'li',
                'strong', 'em', 'b', 'i',
                'a', 'blockquote', 'code',
                'pre', 'hr', 'br'
            ],
            allowedAttributes: {
                'a': ['href', 'title']
            },
            allowedSchemes: ['http', 'https', 'mailto']
        });

        locations.push({
            id: path.basename(file, '.md'),
            title: data.title,
            name: data.name,
            latitude,
            longitude,
            address: data.address,
            content: content,
            contentHtml: safeHtml,
            links: links
        });

        console.log(`Processed: ${file}`);
    }

    fs.writeFileSync(
        outputFile,
        JSON.stringify(locations, null, 2),
        'utf8'
    );

    console.log(`\nSuccessfully generated ${locations.length} locations.`);
    console.log(`Output: ${outputFile}`);
}

buildLocations().catch(error => {
    console.error(error);
    process.exit(1);
});

const distDirectory = path.join(__dirname, '../dist');

fs.rmSync(distDirectory, { recursive: true, force: true });
fs.mkdirSync(distDirectory, { recursive: true });

for (const file of ['index.html', 'locations.json']) {
    fs.copyFileSync(
        path.join(__dirname, '..', file),
        path.join(distDirectory, file)
    );
}

for (const directory of ['css', 'js', 'assets']) {
    const source = path.join(__dirname, '..', directory);

    if (fs.existsSync(source)) {
        fs.cpSync(source, path.join(distDirectory, directory), {
            recursive: true
        });
    }
}
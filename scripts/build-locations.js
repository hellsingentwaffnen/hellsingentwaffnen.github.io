
import { existsSync, readdirSync, readFileSync, writeFileSync, rmSync, mkdirSync, copyFileSync, cpSync } from 'fs';
import { join, basename } from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

const __dirname = join(fileURLToPath(new URL('.', import.meta.url)));
const inputDirectory = join(__dirname, '../location');
const outputFile = join(__dirname, '../locations.json');

async function buildLocations() {
    if (!existsSync(inputDirectory)) {
        throw new Error('Location directory does not exist.');
    }

    const files = readdirSync(inputDirectory)
        .filter(file => file.endsWith('.md'))
        .sort();

    const locations = [];

    for (const file of files) {
        const filePath = join(inputDirectory, file);
        const source = readFileSync(filePath, 'utf8');

        const { data, content } = matter(source);

        const hasLatitude = data.lat !== null && data.lat !== undefined;
        const hasLongitude = data.lon !== null && data.lon !== undefined;
        const latitude = hasLatitude ? Number(data.lat) : null;
        const longitude = hasLongitude ? Number(data.lon) : null;
        const hasCoordinates = hasLatitude && hasLongitude;

        if (
            !data.title ||
            !data.name ||
            !data.address ||
            hasLatitude !== hasLongitude ||
            (hasCoordinates && (
                !Number.isFinite(latitude) ||
                !Number.isFinite(longitude) ||
                latitude < -90 ||
                latitude > 90 ||
                longitude < -180 ||
                longitude > 180
            ))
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
            id: basename(file, '.md'),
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

    writeFileSync(
        outputFile,
        JSON.stringify(locations, null, 2),
        'utf8'
    );

    console.log(`\nSuccessfully generated ${locations.length} locations.`);
    console.log(`Output: ${outputFile}`);
}

async function buildSite() {
    await buildLocations();

    const distDirectory = join(__dirname, '../dist');

    rmSync(distDirectory, { recursive: true, force: true });
    mkdirSync(distDirectory, { recursive: true });

    for (const file of ['index.html', 'locations.json']) {
        copyFileSync(
            join(__dirname, '..', file),
            join(distDirectory, file)
        );
    }

    for (const directory of ['css', 'js', 'assets']) {
        const source = join(__dirname, '..', directory);

        if (existsSync(source)) {
            cpSync(source, join(distDirectory, directory), {
                recursive: true
            });
        }
    }
}

buildSite().catch(error => {
    console.error(error);
    process.exit(1);
});
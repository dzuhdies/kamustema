import express from 'express';
import bodyParser from 'body-parser';
import fs from 'fs';
import cors from 'cors';

const app = express();
const PORT = 3000;
const DATA_FILE = 'keyword.json';

app.use(cors());
app.use(bodyParser.json());

const readData = () => JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
const writeData = (data) => fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

// GET semua data
app.get('/data', (req, res) => {
    res.json(readData());
});

// Tambah keyword baru
app.post('/keywords', (req, res) => {
    const { keyword } = req.body;
    if (!keyword) return res.status(400).json({ error: 'Keyword diperlukan' });

    const data = readData();
    if (!data.allKeywords.includes(keyword)) {
        data.allKeywords.push(keyword);
        writeData(data);
        return res.json({ message: 'Keyword ditambahkan', allKeywords: data.allKeywords });
    }
    res.status(400).json({ error: 'Keyword sudah ada' });
});

// Tambah tema baru
app.post('/themes', (req, res) => {
    const { name, keywords, color } = req.body;
    if (!name || !color) return res.status(400).json({ error: 'Name dan Color diperlukan' });

    const data = readData();
    const newIdNumber = data.themes.length > 0 ? Math.max(...data.themes.map(t => parseInt(t.id.split('-')[1]))) + 1 : 1;
    const newId = `theme-${newIdNumber}`;
    const newTheme = {
        id: newId,
        name: name,
        keywords: keywords || [],
        color: color
    };
    data.themes.push(newTheme);
    writeData(data);
    res.json({ message: 'Tema ditambahkan', themes: data.themes });
});

// Tambah keyword ke tema
app.post('/themes/:id/keywords', (req, res) => {
    const { keyword } = req.body;
    const themeId = req.params.id;
    const data = readData();
    const theme = data.themes.find(t => t.id === themeId);

    if (!theme) {
        return res.status(404).json({ error: 'Tema tidak ditemukan' });
    }

    if (theme.keywords.includes(keyword)) {
        return res.status(400).json({ error: 'Keyword sudah ada di tema ini' });
    }

    theme.keywords.push(keyword);
    writeData(data);
    res.json({ message: 'Keyword ditambahkan ke tema', theme });
});

// Hapus tema
app.delete('/themes/:id', (req, res) => {
    const themeId = req.params.id;
    const data = readData();
    data.themes = data.themes.filter(t => t.id !== themeId);
    writeData(data);
    res.json({ message: 'Tema dihapus', themes: data.themes });
});

// Hapus keyword dari tema
app.delete('/themes/:id/keywords/:keyword', (req, res) => {
    const { id, keyword } = req.params;
    const data = readData();
    const theme = data.themes.find(t => t.id === id);

    if (!theme) return res.status(404).json({ error: 'Tema tidak ditemukan' });
    theme.keywords = theme.keywords.filter(k => k !== keyword);
    writeData(data);
    res.json({ message: 'Keyword dihapus dari tema', theme });
});

app.listen(PORT, () => console.log(`server berjalan di http://localhost:${PORT}`));

const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const port = 3100;

app.use(express.json());


app.use(express.static(path.join(__dirname, 'public')));


const CAPSULE_FILE = path.join(__dirname, 'timecapsule.json');


function readCapsules() {
    try {
        const data = fs.readFileSync(CAPSULE_FILE, 'utf8');
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
        return []; 
    }
}


function saveCapsules(data) {
    fs.writeFileSync(CAPSULE_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/capsules', (req, res) => {
    const capsules = readCapsules();


    const now = new Date();

    const secureCapsules = capsules.map(capsule => {
        const openTime = new Date(capsule.openTime);
        const isLocked = now < openTime;

        return {
            id: capsule.id,
            openTime: capsule.openTime,
            isLocked: isLocked,
          
            message: isLocked ? "LOCKED" : capsule.message
        };
    });

    res.json(secureCapsules);
});


app.post('/api/capsules', (req, res) => {
    const { message, openTime } = req.body;

    if (!message || !openTime) {
        return res.status(400).json({ error: 'Message and Open Time are required' });
    }

    const capsules = readCapsules();

    const newCapsule = {
        id: Date.now().toString(),
        message,
        openTime,
        createdAt: new Date().toISOString()
    };

    capsules.push(newCapsule);
    saveCapsules(capsules);

    res.json({ success: true });
});


app.listen(port, () => {
    console.log(`Time Capsule server running at http://localhost:3100`);
});

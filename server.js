const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;

// Middleware για να διαβάζει ο server JSON δεδομένα από το σώμα (body) των αιτήσεων
app.use(express.json());

// Εξυπηρέτηση στατικών αρχείων (html, css, js, images) από τον φάκελο "public"
app.use(express.static(path.join(__dirname, 'public')));

//ΔΙΑΔΡΟΜΕΣ ΓΙΑ ΔΕΔΟΜΕΝΑ 

// Λήψη Συνδέσμων
app.get('/api/links', (req, res) => {
    fs.readFile(path.join(__dirname, 'public/data/links.json'), 'utf8', (err, data) => {
        if (err) return res.status(500).json({ error: "Σφάλμα ανάγνωσης αρχείου" });
        res.json(JSON.parse(data));
    });
});

// Λήψη Διακρίσεων
app.get('/api/awards', (req, res) => {
    fs.readFile(path.join(__dirname, 'public/data/awards.json'), 'utf8', (err, data) => {
        if (err) return res.status(500).json({ error: "Σφάλμα ανάγνωσης αρχείου" });
        res.json(JSON.parse(data));
    });
});

// LOGIN

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    if (username === 'admin' && password === '1234') {
        res.json({ success: true, message: "Επιτυχής σύνδεση" });
    } else {
        res.status(401).json({ success: false, message: "Λάθος στοιχεία" });
    }
});



// Πρόσθεση νέας διάκρισης
app.post('/api/awards', (req, res) => {
    const newAward = req.body.award; // Το αντικείμενο που στέλνει η φόρμα
    const category = req.body.category; // national, international ή medals
    const filePath = path.join(__dirname, 'public/data/awards.json');

    fs.readFile(filePath, 'utf8', (err, data) => {
        if (err) return res.status(500).send("Error reading file");
        
        let json = JSON.parse(data);
        json[category].push(newAward); // Προσθήκη στη σωστή κατηγορία

        fs.writeFile(filePath, JSON.stringify(json, null, 2), (err) => {
            if (err) return res.status(500).send("Error writing file");
            res.json({ success: true });
        });
    });
});

// Παρόμοια και για το delete
// Διαγραφή διάκρισης βάσει θέσης  στον πίνακα
app.delete('/api/awards', (req, res) => {
    const { category, index } = req.body; // Παίρνουμε την κατηγορία και τη θέση από το αίτημα
    const filePath = path.join(__dirname, 'public/data/awards.json');

    fs.readFile(filePath, 'utf8', (err, data) => {
        if (err) return res.status(500).json({ success: false, message: "Σφάλμα κατά την ανάγνωση των δεδομένων." });

        let json = JSON.parse(data);

        // Έλεγχος αν η κατηγορία υπάρχει και αν το index είναι έγκυρο
        if (json[category] && json[category][index] !== undefined) {
            
            // Η splice αφαιρεί 1 στοιχείο από τη συγκεκριμένη θέση
            json[category].splice(index, 1);

            // Αποθήκευση του ανανεωμένου αρχείου
            fs.writeFile(filePath, JSON.stringify(json, null, 2), (err) => {
                if (err) return res.status(500).json({ success: false, message: "Σφάλμα κατά την αποθήκευση." });
                res.json({ success: true, message: "Η διαγραφή ολοκληρώθηκε!" });
            });
        } else {
            res.status(400).json({ success: false, message: "Η διάκριση δεν βρέθηκε." });
        }
    });
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
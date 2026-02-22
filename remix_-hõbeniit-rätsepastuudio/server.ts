import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const dbPath = process.env.DATABASE_PATH || "database.sqlite";
const db = new Database(dbPath);

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS content (
    id TEXT PRIMARY KEY,
    section TEXT,
    key TEXT,
    value TEXT,
    is_published INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    long_description TEXT,
    price TEXT,
    icon TEXT,
    is_published INTEGER DEFAULT 1,
    display_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS media (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT,
    alt TEXT,
    category TEXT,
    is_published INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS gallery (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    media_id INTEGER,
    title TEXT,
    description TEXT,
    display_order INTEGER DEFAULT 0,
    is_published INTEGER DEFAULT 1,
    FOREIGN KEY(media_id) REFERENCES media(id)
  );

  CREATE TABLE IF NOT EXISTS work_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    gallery_id INTEGER,
    media_id INTEGER,
    display_order INTEGER DEFAULT 0,
    FOREIGN KEY(gallery_id) REFERENCES gallery(id),
    FOREIGN KEY(media_id) REFERENCES media(id)
  );
`);

// Add long_description column if it doesn't exist (migration for existing databases)
try {
  db.exec("ALTER TABLE services ADD COLUMN long_description TEXT");
} catch (e) {
  // Column already exists, ignore
}

// Seed initial data if empty
const settingsCount = db.prepare("SELECT COUNT(*) as count FROM settings").get() as { count: number };
if (settingsCount.count === 0) {
  const insertSetting = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)");
  insertSetting.run("site_name", "Hõbeniit");
  insertSetting.run("accent_color", "#C9A96E");
  insertSetting.run("bg_color", "#FAFAF8");
  insertSetting.run("ink_color", "#2C2C2C");
  insertSetting.run("secondary_color", "#8B7355");
  insertSetting.run("instagram_url", "https://instagram.com");
  insertSetting.run("facebook_url", "https://facebook.com");
  insertSetting.run("email_address", "info@hobeniit.ee");

  const insertContent = db.prepare("INSERT INTO content (id, section, key, value) VALUES (?, ?, ?, ?)");
  insertContent.run("hero_subtitle", "hero", "subtitle", "Käsitööna valminud elegants");
  insertContent.run("hero_title", "hero", "title", "Teie unistused, meie käsitöö");
  insertContent.run("about_title", "about", "title", "Kirg täiusliku istuvuse vastu");
  insertContent.run("about_text_1", "about", "text_1", "Minu teekond rätsepana sai alguse armastusest peente kangaste ja detailide vastu. Usun, et iga rõivaese peaks jutustama loo ning peegeldama selle kandja isikupära.");
  insertContent.run("about_text_2", "about", "text_2", "Hõbeniit stuudios ei valmi lihtsalt riided – siin sünnib enesekindlus. Kasutame vaid parimaid kangaid ja traditsioonilisi käsitöövõtteid, et tagada tulemus, mis kestab põlvkondi.");
  insertContent.run("about_quote", "about", "quote", "Rätsepatöö on kunst leida tasakaal kanga iseloomu ja inimese hinge vahel.");

  const insertService = db.prepare("INSERT INTO services (title, description, long_description, price, icon, display_order) VALUES (?, ?, ?, ?, ?, ?)");
  insertService.run(
    "Pidulikud kleidid",
    "Eritellimusel valmivad õhtukleidid ja pidulikud rõivad, mis on loodud just Teie figuuri ja soovide järgi.",
    "Meie stuudios valmib iga pidulik rõivaese täielikult käsitsi, algusest lõpuni. Valime koos Teiega kanga, mis sobib nii Teie kehakujuga kui ka ürituse iseloomuga – olgu selleks kaunistustega pitssatiini, kerget sifongi või rikkalikku velvetti.\n\nIga kleit saab oma ainulaadse lõike, mis on kohandatud just Teie mõõtudele. Meie rätsepad võtavad üle 20 mõõtu, et tagada täiuslik istuvus igast nurgast vaadatuna. Kasutame voodri ja tugikonstruktsioone, mis hoiavad kleidi kuju terve õhtu jooksul.\n\nDetailid on meile ülimalt olulised – käsitsi õmmeldud nööpaugud, kaetud nupid, peened pitsikaunistused või diskreetsed kristallid lisavad igale rõivale just selle isikliku puudutuse, mis muudab selle ainulaadseks.",
    "alates 250€", "Sparkles", 0
  );
  insertService.run(
    "Pruutkleidid",
    "Teie unistuste pruutkleit – käsitööna valminud meistriteos, mis muudab Teie erilise päeva unustamatuks.",
    "Pruutkleit on elu olulisim rõivaese, ja me suhtume selle valmistamisse maksimaalse pühendumuse ning armastusega. Protsess algab esmase konsultatsiooniga, kus räägime läbi Teie nägemuse, eelistused ja unistused.\n\nTeeme vähemalt kaks proovi, et kleit istuks täiuslikult – see on meie lubadus. Kasutame eksklusiivseid Euroopa kangaid: mikado, organza, tüll, pits ja atlas on vaid mõned võimalused. Iga kleit valmib tühja käe alt: lõige, õmblused, vooderdus, luu- ja korseti konstruktsioonid.\n\nPruutkleidi tellimiseks on soovitatav pöörduda meie poole vähemalt 4–6 kuud enne pulmapäeva. Pakume ka pulmapäeval kleidi ettevalmistamise ja viimistlemise teenust kohapeal.",
    "alates 800€", "Heart", 1
  );
  insertService.run(
    "Parandused ja muutmised",
    "Kvaliteetne riiete parandamine, lühendamine ja ümbertegemine, et Teie lemmikrõivad istuksid valatult.",
    "Hea rõivaese ei peaks jääma kappi seepärast, et see ei istu enam hästi või vajab väikest parandust. Meie parandus- ja muutmisteenuses anname Teie lemmikrõivastele uue elu.\n\nTeeme kõikvõimalikke parandusi: lühendame ja pikendame, võtame kitsamaks ja laseme välja, vahetame tõmblukkusid, parandame rikkis õmblusi, asendame nupid ja lisame uusi detaile. Samuti töötleme ja parendame vanu perekonnarõivaid, et need ka järgmistele põlvedele kanda saaks.\n\nKiirparandused teeme reeglina 3–5 tööpäeva jooksul. Suuremad muutmised sõltuvad töö mahust ja arutame täpse aja läbi konsultatsiooni käigus.",
    "alates 15€", "Scissors", 2
  );

  const insertMedia = db.prepare("INSERT INTO media (url, alt, category) VALUES (?, ?, ?)");
  const mediaItems = [
    { url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800', alt: 'Tailoring detail', cat: 'gallery' },
    { url: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&q=80&w=800', alt: 'Elegant dress', cat: 'gallery' },
    { url: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&q=80&w=800', alt: 'Fabrics', cat: 'gallery' },
    { url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&q=80&w=800', alt: 'Fashion design', cat: 'gallery' },
    { url: 'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?auto=format&fit=crop&q=80&w=800', alt: 'Wedding dress', cat: 'gallery' },
    { url: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&q=80&w=800', alt: 'Sewing machine', cat: 'gallery' },
    { url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=800', alt: 'Evening gown', cat: 'gallery' },
    { url: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&q=80&w=800', alt: 'Silk dress', cat: 'gallery' },
    { url: 'https://images.unsplash.com/photo-1539008835657-9e8e9680fe0a?auto=format&fit=crop&q=80&w=800', alt: 'Floral dress', cat: 'gallery' },
    { url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=800', alt: 'Fashion model', cat: 'gallery' },
    { url: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=1920', alt: 'Hero background', cat: 'hero' },
    { url: 'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&q=80&w=800', alt: 'Tailor at work', cat: 'about' }
  ];

  mediaItems.forEach(item => {
    const info = insertMedia.run(item.url, item.alt, item.cat);
    if (item.cat === 'gallery') {
      const title = info.lastInsertRowid === 2n ? 'Smaragdroheline Unistus' : null;
      const description = info.lastInsertRowid === 2n ? 'See suursugune õhtukleit on valminud rätsepakunsti parimate traditsioonide vaimus, ühendades endas ajatu elegantsi ja kaaseegse minimalismi. Kleidi valmistamisel on kasutatud eksklusiivset rasket siidsatiini, mis langeb graatsiliselt ja püüab valgust igal sammul. Iga õmblus on hoolikalt läbi mõeldud, et rõhutada kandja figuuri parimaid külgi, pakkudes samal ajal ülimat mugavust. Detailid, nagu käsitsi viimistletud nööpaugud ja peidetud tugikonstruktsioonid, annavad tunnistust meie stuudio pühendumusest täiuslikkusele. See ei ole lihtsalt rõivaese, vaid meistriteos, mis on loodud kestma ja särama kõige pidulikumatel hetkedel. Smaragdroheline toon sümboliseerib luksust ja sügavust, muutes selle kleidi tõeliseks pilgupüüdjaks igas seltskonnas. Meie rätsepad on pannud sellesse töösse oma südame ja aastatepikkuse kogemuse, et tulemus oleks veatu.' : null;
      db.prepare("INSERT INTO gallery (media_id, title, description, display_order) VALUES (?, ?, ?, ?)").run(info.lastInsertRowid, title, description, 0);
    }
  });

  // Force update for item 2 if it already exists
  db.prepare("UPDATE gallery SET title = ?, description = ? WHERE id = 2").run(
    'Smaragdroheline Unistus',
    'See suursugune õhtukleit on valminud rätsepakunsti parimate traditsioonide vaimus, ühendades endas ajatu elegantsi ja kaasaegse minimalismi. Kleidi valmistamisel on kasutatud eksklusiivset rasket siidsatiini, mis langeb graatsiliselt ja püüab valgust igal sammul. Iga õmblus on hoolikalt läbi mõeldud, et rõhutada kandja figuuri parimaid külgi, pakkudes samal ajal ülimat mugavust. Detailid, nagu käsitsi viimistletud nööpaugud ja peidetud tugikonstruktsioonid, annavad tunnistust meie stuudio pühendumusest täiuslikkusele. See ei ole lihtsalt rõivaese, vaid meistriteos, mis on loodud kestma ja särama kõige pidulikumatel hetkedel. Smaragdroheline toon sümboliseerib luksust ja sügavust, muutes selle kleidi tõeliseks pilgupüüdjaks igas seltskonnas. Meie rätsepad on pannud sellesse töösse oma südame ja aastatepikkuse kogemuse, et tulemus oleks veatu.'
  );
}

// Ensure new images are available in media library
const existingUrls = db.prepare("SELECT url FROM media").all().map((m: any) => m.url);
const newImages = [
  { url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=800', alt: 'Evening gown', cat: 'gallery' },
  { url: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&q=80&w=800', alt: 'Silk dress', cat: 'gallery' },
  { url: 'https://images.unsplash.com/photo-1539008835657-9e8e9680fe0a?auto=format&fit=crop&q=80&w=800', alt: 'Floral dress', cat: 'gallery' },
  { url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=800', alt: 'Fashion model', cat: 'gallery' }
];

newImages.forEach(img => {
  if (!existingUrls.includes(img.url)) {
    db.prepare("INSERT INTO media (url, alt, category) VALUES (?, ?, ?)").run(img.url, img.alt, img.cat);
  }
});

async function startServer() {
  console.log("Starting server...");
  const app = express();
  
  // Request logging middleware
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
  });

  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/data", (req, res) => {
    try {
      console.log("Handling GET /api/data");
      const settings = db.prepare("SELECT * FROM settings").all();
      const content = db.prepare("SELECT * FROM content").all();
      const services = db.prepare("SELECT * FROM services ORDER BY display_order").all();
      const media = db.prepare("SELECT * FROM media").all();
      const gallery = db.prepare(`
        SELECT g.*, m.url, m.alt 
        FROM gallery g 
        JOIN media m ON g.media_id = m.id 
        ORDER BY g.display_order
      `).all();
      
      const work_images = db.prepare(`
        SELECT wi.*, m.url, m.alt 
        FROM work_images wi
        JOIN media m ON wi.media_id = m.id
        ORDER BY wi.display_order
      `).all();

      console.log("Data fetched successfully from DB");
      res.json({ settings, content, services, media, gallery, work_images });
    } catch (error) {
      console.error("Database error:", error);
      res.status(500).json({ error: "Internal Server Error", details: error });
    }
  });

  app.post("/api/settings", (req, res) => {
    try {
      const { key, value } = req.body;
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").run(key, value);
      res.json({ success: true });
    } catch (error) {
      console.error("Settings error:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.post("/api/content", (req, res) => {
    try {
      const { id, value, is_published } = req.body;
      const stmt = db.prepare("UPDATE content SET value = ?, is_published = ? WHERE id = ?");
      stmt.run(value, is_published ? 1 : 0, id);
      res.json({ success: true });
    } catch (error) {
      console.error("Content error:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.post("/api/services", (req, res) => {
    try {
      const { id, title, description, long_description, price, icon, is_published } = req.body;
      if (id) {
        db.prepare("UPDATE services SET title = ?, description = ?, long_description = ?, price = ?, icon = ?, is_published = ? WHERE id = ?")
          .run(title, description, long_description || '', price, icon, is_published ? 1 : 0, id);
      } else {
        db.prepare("INSERT INTO services (title, description, long_description, price, icon, is_published) VALUES (?, ?, ?, ?, ?, ?)")
          .run(title, description, long_description || '', price, icon || 'Sparkles', is_published !== undefined ? (is_published ? 1 : 0) : 1);
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Services error:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.delete("/api/services/:id", (req, res) => {
    try {
      const { id } = req.params;
      db.prepare("DELETE FROM services WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete service error:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.post("/api/media", (req, res) => {
    try {
      const { url, alt, category } = req.body;
      db.prepare("INSERT INTO media (url, alt, category) VALUES (?, ?, ?)").run(url, alt, category);
      res.json({ success: true });
    } catch (error) {
      console.error("Media error:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.delete("/api/media/:id", (req, res) => {
    try {
      const { id } = req.params;
      // Also delete from gallery and work_images if it was used there
      db.prepare("DELETE FROM gallery WHERE media_id = ?").run(id);
      db.prepare("DELETE FROM work_images WHERE media_id = ?").run(id);
      db.prepare("DELETE FROM media WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete media error:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.post("/api/media/update_category", (req, res) => {
    try {
      const { url, category } = req.body;
      // Reset other images in this category to null or 'gallery' if they were exclusive
      // For hero/about, we usually only want one active.
      db.prepare("UPDATE media SET category = 'gallery' WHERE category = ?").run(category);
      db.prepare("UPDATE media SET category = ? WHERE url = ?").run(category, url);
      res.json({ success: true });
    } catch (error) {
      console.error("Media category error:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.post("/api/gallery/toggle", (req, res) => {
    try {
      const { media_id } = req.body;
      const existing = db.prepare("SELECT * FROM gallery WHERE media_id = ?").get(media_id);
      if (existing) {
        db.prepare("DELETE FROM gallery WHERE media_id = ?").run(media_id);
      } else {
        db.prepare("INSERT INTO gallery (media_id) VALUES (?)").run(media_id);
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Gallery toggle error:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.post("/api/gallery/update", (req, res) => {
    try {
      const { id, title, description } = req.body;
      db.prepare("UPDATE gallery SET title = ?, description = ? WHERE id = ?").run(title, description, id);
      res.json({ success: true });
    } catch (error) {
      console.error("Gallery update error:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.post("/api/gallery/update_media", (req, res) => {
    try {
      const { gallery_id, media_id } = req.body;
      db.prepare("UPDATE gallery SET media_id = ? WHERE id = ?").run(media_id, gallery_id);
      res.json({ success: true });
    } catch (error) {
      console.error("Gallery media update error:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.post("/api/work_images/toggle", (req, res) => {
    const { gallery_id, media_id } = req.body;
    console.log(`Toggling work image: gallery_id=${gallery_id}, media_id=${media_id}`);
    try {
      const existing = db.prepare("SELECT * FROM work_images WHERE gallery_id = ? AND media_id = ?").get(gallery_id, media_id) as any;
      if (existing) {
        console.log(`Removing existing work image with id=${existing.id}`);
        db.prepare("DELETE FROM work_images WHERE id = ?").run(existing.id);
      } else {
        console.log(`Adding new work image`);
        db.prepare("INSERT INTO work_images (gallery_id, media_id) VALUES (?, ?)").run(gallery_id, media_id);
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Database error in toggle:", error);
      res.status(500).json({ error: "Database error" });
    }
  });

  // API 404 handler - prevent falling through to Vite for API routes
  app.all("/api/*", (req, res) => {
    console.log(`404 for API route: ${req.url}`);
    res.status(404).json({ error: "API route not found" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve("dist/index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

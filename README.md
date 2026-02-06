# Express File Upload Server

Ez egy egyszerű Node.js + Express szerveralkalmazás, amely demonstrálja a fájlok feltöltését, listázását és statikus kiszolgálását.

## 📋 Funkciók

1. **Fájl feltöltés:** Egyedi fájlok fogadása `multipart/form-data` formátumban.
2. **Listázás:** A szerveren lévő fájlok adatainak (név, URL, dátum) lekérdezése JSON-ban.
3. **Statikus kiszolgálás:** A feltöltött fájlok közvetlen elérése böngészőből.
4. **Képszűrés:** Csak képfájlok feltöltése engedélyezett.
5. **Fájlméret limit:** Maximum 5 MB.
6. **Törlés:** Feltöltött fájl törlése név alapján.

## 📦 Telepítés

1. Klónozd le a repót vagy másold be a fájlokat.
2. Nyiss egy terminált a projekt gyökérmappájában.
3. Telepítsd a függőségeket:

```bash
npm install
```

## 🚀 Futtatás

A szerver indításához használd az alábbi parancsot:

```bash
npm start
```

A szerver alapértelmezetten a **3000**-es porton indul el: `http://localhost:3000`

---

## 🔌 API Végpontok

### 1. Fájl feltöltése

Egy fájl feltöltése a szerver `uploads/` mappájába. A fájl neve egyedi időbélyeget kap.

- **URL:** `/upload`
- **Metódus:** `POST`
- **Típus:** `multipart/form-data`
- **Paraméter:** `file` (ez a mezőnév kötelező!)

**Sikeres válasz:**

```json
{
  "status": "success",
  "message": "Fájl sikeresen feltöltve",
  "data": {
    "filename": "1707218000000-kep.jpg",
    "path": "/uploads/1707218000000-kep.jpg",
    "size": 102400,
    "uploadedAt": "2026-02-06T10:20:30.000Z"
  }
}
```

### 2. Feltöltött fájlok listázása

Visszaadja a szerveren tárolt fájlok nevét és elérési útvonalát.

- **URL:** `/files`
- **Metódus:** `GET`

**Sikeres válasz:**

```json
[
  {
    "name": "1707218000000-kep.jpg",
    "url": "http://localhost:3000/uploads/1707218000000-kep.jpg",
    "uploadedAt": "2026-02-06T10:20:30.000Z"
  },
  {
    "name": "1707218050000-masik-kep.jpg",
    "url": "http://localhost:3000/uploads/1707218050000-masik-kep.jpg",
    "uploadedAt": "2026-02-06T10:25:00.000Z"
  }
]
```

### 3. Statikus fájl elérése

A feltöltött fájlok közvetlenül megnyithatók a böngészőben.

- **Minta:** `http://localhost:3000/uploads/<fajlnev>`
- **Példa:** `http://localhost:3000/uploads/1707218000000-kep.jpg`

### 4. Fájl törlése

- **URL:** `/files/:filename`
- **Metódus:** `DELETE`

**Sikeres válasz:**

```json
{
  "status": "success",
  "message": "Fajl torolve",
  "data": {
    "filename": "1707218000000-kep.jpg"
  }
}
```

## ⚠️ Korlátok

- Csak képfájlok tölthetők fel (`image/*`).
- Maximális fájlméret: 5 MB.

## 🛠 Technológiák

- Node.js
- Express
- Multer

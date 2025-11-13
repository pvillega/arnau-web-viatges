# 🌍 Els Meus Viatges - Travel Tracker

Una aplicació web privada per seguir i visualitzar els teus viatges en un mapa interactiu.

A private web application to track and visualize your travels on an interactive map.

Implementada usant Claude Code for Web a peticio d'[Arnau Cangros](https://x.com/acangros)

## ✨ Característiques / Features

- 🗺️ **Mapa interactiu** amb Leaflet.js (OpenStreetMap)
- 📍 **Geocodificació automàtica** de ubicacions (Nominatim API)
- ✏️ **CRUD complet**: Afegir, editar i eliminar viatges
- 🏷️ **Categories personalitzades**: Vacances, Congrés, Treball, etc.
- 💾 **Persistència de dades** amb SQLite
- 🔒 **Protecció amb contrasenya**
- 📱 **Disseny responsive**
- 🆓 **100% gratuït** - no requereix APIs de pagament

## 🛠️ Stack Tecnològic / Tech Stack

### Frontend
- **React 18** amb TypeScript
- **Vite** per a desenvolupament ràpid
- **Leaflet.js** per a mapes (OpenStreetMap)
- **React-Leaflet** per a integració amb React

### Backend
- **Node.js** amb Express
- **TypeScript**
- **SQLite** amb better-sqlite3
- **Nominatim API** per a geocodificació (gratuïta)

## 📋 Requisits / Requirements

- Node.js >= 18
- npm >= 9

## 🚀 Instal·lació / Installation

### 1. Clonar el repositori / Clone the repository

```bash
git clone <repository-url>
cd arnau-web-viatges
```

### 2. Instal·lar dependències / Install dependencies

Aquest projecte usa **npm workspaces** per gestionar les dependències del monorepo.

This project uses **npm workspaces** to manage monorepo dependencies.

```bash
# Des de l'arrel del projecte / From project root
npm install
```

Aquesta única comanda instal·larà totes les dependències del projecte (client, server i arrel).

This single command will install all dependencies for the entire project (client, server, and root).

### 3. Configurar variables d'entorn / Configure environment variables

Crea un fitxer `.env` a la carpeta `server/`:

```bash
cd server
cp .env.example .env
```

Edita el fitxer `.env` si vols canviar el port (per defecte 3001):

```env
PORT=3001
NODE_ENV=development
```

## 🎯 Ús / Usage

### Desenvolupament / Development

Per executar l'aplicació en mode desenvolupament amb hot-reload:

```bash
# Des de l'arrel del projecte / From project root
npm run dev
```

Això iniciarà:
- **Backend**: http://localhost:3001
- **Frontend**: http://localhost:3000

### Producció / Production

#### Construir l'aplicació / Build the application

```bash
npm run build
```

#### Executar en producció / Run in production

```bash
npm start
```

Després de construir, pots servir els fitxers estàtics del client (`client/dist`) amb qualsevol servidor web (nginx, Apache, etc.) i executar el servidor backend.

### 🐳 Docker (Recomanat per a Producció / Recommended for Production)

La manera més fàcil d'executar l'aplicació és utilitzant Docker. Només necessites tenir Docker instal·lat.

The easiest way to run the application is using Docker. You only need Docker installed.

#### Pas 1: Instal·lar Docker / Step 1: Install Docker

Si no tens Docker instal·lat, el script `run.sh` et mostrarà instruccions per a la teva plataforma.

If you don't have Docker installed, the `run.sh` script will show you instructions for your platform.

**Enllaços ràpids / Quick links:**
- **Windows**: https://www.docker.com/products/docker-desktop/
- **macOS**: https://www.docker.com/products/docker-desktop/
- **Linux**: https://docs.docker.com/engine/install/

#### Pas 2: Executar l'aplicació / Step 2: Run the application

```bash
# Fer el script executable (només la primera vegada, Linux/macOS)
# Make script executable (first time only, Linux/macOS)
chmod +x run.sh

# Executar l'aplicació / Run the application
./run.sh
```

**A Windows amb Git Bash / On Windows with Git Bash:**
```bash
bash run.sh
```

Això farà:
- ✅ Construir la imatge Docker (build dins del contenidor)
- ✅ Crear el directori de dades per a la base de dades
- ✅ Iniciar el contenidor amb la base de dades persistent
- ✅ Obrir el port 3001

This will:
- ✅ Build the Docker image (build inside container)
- ✅ Create the data directory for the database
- ✅ Start the container with persistent database
- ✅ Open port 3001

**Accedir a l'aplicació / Access the application:**
- Obre el navegador a / Open browser at: http://localhost:3001

**La base de dades SQLite s'emmagatzema a** / **SQLite database is stored in**: `./data/travels.db`

**Comandes útils / Useful commands:**
```bash
# Veure logs / View logs
docker logs arnau-web-viatges-app

# Seguir logs / Follow logs
docker logs -f arnau-web-viatges-app

# Parar aplicació / Stop application
docker stop arnau-web-viatges-app

# Iniciar aplicació / Start application
docker start arnau-web-viatges-app

# Eliminar contenidor / Remove container
docker stop arnau-web-viatges-app && docker rm arnau-web-viatges-app

# Reconstruir i reiniciar / Rebuild and restart
./run.sh
```

## 🔐 Autenticació / Authentication

La primera vegada que accedeixis a l'aplicació, se't demanarà que estableixis una contrasenya. Aquesta contrasenya s'emmagatzema localment al navegador (localStorage).

**Important**: Aquesta és una solució bàsica per a ús personal. Si vols compartir l'aplicació amb altres o fer-la pública, es recomana implementar un sistema d'autenticació més robust.

## 📂 Estructura del Projecte / Project Structure

Aquest és un **monorepo** gestionat amb npm workspaces.

This is a **monorepo** managed with npm workspaces.

```
arnau-web-viatges/
├── client/                 # Frontend React (npm workspace)
│   ├── src/
│   │   ├── components/    # Components React
│   │   ├── types.ts       # Definicions TypeScript
│   │   ├── api.ts         # Client API
│   │   ├── App.tsx        # Component principal
│   │   └── main.tsx       # Punt d'entrada
│   └── package.json
├── server/                 # Backend Express (npm workspace)
│   ├── src/
│   │   ├── database.ts    # Configuració SQLite
│   │   ├── geocoding.ts   # Servei de geocodificació
│   │   └── index.ts       # Servidor Express
│   ├── data/              # Base de dades SQLite (auto-creada)
│   └── package.json
├── package.json           # Scripts principals + workspaces config
└── README.md
```

## 🗺️ API Endpoints

### Travels

- `GET /api/travels` - Obtenir tots els viatges
- `GET /api/travels/:id` - Obtenir un viatge específic
- `POST /api/travels` - Crear un nou viatge
- `PUT /api/travels/:id` - Actualitzar un viatge
- `DELETE /api/travels/:id` - Eliminar un viatge

### Geocoding

- `GET /api/geocode?q={location}` - Geocodificar una ubicació

### Health Check

- `GET /api/health` - Comprovar l'estat del servidor

## 🎨 Categories de Viatges / Travel Categories

- 🏖️ Vacances
- 🎤 Congrés
- 💼 Treball
- 👨‍👩‍👧‍👦 Visita familiar
- 🏔️ Aventura
- 🏛️ Cultural
- ✈️ Altres

## 📊 Base de Dades / Database

La base de dades SQLite (`server/data/travels.db`) s'auto-crea al primer inici. Emmagatzema:

- Nom de la ubicació
- País, regió, ciutat
- Coordenades (latitud, longitud)
- Data d'inici i final
- Categoria
- Notes opcionals
- Timestamps de creació/actualització

## 🌐 Desplegament / Deployment

### Opció 1: Servidor Local

Executa `npm start` després de construir l'aplicació.

### Opció 2: Servidors Cloud

Pots desplegar l'aplicació en:

- **Heroku**: Afegeix un `Procfile`
- **Railway**: Detecció automàtica
- **Render**: Configuració senzilla
- **DigitalOcean**: App Platform
- **VPS**: Qualsevol servidor amb Node.js

### Variables d'entorn per producció

```env
NODE_ENV=production
PORT=3001
```

## 🔧 Scripts Disponibles / Available Scripts

```bash
# Desenvolupament
npm run dev              # Executar client + server en mode dev
npm run dev:client       # Només client
npm run dev:server       # Només server

# Construcció
npm run build            # Construir client + server
npm run build:client     # Només client
npm run build:server     # Només server

# Producció
npm start               # Executar servidor en producció
```

## 🐛 Resolució de Problemes / Troubleshooting

### El mapa no es mostra

Assegura't que tens connexió a internet per carregar les tiles d'OpenStreetMap.

### Errors de geocodificació

L'API de Nominatim té límits de velocitat (1 petició/segon). L'aplicació inclou rate limiting per evitar problemes.

### Port ja en ús

Canvia el port al fitxer `.env` de la carpeta `server/`.

### Base de dades bloquejada

Tanca altres connexions a la base de dades i reinicia el servidor.

## 📝 Notes de Desenvolupament / Development Notes

- El geocoding usa Nominatim (OpenStreetMap) que és gratuït però té límits
- Les coordenades es guarden automàticament quan afegeixes un lloc
- Pots editar manualment les coordenades si cal més precisió
- La base de dades és un fitxer SQLite que pots fer backup fàcilment

## 📄 Llicència / License

MIT

## 🤝 Contribucions / Contributing

Aquest és un projecte personal, però si vols suggerir millores, obre un issue o pull request.

## 📧 Contacte / Contact

Per a preguntes o suggeriments, obre un issue al repositori.

---

Fet amb ❤️ per seguir els teus viatges

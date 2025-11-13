import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import { initDatabase, travelQueries, Travel } from './database';
import { geocodeLocation, searchLocations } from './geocoding';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const isProduction = process.env.NODE_ENV === 'production';

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from client build in production
if (isProduction) {
  const clientBuildPath = path.join(__dirname, '../../client/dist');
  app.use(express.static(clientBuildPath));
}

// Rate limiting for geocoding endpoint
const geocodeLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // limit each IP to 10 requests per windowMs
  message: 'Too many geocoding requests, please try again later.'
});

// Initialize database
initDatabase();

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Get all travels
app.get('/api/travels', (req: Request, res: Response) => {
  try {
    const travels = travelQueries.getAll.all();
    res.json(travels);
  } catch (error) {
    console.error('Error fetching travels:', error);
    res.status(500).json({ error: 'Failed to fetch travels' });
  }
});

// Get single travel
app.get('/api/travels/:id', (req: Request, res: Response) => {
  try {
    const travel = travelQueries.getById.get(req.params.id);
    if (!travel) {
      return res.status(404).json({ error: 'Travel not found' });
    }
    res.json(travel);
  } catch (error) {
    console.error('Error fetching travel:', error);
    res.status(500).json({ error: 'Failed to fetch travel' });
  }
});

// Create travel
app.post('/api/travels', async (req: Request, res: Response) => {
  try {
    const travel: Travel = req.body;

    // Validate required fields
    if (!travel.location_name || !travel.start_date || !travel.end_date || !travel.category) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Geocode location if coordinates not provided
    let latitude = travel.latitude;
    let longitude = travel.longitude;
    let country = travel.country;
    let region = travel.region;
    let city = travel.city;

    if (!latitude || !longitude) {
      const geoResult = await geocodeLocation(travel.location_name);
      if (geoResult) {
        latitude = geoResult.latitude;
        longitude = geoResult.longitude;
        country = country || geoResult.country;
        region = region || geoResult.region;
        city = city || geoResult.city;
      }
    }

    const result = travelQueries.create.run(
      travel.location_name,
      country || null,
      region || null,
      city || null,
      latitude || null,
      longitude || null,
      travel.start_date,
      travel.end_date,
      travel.category,
      travel.notes || null
    );

    const newTravel = travelQueries.getById.get(result.lastInsertRowid);
    res.status(201).json(newTravel);
  } catch (error) {
    console.error('Error creating travel:', error);
    res.status(500).json({ error: 'Failed to create travel' });
  }
});

// Update travel
app.put('/api/travels/:id', async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const travel: Travel = req.body;

    // Check if travel exists
    const existing = travelQueries.getById.get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Travel not found' });
    }

    // Validate required fields
    if (!travel.location_name || !travel.start_date || !travel.end_date || !travel.category) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Geocode location if coordinates not provided or location changed
    let latitude = travel.latitude;
    let longitude = travel.longitude;
    let country = travel.country;
    let region = travel.region;
    let city = travel.city;

    if ((!latitude || !longitude) && travel.location_name !== (existing as any).location_name) {
      const geoResult = await geocodeLocation(travel.location_name);
      if (geoResult) {
        latitude = geoResult.latitude;
        longitude = geoResult.longitude;
        country = country || geoResult.country;
        region = region || geoResult.region;
        city = city || geoResult.city;
      }
    }

    travelQueries.update.run(
      travel.location_name,
      country || null,
      region || null,
      city || null,
      latitude || null,
      longitude || null,
      travel.start_date,
      travel.end_date,
      travel.category,
      travel.notes || null,
      id
    );

    const updatedTravel = travelQueries.getById.get(id);
    res.json(updatedTravel);
  } catch (error) {
    console.error('Error updating travel:', error);
    res.status(500).json({ error: 'Failed to update travel' });
  }
});

// Delete travel
app.delete('/api/travels/:id', (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    // Check if travel exists
    const existing = travelQueries.getById.get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Travel not found' });
    }

    travelQueries.delete.run(id);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting travel:', error);
    res.status(500).json({ error: 'Failed to delete travel' });
  }
});

// Geocode endpoint (with rate limiting)
app.get('/api/geocode', geocodeLimiter, async (req: Request, res: Response) => {
  try {
    const query = req.query.q as string;

    if (!query) {
      return res.status(400).json({ error: 'Query parameter required' });
    }

    const result = await geocodeLocation(query);

    if (!result) {
      return res.status(404).json({ error: 'Location not found' });
    }

    res.json(result);
  } catch (error) {
    console.error('Error geocoding:', error);
    res.status(500).json({ error: 'Failed to geocode location' });
  }
});

// Search locations endpoint (autocomplete with rate limiting)
app.get('/api/search-locations', geocodeLimiter, async (req: Request, res: Response) => {
  try {
    const query = req.query.q as string;

    if (!query) {
      return res.status(400).json({ error: 'Query parameter required' });
    }

    if (query.length < 3) {
      return res.json([]);
    }

    const results = await searchLocations(query);
    res.json(results);
  } catch (error) {
    console.error('Error searching locations:', error);
    res.status(500).json({ error: 'Failed to search locations' });
  }
});

// Catch-all route to serve index.html for client-side routing (production only)
if (isProduction) {
  app.get('*', (req: Request, res: Response) => {
    const clientBuildPath = path.join(__dirname, '../../client/dist/index.html');
    res.sendFile(clientBuildPath);
  });
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  if (isProduction) {
    console.log(`Serving client from http://localhost:${PORT}`);
  }
});

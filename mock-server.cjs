const http = require('http');
const url = require('url');

const PORT = 5174;

// Mock database in-memory
const db = {
  hospitals: [
    {
      id: "hosp-1",
      name: "City General Hospital",
      location: "123 Health Ave, District 1, Metropolis",
      district: "Metropolis",
      state: "National Capital",
      contact_phone: "+91 98765 43210",
      contact_email: "info@citygeneral.org",
      departments: ["Cardiology", "Pediatrics", "General Medicine", "Emergency"],
      total_beds: 250,
      available_beds: 42,
      image_url: "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&q=80&w=400",
      latitude: 12.9716,
      longitude: 77.5946,
      rating: 4.5,
      is_active: true
    },
    {
      id: "hosp-2",
      name: "Jana Arogya Mission Hospital",
      location: "456 Community Rd, District 2, Bengaluru",
      district: "Bengaluru",
      state: "Karnataka",
      contact_phone: "+91 80 1234 5678",
      contact_email: "contact@janaarogya.org",
      departments: ["General Medicine", "Gynecology", "Orthopedics", "Emergency"],
      total_beds: 150,
      available_beds: 18,
      image_url: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=400",
      latitude: 12.9279,
      longitude: 77.6271,
      rating: 4.8,
      is_active: true
    }
  ],
  doctors: [
    {
      id: "doc-1",
      name: "Dr. Rajesh Kumar",
      department: "Cardiology",
      specialization: "Interventional Cardiologist",
      hospital_id: "hosp-1",
      hospital_name: "City General Hospital",
      qualification: "MD, DM (Cardiology)",
      experience_years: 15,
      phone: "+91 99999 11111",
      email: "rajesh.kumar@citygeneral.org",
      image_url: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400",
      is_available: true,
      available_days: ["Monday", "Wednesday", "Friday"],
      available_time_start: "09:00",
      available_time_end: "13:00",
      max_patients_per_day: 20,
      consultation_fee: 500,
      rating: 4.9,
      total_reviews: 124,
      languages: ["English", "Hindi", "Kannada"]
    },
    {
      id: "doc-2",
      name: "Dr. Anita Sharma",
      department: "General Medicine",
      specialization: "General Physician",
      hospital_id: "hosp-2",
      hospital_name: "Jana Arogya Mission Hospital",
      qualification: "MBBS, MD (Internal Medicine)",
      experience_years: 10,
      phone: "+91 88888 22222",
      email: "anita.sharma@janaarogya.org",
      image_url: "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400",
      is_available: true,
      available_days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      available_time_start: "10:00",
      available_time_end: "16:00",
      max_patients_per_day: 30,
      consultation_fee: 300,
      rating: 4.7,
      total_reviews: 89,
      languages: ["English", "Hindi"]
    }
  ],
  medicines: [
    {
      id: "med-1",
      name: "Paracetamol 650mg",
      generic_name: "Paracetamol",
      category: "Analgesic / Antipyretic",
      hospital_id: "hosp-1",
      hospital_name: "City General Hospital",
      quantity_available: 500,
      unit: "tablets",
      is_available: true,
      price: 2,
      description: "For relief from fever and mild to moderate pain."
    },
    {
      id: "med-2",
      name: "Amoxicillin 500mg",
      generic_name: "Amoxicillin",
      category: "Antibiotic",
      hospital_id: "hosp-2",
      hospital_name: "Jana Arogya Mission Hospital",
      quantity_available: 200,
      unit: "capsules",
      is_available: true,
      price: 5,
      description: "Penicillin-type antibiotic used to treat bacterial infections."
    }
  ],
  announcements: [
    {
      id: "ann-1",
      title: "Free Vaccination Drive",
      content: "Jana Arogya is organizing a free vaccination drive this Sunday from 9 AM to 5 PM at all primary health centers.",
      type: "Health Campaign",
      date: "2026-06-15",
      image_url: "https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?auto=format&fit=crop&q=80&w=400",
      active: true,
      author: "Admin"
    }
  ],
  appointments: [],
  emmergencyrequests: [],
  reviews: [],
  supporttickets: [],
  priscriptions: []
};

// Mock User Sessions
let mockUser = {
  id: "user-1",
  name: "John Doe",
  email: "user@example.com",
  role: "patient", // patient, doctor, admin
  phone: "+91 90000 00000",
  gender: "Male",
  age: 32
};
let isAuthenticated = false;

// Helper to parse JSON body
function getJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        resolve({});
      }
    });
  });
}

// Helper to write JSON response
function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-App-Id, X-Requested-With'
  });
  res.end(JSON.stringify(data));
}

// Helper to handle OPTIONS CORS preflight
function handleCorsPreflight(res) {
  res.writeHead(200, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-App-Id, X-Requested-With'
  });
  res.end();
}

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const method = req.method;

    console.log(`[mock-server] ${method} ${path}`);

    // Handle CORS OPTIONS preflight
    if (method === 'OPTIONS') {
      handleCorsPreflight(res);
      return;
    }

    // Route: /api/apps/public/prod/public-settings/by-id/:appId
    if (path.includes('/prod/public-settings/by-id/')) {
      sendJson(res, 200, {
        id: "local-mock-app-id",
        public_settings: {
          auth: {
            providers: {
              email: {
                enabled: true
              }
            }
          }
        }
      });
      return;
    }

    // Route: /api/apps/:appId/auth/login
    if (path.match(/\/api\/apps\/[^/]+\/auth\/login/)) {
      const body = await getJsonBody(req);
      // Simple mock authentication
      isAuthenticated = true;
      mockUser.email = body.email || "user@example.com";
      if (body.email && body.email.includes("doctor")) {
        mockUser.role = "doctor";
        mockUser.name = "Dr. Rajesh Kumar";
        mockUser.id = "doc-1";
      } else if (body.email && body.email.includes("admin")) {
        mockUser.role = "admin";
        mockUser.name = "System Admin";
        mockUser.id = "admin-1";
      } else {
        mockUser.role = "patient";
        mockUser.name = "John Doe";
        mockUser.id = "user-1";
      }
      
      sendJson(res, 200, {
        access_token: "mock-access-token-123456",
        user: mockUser
      });
      return;
    }

    // Route: /api/apps/:appId/auth/register
    if (path.match(/\/api\/apps\/[^/]+\/auth\/register/)) {
      const body = await getJsonBody(req);
      isAuthenticated = true;
      mockUser = {
        id: "user-" + Date.now(),
        name: body.name || "New User",
        email: body.email || "newuser@example.com",
        role: body.role || "patient",
        phone: body.phone || ""
      };
      sendJson(res, 200, {
        access_token: "mock-access-token-123456",
        user: mockUser
      });
      return;
    }

    // Route: /api/apps/:appId/auth/logout
    if (path.match(/\/api\/apps\/[^/]+\/auth\/logout/)) {
      isAuthenticated = false;
      sendJson(res, 200, { success: true });
      return;
    }

    // Route: /api/apps/:appId/entities/User/me
    if (path.match(/\/api\/apps\/[^/]+\/entities\/User\/me/)) {
      if (isAuthenticated) {
        sendJson(res, 200, mockUser);
      } else {
        sendJson(res, 401, { error: "Unauthorized" });
      }
      return;
    }

    // Route: /api/apps/:appId/analytics/track/batch
    if (path.match(/\/api\/apps\/[^/]+\/analytics\/track\/batch/)) {
      sendJson(res, 200, { success: true });
      return;
    }

    // Route: /api/app-logs/:appId
    if (path.match(/\/api\/app-logs\/[^/]+/)) {
      sendJson(res, 200, { success: true });
      return;
    }

    // Entity CRUD routes: /api/apps/:appId/entities/:entityName
    const entityMatch = path.match(/\/api\/apps\/[^/]+\/entities\/([^/]+)/);
    if (entityMatch) {
      const entityName = entityMatch[1].toLowerCase();
      
      // Check if the entity list exists in our db, if not create one
      if (!db[entityName]) {
        // Normalize names (e.g. emmergencyrequest, supportticket, priscription)
        let normalized = entityName;
        if (entityName === 'doctor') normalized = 'doctors';
        else if (entityName === 'hospital') normalized = 'hospitals';
        else if (entityName === 'appointment') normalized = 'appointments';
        else if (entityName === 'medicine') normalized = 'medicines';
        else if (entityName === 'announcement') normalized = 'announcements';
        else if (entityName === 'emmergencyrequest') normalized = 'emmergencyrequests';
        else if (entityName === 'review') normalized = 'reviews';
        else if (entityName === 'supportticket') normalized = 'supporttickets';
        else if (entityName === 'priscription') normalized = 'priscriptions';

        if (!db[normalized]) {
          db[normalized] = [];
        }
        db[entityName] = db[normalized]; // alias
      }

      const collection = db[entityName];
      const subPath = path.substring(entityMatch[0].length); // gets /:id if exists

      // GET /entities/:entityName - list
      if (method === 'GET' && (subPath === '' || subPath === '/')) {
        sendJson(res, 200, collection);
        return;
      }

      // GET /entities/:entityName/:id - get single
      if (method === 'GET' && subPath.length > 1) {
        const id = subPath.substring(1);
        const item = collection.find(x => x.id === id);
        if (item) {
          sendJson(res, 200, item);
        } else {
          sendJson(res, 404, { error: `${entityName} not found` });
        }
        return;
      }

      // POST /entities/:entityName - create
      if (method === 'POST' && (subPath === '' || subPath === '/')) {
        const body = await getJsonBody(req);
        body.id = entityName.substring(0, 3) + "-" + Math.random().toString(36).substring(2, 9);
        body.created_at = new Date().toISOString();
        collection.push(body);
        sendJson(res, 201, body);
        return;
      }

      // PUT /entities/:entityName/:id - update
      if (method === 'PUT' && subPath.length > 1) {
        const id = subPath.substring(1);
        const index = collection.findIndex(x => x.id === id);
        if (index !== -1) {
          const body = await getJsonBody(req);
          collection[index] = { ...collection[index], ...body, id }; // retain id
          sendJson(res, 200, collection[index]);
        } else {
          sendJson(res, 404, { error: `${entityName} not found` });
        }
        return;
      }

      // DELETE /entities/:entityName/:id - delete
      if (method === 'DELETE' && subPath.length > 1) {
        const id = subPath.substring(1);
        const index = collection.findIndex(x => x.id === id);
        if (index !== -1) {
          collection.splice(index, 1);
          sendJson(res, 200, { success: true });
        } else {
          sendJson(res, 404, { error: `${entityName} not found` });
        }
        return;
      }
    }

    // Default fallback
    sendJson(res, 404, { error: "Not Found" });
  } catch (err) {
    console.error('[mock-server-error]', err);
    try {
      sendJson(res, 500, { error: err.message });
    } catch (sendErr) {
      // ignore
    }
  }
});

server.listen(PORT, () => {
  console.log(`[mock-server] Mock backend running on http://localhost:${PORT}`);
});

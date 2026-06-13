-- SQLite Database Schema for CampusNav AI
-- Capgemini Agentic AI Buildathon Deliverable

CREATE TABLE IF NOT EXISTS campus_nodes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL CHECK(category IN ('academic', 'administrative', 'residential', 'facility', 'food', 'medical', 'sports')),
    x INTEGER NOT NULL,
    y INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS campus_edges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source TEXT NOT NULL,
    target TEXT NOT NULL,
    distance INTEGER NOT NULL,
    has_stairs INTEGER NOT NULL CHECK(has_stairs IN (0, 1)),
    has_ramp INTEGER NOT NULL CHECK(has_ramp IN (0, 1)),
    has_elevator INTEGER NOT NULL CHECK(has_elevator IN (0, 1)),
    description TEXT,
    FOREIGN KEY(source) REFERENCES campus_nodes(id),
    FOREIGN KEY(target) REFERENCES campus_nodes(id)
);

CREATE TABLE IF NOT EXISTS campus_events (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    venue_node_id TEXT NOT NULL,
    time TEXT NOT NULL,
    date TEXT NOT NULL,
    category TEXT NOT NULL,
    FOREIGN KEY(venue_node_id) REFERENCES campus_nodes(id)
);

-- Seed Initial Campus Nodes Dataset
INSERT OR REPLACE INTO campus_nodes (id, name, description, category, x, y) VALUES
('gate', 'Main Gate Entry', 'Primary entrance for vehicles & pedestrians, security desk and visitor greeting kiosk.', 'administrative', 10, 80),
('admin', 'Admin Block Central', 'Administrative headquarters, admissions, finance office, and academic registrar.', 'administrative', 30, 65),
('library', 'Central Library & Archives', 'A three-story research repository with study pods, academic books, and silent reading halls.', 'academic', 45, 35),
('engineering', 'Engineering & IT block', 'Computer science labs, high-performance workstation grids, and electronic labs.', 'academic', 75, 30),
('auditorium', 'University Auditorium', 'Grand auditorium housing national events, cultural exhibitions, and major lectures.', 'facility', 45, 70),
('canteen', 'Campus Food Court', 'Central dining arena serving healthy meals, multi-cuisine snacks, and refreshments.', 'food', 25, 35),
('hostel', 'Student Residency Dorms', 'Residential complex for on-campus living, common rooms, and student council boards.', 'residential', 85, 75),
('sports', 'Athletic Field & Gymnasium', 'Indoor sports complex, outdoor running tracks, basketball arena, and physical therapy gym.', 'sports', 70, 80),
('health', 'Campus First-Aid Clinic', '24/7 medical room offering urgent responses, medical storage, and ambulance links.', 'medical', 15, 35),
('placement', 'Career & Placement Center', 'Liaison building managing corporate drives, tech interviews, and professional workshops.', 'academic', 62, 50);

-- Seed Initial Campus Edges Network
INSERT OR REPLACE INTO campus_edges (source, target, distance, has_stairs, has_ramp, has_elevator, description) VALUES
('gate', 'admin', 120, 0, 1, 0, 'Flat paved central pathway.'),
('gate', 'health', 150, 0, 1, 0, 'Level concrete path with tactile guide lines.'),
('admin', 'health', 80, 0, 1, 0, 'Direct sidewalk, wheelchair accessible.'),
('admin', 'canteen', 140, 0, 0, 0, 'Unobstructed park walk.'),
('admin', 'library', 95, 1, 0, 0, 'Direct overhead pedestrian bridge with 20 steps.'),
('admin', 'auditorium', 70, 1, 0, 0, 'Lawn steps leading to Main Auditorium doors.'),
('admin', 'placement', 110, 0, 1, 0, 'Fully paved garden walkthrough with standard ramps.'),
('placement', 'auditorium', 90, 0, 1, 0, 'Lower auditorium entrance with custom accessibility ramp.'),
('canteen', 'health', 90, 0, 1, 0, 'Flat tree-lined boulevard.'),
('canteen', 'library', 110, 0, 1, 0, 'Ground-level ramped glass corridor.'),
('library', 'engineering', 150, 0, 1, 1, 'Academic corridor with automatic sliding doors.'),
('library', 'placement', 120, 0, 1, 0, 'Well-lit pavement path.'),
('engineering', 'placement', 80, 1, 0, 0, 'Short connecting link; involves a flight of concrete stairs.'),
('engineering', 'hostel', 210, 0, 1, 0, 'Wide paved pedestrian walkway.'),
('hostel', 'sports', 130, 0, 1, 0, 'Flat cinder running link.'),
('sports', 'gate', 280, 0, 1, 0, 'Flat asphalt perimeter lane with solar lamps.'),
('placement', 'sports', 160, 0, 1, 0, 'Direct gravel pathway.');

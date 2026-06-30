/**
 * seed-users.js
 * Seeds the static users from Frontend/src/data/users.js into MongoDB.
 * Run once: node seed-users.js
 * Safe to re-run — skips users that already exist (matched by name + phone).
 */

const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/fingerprintDB')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => { console.error('❌ MongoDB error:', err); process.exit(1); });

const UserSchema = new mongoose.Schema({
  name:           { type: String, required: true, trim: true },
  gender_prefix:  { type: String, default: 'S/O' },
  fathers_name:   { type: String, trim: true },
  dob:            { type: String },
  phone:          { type: String, trim: true },
  address:        { type: String },
  photo:          { type: String },
  bio_id:         { type: String },
  fingerprintId:  { type: Number },
  confidence:     { type: Number },
  status:         { type: String, default: 'active' },
  lat:            { type: Number },
  lng:            { type: Number },
  webauthn_credential_id: { type: String },
  createdAt:      { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);

// Static users from Frontend/src/data/users.js — mapped to MongoDB schema
const STATIC_USERS = [
  {
    name: 'Aryan Mehta',
    gender_prefix: 'S/O',
    fathers_name: 'Vikram Mehta',
    dob: '1990-03-15',
    phone: '+91-98765-43210',
    address: '42, Sector-7 Residency, Cyber City, Gurugram - 122002',
    bio_id: 'BIO-001-001-0001',
    status: 'active',
    lat: 28.4595, lng: 77.0266,
  },
  {
    name: 'Priya Mehta',
    gender_prefix: 'D/O',
    fathers_name: 'Vikram Mehta',
    dob: '1993-07-22',
    phone: '+91-98765-11111',
    address: '42, Sector-7 Residency, Cyber City, Gurugram - 122002',
    bio_id: 'BIO-001-002-0002',
    status: 'active',
    lat: 28.4595, lng: 77.0266,
  },
  {
    name: 'Rohan Mehta',
    gender_prefix: 'S/O',
    fathers_name: 'Vikram Mehta',
    dob: '1997-11-05',
    phone: '+91-98123-55599',
    address: '42, Sector-7 Residency, Cyber City, Gurugram - 122002',
    bio_id: 'BIO-001-003-0003',
    status: 'active',
    lat: 28.4595, lng: 77.0266,
  },
  {
    name: 'Vikram Mehta',
    gender_prefix: 'S/O',
    fathers_name: 'Suresh Mehta',
    dob: '1962-01-10',
    phone: '+91-99001-22334',
    address: '12, Old Colony, Ambala - 133001',
    bio_id: 'BIO-001-004-0004',
    status: 'active',
    lat: 30.3782, lng: 76.7767,
  },
  {
    name: 'Sunita Mehta',
    gender_prefix: 'W/O',
    fathers_name: 'Ramesh Sharma',
    dob: '1965-06-28',
    phone: '+91-97654-32100',
    address: '42, Sector-7 Residency, Cyber City, Gurugram - 122002',
    bio_id: 'BIO-001-005-0005',
    status: 'active',
    lat: 28.4595, lng: 77.0266,
  },
  {
    name: 'Deepak Mehta',
    gender_prefix: 'S/O',
    fathers_name: 'Suresh Mehta',
    dob: '1965-09-14',
    phone: '+91-94444-77788',
    address: '7, Green Park Extension, New Delhi - 110016',
    bio_id: 'BIO-001-006-0006',
    status: 'active',
    lat: 28.5494, lng: 77.2001,
  },
  {
    name: 'Zara Khan',
    gender_prefix: 'D/O',
    fathers_name: 'Imran Khan',
    dob: '1995-04-18',
    phone: '+91-91234-56789',
    address: '88, Park Avenue, Bandra West, Mumbai - 400050',
    bio_id: 'BIO-002-001-0007',
    status: 'active',
    lat: 19.0596, lng: 72.8295,
  },
  {
    name: 'Imran Khan',
    gender_prefix: 'S/O',
    fathers_name: 'Sohail Khan',
    dob: '1968-12-01',
    phone: '+91-99887-66554',
    address: '12, Shivaji Marg, Andheri, Mumbai - 400053',
    bio_id: 'BIO-002-002-0008',
    status: 'active',
    lat: 19.1136, lng: 72.8697,
  },
  {
    name: 'Ali Khan',
    gender_prefix: 'S/O',
    fathers_name: 'Imran Khan',
    dob: '1998-08-25',
    phone: '+91-90909-12345',
    address: '88, Park Avenue, Bandra West, Mumbai - 400050',
    bio_id: 'BIO-002-003-0009',
    status: 'active',
    lat: 19.0596, lng: 72.8295,
  },
];

async function seed() {
  let inserted = 0;
  let skipped  = 0;

  for (const u of STATIC_USERS) {
    // Check if already exists by name + phone
    const exists = await User.findOne({ name: u.name, phone: u.phone });
    if (exists) {
      console.log(`⏭  Skipped (already exists): ${u.name}`);
      skipped++;
      continue;
    }
    await User.create(u);
    console.log(`✅ Inserted: ${u.name} → ${u.bio_id}`);
    inserted++;
  }

  const total = await User.countDocuments();
  console.log(`\n📊 Done — Inserted: ${inserted}, Skipped: ${skipped}`);
  console.log(`📦 Total users in MongoDB: ${total}`);
  mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed error:', err);
  mongoose.disconnect();
  process.exit(1);
});

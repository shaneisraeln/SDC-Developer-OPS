// ── SDC — canonical member roster & org config ──────────────────────────
// Single source of truth. Imported by the seeder (scripts/seed.mjs),
// the setup route (app/api/setup), and referenced by the UI for team config.
// Student Developers Cell, CIT.

// SDC teams (derived from positions). color = avatar bg, light = pill bg.
export const SDC_TEAMS = {
  'Leadership':         { color: '#0f172a', light: '#e2e8f0', label: 'Leadership' },
  'Technical':          { color: '#312e81', light: '#ede9fe', label: 'Technical' },
  'Program Management': { color: '#14532d', light: '#dcfce7', label: 'Program Management' },
  'Public Relations':   { color: '#7c2d12', light: '#ffedd5', label: 'Public Relations' },
  'Design':             { color: '#881337', light: '#ffe4e6', label: 'Design' },
  'Finance':            { color: '#1e3a5f', light: '#dbeafe', label: 'Finance' },
}

// Display order of teams
export const TEAM_ORDER = Object.keys(SDC_TEAMS)

// Year buckets, most senior first
export const YEARS = ['4th Year', '3rd Year', '2nd Year']

// Rank a position within a team (1 = most senior). Used for sorting.
export function positionRank(p = '') {
  const l = p.toLowerCase()
  if (l.includes('executive director')) return 1
  if (l.includes('chief')) return 1
  if (l.includes('head of')) return 1
  if (l.includes('lead')) return 1
  if (l.includes('associate director')) return 2
  return 3
}

// Raw roster. `admin: true` members can record attendance.
const RAW = [
  { id:'m1',  name:'AAKASH B',          initials:'AB', register_number:'240371767441001', year:'3rd Year', phone:'8838551559', dob:'10/2/2006',  department:'MSC AIML', position:'Program Manager',          team:'Program Management', email:'240371767441001@cit.edu.in' },
  { id:'m2',  name:'Adhidev S',         initials:'AS', register_number:'250371767262',     year:'2nd Year', phone:'7010142114', dob:'4/2/2007',   department:'MSC SS',   position:'Technical Consultant',     team:'Technical', email:'250371767262@cit.edu.in' },
  { id:'m3',  name:'ADHIYA R',          initials:'AR', register_number:'2403717674422002',  year:'3rd Year', phone:'8610538921', dob:'8/7/2006',   department:'MSC AIML', position:'Head of Public Relations', team:'Public Relations', email:'2403717674422002@cit.edu.in' },
  { id:'m4',  name:'Ananthika C',       initials:'AC', register_number:'2403717674422005',  year:'3rd Year', phone:'8778285762', dob:'12/4/2006',  department:'MSC AIML', position:'Technical Management Lead', team:'Technical', email:'2403717674422005@cit.edu.in' },
  { id:'m5',  name:'ASHWANTH S',        initials:'AS', register_number:'2503717610421006',  year:'2nd Year', phone:'9787374113', dob:'11/16/2007', department:'BE CSE',   position:'Public Relations Team',    team:'Public Relations', email:'2503717610421006@cit.edu.in' },
  { id:'m6',  name:'Ashwina J',         initials:'AJ', register_number:'2403717674422006',  year:'2nd Year', phone:'7904179377', dob:'3/9/2006',   department:'MSC AIML', position:'Public Relations Team',    team:'Public Relations', email:'2403717674422006@cit.edu.in' },
  { id:'m7',  name:'Bhuvanesh A',       initials:'BA', register_number:'2403717674421007',  year:'2nd Year', phone:'9080661373', dob:'4/5/2007',   department:'MSC AIML', position:'Technical Consultant',     team:'Technical', email:'2403717674421007@cit.edu.in' },
  { id:'m8',  name:'CHARANSEKHAR.C',    initials:'CC', register_number:'2503717673821006',  year:'2nd Year', phone:'9488489163', dob:'12/30/2007', department:'MSC DS',   position:'Designer',                 team:'Design', email:'2503717673821006@cit.edu.in' },
  { id:'m9',  name:'Dharshini S',       initials:'DS', register_number:'2503717674422011',  year:'2nd Year', phone:'9042175658', dob:'4/27/2008',  department:'MSC AIML', position:'Technical Consultant',     team:'Technical', email:'2503717674422011@cit.edu.in' },
  { id:'m10', name:'Harish Raja R',     initials:'HR', register_number:'2403717674421014',  year:'3rd Year', phone:'6369714360', dob:'3/22/2007',  department:'MSC AIML', position:'Technical Management Lead', team:'Technical', email:'2403717674421014@cit.edu.in' },
  { id:'m11', name:'Hayakreev R',       initials:'HR', register_number:'2503717674421019',  year:'2nd Year', phone:'8925317735', dob:'8/12/2007',  department:'MSC AIML', position:'Technical Consultant',     team:'Technical', email:'2503717674421019@cit.edu.in' },
  { id:'m12', name:'Jananisree.P',      initials:'JP', register_number:'2503717674422021',  year:'2nd Year', phone:'9944469154', dob:'12/12/2007', department:'MSC AIML', position:'Program Manager',          team:'Program Management', email:'2503717674422021@cit.edu.in' },
  { id:'m13', name:'Jeydarsana J',      initials:'JJ', register_number:'2403717673722021',  year:'3rd Year', phone:'9361809904', dob:'11/2/2006',  department:'MSC DCS',  position:'Associate Director',       team:'Leadership', admin:true, email:'2403717673722021@cit.edu.in' },
  { id:'m14', name:'K.Vijayaganth',     initials:'KV', register_number:'2503717674421056',  year:'2nd Year', phone:'9042418924', dob:'10/15/2007', department:'MSC AIML', position:'Technical Consultant',     team:'Technical', email:'2503717674421056@cit.edu.in' },
  { id:'m15', name:'Kalaiselvan K',     initials:'KK', register_number:'2403717674421020',  year:'3rd Year', phone:'9385526619', dob:'2/17/2007',  department:'MSC AIML', position:'Associate Director',       team:'Leadership', admin:true, email:'2403717674421020@cit.edu.in' },
  { id:'m16', name:'Keerthana V',       initials:'KV', register_number:'2403717674422021',  year:'3rd Year', phone:'9384633454', dob:'11/27/2006', department:'MSC AIML', position:'Program Manager',          team:'Program Management', email:'2403717674422021@cit.edu.in' },
  { id:'m17', name:'Lakshana R',        initials:'LR', register_number:'2403717674422025',  year:'3rd Year', phone:'6380179511', dob:'12/30/2006', department:'MSC AIML', position:'External Affairs',         team:'Public Relations', email:'2403717674422025@cit.edu.in' },
  { id:'m18', name:'Lathikka MA',       initials:'LM', register_number:'2403717673822026',  year:'3rd Year', phone:'7550303299', dob:'2/22/2007',  department:'MSC DS',   position:'Program Management Lead',  team:'Program Management', email:'2403717673822026@cit.edu.in' },
  { id:'m19', name:'NESIKA S',          initials:'NS', register_number:'2403717672622034',  year:'3rd Year', phone:'9150007599', dob:'7/6/2007',   department:'MSC SS',   position:'Treasurer',                team:'Finance', email:'2403717672622034@cit.edu.in' },
  { id:'m20', name:'Nikhil S S',        initials:'NS', register_number:'2303717610621107',  year:'4th Year', phone:'9148935974', dob:'9/10/2005',  department:'BE ECE',   position:'Chief Architect',          team:'Leadership', email:'2303717610621107@cit.edu.in' },
  { id:'m21', name:'NITHISH V',         initials:'NV', register_number:'2403717674421032',  year:'3rd Year', phone:'9976466119', dob:'5/4/2007',   department:'MSC AIML', position:'Treasurer',                team:'Finance', email:'2403717674421032@cit.edu.in' },
  { id:'m22', name:'R.Rochana',         initials:'RR', register_number:'2503717674422042',  year:'2nd Year', phone:'7358971785', dob:'6/2/2007',   department:'MSC AIML', position:'Designer',                 team:'Design', email:'2503717674422042@cit.edu.in' },
  { id:'m23', name:'Rithika M',         initials:'RM', register_number:'2503717674422038',  year:'2nd Year', phone:'9894520802', dob:'2/8/2007',   department:'MSC AIML', position:'Designer',                 team:'Design', email:'2503717674422038@cit.edu.in' },
  { id:'m24', name:'SAADHIA H',         initials:'SH', register_number:'2503717610422046',  year:'2nd Year', phone:'6369056162', dob:'3/5/2008',   department:'BE CSE',   position:'Public Relations Team',    team:'Public Relations', email:'2503717610422046@cit.edu.in' },
  { id:'m25', name:'SAMIKSHA PM',       initials:'SP', register_number:'2403717674422044',  year:'3rd Year', phone:'9597730926', dob:'8/19/2006',  department:'MSC AIML', position:'Head of Design',           team:'Design', email:'2403717674422044@cit.edu.in' },
  { id:'m26', name:'Shane Israel N',    initials:'SI', register_number:'2403717674421050',  year:'3rd Year', phone:'8015486108', dob:'6/23/2006',  department:'MSC AIML', position:'Executive Director',       team:'Leadership', admin:true, email:'2403717674421050@cit.edu.in' },
  { id:'m27', name:'SHRI SUNDARAM AC',  initials:'SS', register_number:'2503717610621054',  year:'2nd Year', phone:'9444109842', dob:'8/14/2007',  department:'BE ECE',   position:'Technical Consultant',     team:'Technical', email:'2503717610621054@cit.edu.in' },
  { id:'m28', name:'THEEBIKASRI J',     initials:'TJ', register_number:'2403717674422056',  year:'3rd Year', phone:'6374967172', dob:'9/8/2006',   department:'MSC AIML', position:'Executive Director',       team:'Leadership', admin:true, email:'2403717674422056@cit.edu.in' },
  { id:'m29', name:'Madhumitha N',      initials:'MD', register_number:'71762334022',       year:'4th Year', phone:'7708950496', dob:'9/8/2005',   department:'MSC AIML', position:'Chief Architect',          team:'Leadership', admin:true, email:'71762334022@cit.edu.in' },
]

// Enriched roster: adds bio + can_mark_attendance derived from admin flag.
export const MEMBERS = RAW.map(m => ({
  ...m,
  is_admin: !!m.admin,
  can_mark_attendance: !!m.admin,
  bio: `${m.position}, SDC · CIT. ${m.year} ${m.department} student.`,
}))

// Names allowed to record attendance (admins).
export const ATTENDANCE_MARKERS = MEMBERS.filter(m => m.is_admin).map(m => m.name)

// All member emails (lowercased) for auth allow-listing.
export const ALLOWED_EMAILS = MEMBERS.map(m => m.email.toLowerCase())

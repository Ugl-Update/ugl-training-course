// Public Supabase settings. The publishable key is designed to be exposed in the
// browser; access is enforced by Row Level Security and the private storage bucket.
window.UGL_CONFIG = {
  url: 'https://fjojwlygbbajfqhdusut.supabase.co',
  key: 'sb_publishable_v0r-1buW7nd7xDQXqj6KOA_apsNbENA',
  bucket: 'course',
  // People sign in with a plain username. Supabase needs an email-shaped id, so the site
  // quietly appends this domain (omar -> omar@ugldispatch.com). No email is ever sent.
  userDomain: 'ugldispatch.com',
  // The gateway and the course helper run in this region, the one the database is in, instead of the
  // region nearest the reader: each of them makes several calls to the database, and from far away
  // every one of those calls crossed the ocean. Remove the line to go back to "nearest the reader"
  // (also the thing to do if this region's functions are ever down: a pinned region is not re-routed).
  fnRegion: 'us-east-1'
};

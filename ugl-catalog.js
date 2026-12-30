// Single source of truth for what is in the course. Used by the portal (index.html)
// and by module.html. Every item lives in exactly one section of the portal:
//   section 'course'    -> a track on the Course tab (counts toward progress)
//   section 'tools'     -> a group on the Tools tab (quick reference, not graded)
//   section 'simulator' -> the Simulator tab
// `path` is the file's location in the private Supabase bucket: .html paths open inside the
// site (module.html); other files open via a signed URL. `soon: true` shows a placeholder.
// `media: true`: the page's pictures come in media/<page>.pack, fetched together with the page.
// To add content: upload the file to Storage > course, then add an entry here.
window.UGL_CATALOG = {
  // road: true shows the track as a road of stops; every other track is listed under "Library".
  tracks: [
    { id: 'road',       title: 'The Life of a Load',  road: true,    desc: 'Start here. Follow one load from the rate confirmation to the POD: learn each stage, see the real messages and photos, then practise.' },
    { id: 'start',      title: 'Basics',              desc: 'Industry basics, who does what, and the reference guide every dispatcher keeps open.' },
    { id: 'workflow',   title: 'Daily Workflow',      desc: 'The routines you repeat every day: updates, rate confirmations, emails and pickups.' },
    { id: 'equipment',  title: 'Equipment Policies',  desc: 'Dispatching policy for each trailer type: what must be confirmed before you give “Good to Go”.' },
    { id: 'hazmat',     title: 'Hazmat',              desc: 'Stop before you book: which loads a carrier can take, how the BOL must look, and what Safety checks before a release.' },
    { id: 'compliance', title: 'Compliance & Safety', desc: 'FMCSA rules, roadside inspections and crash reviews.' }
  ],
  toolGroups: [
    { id: 'load',      title: 'On a load',        desc: 'Ask the course, copy the message, pay the fee, request the EFS, check a customer\'s rules.' },
    { id: 'inbox',     title: 'Email & inbox',    desc: 'Find the right move for any carrier or broker email.' },
    { id: 'weights',   title: 'Weights & limits', desc: 'Check a scale ticket, axle limits, state rules and chain laws.' },
    { id: 'reference', title: 'Reference',        desc: 'The words the team uses and who handles what.' },
    { id: 'safety',    title: 'Safety',           desc: 'Check a BOL for hazmat, and decide what happens after an accident.' }
  ],
  // hidden: true keeps the Simulator out of the site until the real cases are ready.
  simulator: { id: 'simulator', cases: 4, hidden: true },
  items: [
    // ---- Course: the road (in order)
    { id: 'road-0',             section: 'course', media: true, track: 'road',       kind: 'stop',   tag: 'Start here', title: 'Start Here: the world you work in',            path: 'pages/road-0.html',  desc: 'Trucks and trailers, the US map and time zones, the words we use, and how we work in the groups.' },
    { id: 'road-1',             section: 'course', track: 'road',       kind: 'stop',   tag: 'Stage 1',    title: 'Rate confirmation and the road to the shipper', path: 'pages/road-1.html',  desc: 'Prepare the driver for the load and send the right update on the way.' },
    { id: 'road-2',             section: 'course', track: 'road',       kind: 'stop',   tag: 'Stage 2',    title: 'At the shipper',                                path: 'pages/road-2.html',  desc: 'The shipper clock: news at 2 hours, email then call the broker at 3–4. Detention depends on the RC we signed, usually after 2 hours past our appointment.' },
    { id: 'road-3a',            section: 'course', media: true, track: 'road',       kind: 'stop',   tag: 'Stage 3',    title: 'Truck loaded: paperwork and reefer',            path: 'pages/road-3a.html', desc: 'BOL vs RC, the reefer screen and pulp. Good to go or hold?' },
    { id: 'road-3b',            section: 'course', media: true, track: 'road',       kind: 'stop',   tag: 'Stage 3',    title: 'Truck loaded: securement and weight',           path: 'pages/road-3b.html', desc: 'Pallets, straps and the scale: fix the weight before the truck leaves.' },
    { id: 'road-4',             section: 'course', track: 'road',       kind: 'stop',   tag: 'Stage 4',    title: 'Special cases',                                 path: 'pages/road-4.html',  desc: 'Sealed from inside, no seal, the wrong temperature: what the driver does and the sentence the broker gets.' },
    { id: 'road-5',             section: 'course', media: true, track: 'road',       kind: 'stop',   tag: 'Stage 5',    title: 'Pickup email and Good to Go',                   path: 'pages/road-5.html',  desc: 'Which pictures go to the broker for each trailer type, and Good to Go in writing.' },
    { id: 'road-6',             section: 'course', track: 'road',       kind: 'stop',   tag: 'Stage 6',    title: 'In transit',                                    path: 'pages/road-6.html',  desc: 'The 200-mile line, traffic and weather updates, the ETA, and a late truck.' },
    { id: 'road-7',             section: 'course', track: 'road',       kind: 'stop',   tag: 'Stage 7',    title: 'At the receiver: unloading, lumper and late fees', path: 'pages/road-7.html', desc: 'Drop pictures, the lumper and late fee flow, Relay payment and EFS requests.' },
    { id: 'road-8',             section: 'course', track: 'road',       kind: 'stop',   tag: 'Stage 8',    title: 'After unloading',                               path: 'pages/road-8.html',  desc: 'Read the POD, send it to the broker immediately after delivery, and close the load.' },
    { id: 'road-po',            section: 'course', media: true, track: 'road',       kind: 'stop',   tag: 'Power only', title: 'Power only, hook and drop, customer rules',     path: 'pages/road-po.html', desc: 'Broker trailers and their papers, the 5 hook-and-drop patterns, USPS and Al Amin.' },

    // ---- Course: the library
    { id: 'fundamentals',       section: 'course', media: true, track: 'start',      kind: 'deck',   tag: 'Deck',      title: 'Fundamentals',                  path: 'UGL-Fundamentals-Final.html',             desc: 'Start here: industry basics, equipment, Samsara & TMS, Gmail and core paperwork.' },
    { id: 'responsibilities',   section: 'course', track: 'start',      kind: 'policy', tag: 'Checklist', title: 'Load Updater Responsibility Checklist', path: 'pages/responsibilities.html', desc: 'Every step a load updater owns, from the rate confirmation to the completed POD.' },
    { id: 'industry-reference', section: 'course', media: true, track: 'start',      kind: 'deck',   tag: 'Deck',      title: 'Industry Reference Guide',      path: 'UGL-Industry-Reference-Guide-Final.html', desc: 'Freight, equipment, compliance and workflow in one reference deck.' },

    { id: 'updater-guide',      section: 'course', media: true, track: 'workflow',   kind: 'deck',   tag: 'Deck',      title: 'Updater Guide',                 path: 'UGL-UpdaterGuide-Final.html',             desc: 'Load update procedures and the daily updater workflow.' },
    { id: 'read-the-rc',        section: 'course', media: true, track: 'workflow',   kind: 'deck',   tag: 'Deck',      title: 'How To Read The RC',            path: 'UGL-HowToReadTheRC-Final.html',           desc: 'The rate confirmation, walked through line by line.' },
    { id: 'sample-rc',          section: 'course', track: 'workflow',   kind: 'file',   tag: 'PDF',       title: 'Sample Rate Confirmation',      path: 'files/sample-rate-confirmation.pdf',      desc: 'A real rate confirmation to practise reading.' },
    { id: 'send-an-email',      section: 'course', media: true, track: 'workflow',   kind: 'deck',   tag: 'Deck',      title: 'How To Send An Email',          path: 'UGL-HowToSendAnEmail-Final.html',         desc: 'Email workflow for dispatch communications.' },
    { id: 'email-course',       section: 'course', media: true, track: 'workflow',   kind: 'summary', icon: 'mail', tag: 'Course',   title: 'Carrier Dispatch Email Course', path: 'pages/email-course.html',              desc: '10 modules on reading, checking and answering carrier and broker emails, and spotting scams. Real examples and a knowledge check.' },
    { id: 'pickup-checklist',   section: 'course', media: true, track: 'workflow',   kind: 'deck',   tag: 'Deck',      title: 'Pick Up Checklist',             path: 'UGL-PickUpChecklist-Final.html',          desc: 'Step-by-step pickup procedures.' },

    { id: 'policy-dry-van',     section: 'course', track: 'equipment',  kind: 'policy', tag: 'Policy',    title: 'Dry Van Dispatching Policy',    path: 'pages/policy-dry-van.html',               desc: 'Before pickup, in transit and at delivery for dry van loads.' },
    { id: 'policy-reefer',      section: 'course', track: 'equipment',  kind: 'policy', tag: 'Policy',    title: 'Reefer Dispatching Policy',     path: 'pages/policy-reefer.html',                desc: 'Temperature control, cargo handling, pre-trip and paperwork for reefer loads.' },
    { id: 'policy-flatbed',     section: 'course', track: 'equipment',  kind: 'policy', tag: 'Policy',    title: 'Flatbed Dispatching Policy',    path: 'pages/policy-flatbed.html',               desc: 'Equipment, securement, oversize loads and permits for flatbed and step deck.' },
    { id: 'policy-power-only',  section: 'course', track: 'equipment',  kind: 'policy', tag: 'Policy',    title: 'Power Only Dispatching Policy', path: 'pages/policy-power-only.html',            desc: 'Trailer inspection, tracking and return rules for power only loads.' },
    { id: 'trailer-inspection', section: 'course', media: true, track: 'equipment',  kind: 'summary', tag: 'Lesson',  title: 'Power Only: Trailer Inspection', path: 'pages/trailer-inspection.html', desc: 'Brakes, tires, wheels and airbags on a trailer that is not ours, with photos of what to refuse.' },
    { id: 'flatbed-securement', section: 'course', media: true, track: 'equipment',  kind: 'summary', tag: 'Lesson',  title: 'Flatbed Securement and Tarps', path: 'pages/flatbed-securement.html', desc: 'How many straps or chains, edge protectors, tarps, rechecks and oversize signs, with practice.' },
    { id: 'van-reefer-claims', section: 'course', media: true, track: 'equipment',  kind: 'summary', tag: 'Lesson',  title: 'Reefer and Van: Prevent the Claim', path: 'pages/van-reefer-claims.html', desc: 'The seal, a broken seal on the road, a driver without hours, and the cargo insurance limit.' },
    { id: 'cargo-claims',       section: 'course', track: 'equipment',  kind: 'file',   tag: 'PDF',       title: 'Preventing Cargo Claims',       path: 'files/cargo-claims-presentation.pdf',     desc: '28-slide presentation on avoiding claims on reefer, flatbed and PO loads.' },

    { id: 'hazmat-guide',       section: 'course', track: 'hazmat',     kind: 'summary', tag: 'Guide',     title: 'Hazmat Loads: Stop Before You Book', path: 'pages/hazmat-guide.html',            desc: 'Which loads need placards, how a hazmat BOL must read, what moves without placards, a load checker and an 8-question quiz.' },
    { id: 'hazmat-our-rules',   section: 'course', track: 'hazmat',     kind: 'policy', tag: 'Policy',    title: 'Our Hazmat Rules',              path: 'pages/hazmat-our-rules.html',             desc: 'What we haul and refuse, where hazmat hides on the paper, real cases and 10 practice loads.' },
    { id: 'hazmat-checklist',   section: 'course', track: 'hazmat',     kind: 'policy', tag: 'Checklist', title: 'Hazmat Release Checklist',      path: 'pages/hazmat-checklist.html',             desc: 'For Safety: what to check on the load and the carrier before a release, and what to do if the load is already booked.' },

    { id: 'fmcsa-summary',      section: 'course', track: 'compliance', kind: 'summary', tag: 'Summary',  title: 'FMCSA Compliance Manual 2026',  path: 'pages/fmcsa-summary.html',                desc: 'The 1,020-page manual in a 10-page summary: who is covered, drivers, testing, hours of service, vehicles, accidents and CSA.' },
    { id: 'dot-levels',         section: 'course', track: 'compliance', kind: 'ref',    tag: 'Reference', title: 'DOT Inspection Levels',         path: 'pages/dot-levels.html',                   desc: 'What is examined in each of the Level I to VI roadside inspections.' },
    { id: 'cpdp-guide',         section: 'course', track: 'compliance', kind: 'file',   tag: 'PDF',       title: 'CPDP Eligibility Guide',        path: 'files/cpdp-eligibility-guide.pdf',        desc: 'FMCSA crash types eligible for a preventability review. 15 pages.' },

    // ---- Tools
    { id: 'ask',                section: 'tools',  group: 'load',       kind: 'tool',   icon: 'search', tag: 'Ask',       title: 'Ask the Course',         path: 'pages/ask.html',                          desc: 'Type what is happening or what you want to know; the course answers with the passage that covers it, and the AI helper can explain it.' },
    { id: 'message-builder',    section: 'tools',  group: 'load',       kind: 'tool',   icon: 'chat',  tag: 'Builder',    title: 'Message Builder',        path: 'pages/message-builder.html',              desc: 'Every update and email template the team uses. Find the moment, press Copy, fill in the dots in Gmail or Telegram.' },
    { id: 'fee-flow',           section: 'tools',  group: 'load',       kind: 'tool',   icon: 'clock', tag: 'Step by step', title: 'Lumper and Late Fees', path: 'pages/fee-flow.html',                     desc: 'The facility wants a fee paid: the steps, the emails, and timers for when to call and when to request an EFS.' },
    { id: 'efs-request',        section: 'tools',  group: 'load',       kind: 'tool',   icon: 'card',  tag: 'Builder',    title: 'EFS Request Builder',    path: 'pages/efs-request.html',                  desc: 'Company expense or load fee, in the EFS group\'s format, with the proof each one needs.' },
    { id: 'customer-rules',     section: 'tools',  group: 'load',       kind: 'tool',   icon: 'list',  tag: 'Rules',      title: 'Customer Rules',         path: 'pages/customer-rules.html',               desc: 'USPS and Al Amin, case by case: what to collect and the message to send.' },
    { id: 'email-answers',      section: 'tools',  group: 'inbox',      kind: 'tool',   icon: 'search', tag: 'Search',    title: 'Email Quick Answers',    path: 'pages/email-answers.html',                desc: 'Type what is happening in the inbox and get one clear answer. Also checks if a setup sender is real.' },
    { id: 'fix-the-weight',     section: 'tools',  group: 'weights',    kind: 'tool',   icon: 'calc',  tag: 'Calculator', title: 'Fix the Weight',         path: 'pages/fix-the-weight.html',               desc: 'Turn an overweight scale ticket into tandem and fifth-wheel moves, and a fuel limit.' },
    { id: 'axle-weights',       section: 'tools',  group: 'weights',    kind: 'tool',   icon: 'table', tag: 'Table',      title: 'Axle Weights by State',  path: 'pages/axle-weights.html',                 desc: 'Single and tandem axle limits and bridge settings for 53 ft trailers.' },
    { id: 'state-limits',       section: 'tools',  group: 'weights',    kind: 'tool',   icon: 'map',   tag: 'Table',      title: 'Legal Limits by State',  path: 'pages/state-limits.html',                 desc: 'Length, width, height, overhang and weight limits, state by state.' },
    { id: 'chain-laws',         section: 'tools',  group: 'weights',    kind: 'file',   icon: 'snow',  tag: 'PDF',        title: 'Chain Laws',             path: 'files/chain-laws.pdf',                    desc: 'Chain requirements by state for trailer and drive axles.' },
    { id: 'glossary',           section: 'tools',  group: 'reference',  kind: 'tool',   icon: 'book',  tag: 'Search',     title: 'Glossary',               path: 'pages/glossary.html',                     desc: 'Every word and abbreviation the team uses, in plain English.' },
    { id: 'who-to-tag',         section: 'tools',  group: 'reference',  kind: 'tool',   icon: 'users', tag: 'Reference',  title: 'Who to Tag',             path: 'pages/who-to-tag.html',                   desc: 'Which team handles fuel, maintenance, ELD, EFS and the rest.' },
    { id: 'check-bol',          section: 'tools',  group: 'safety',     kind: 'tool',   icon: 'alert', tag: 'Photo check', title: 'Check a BOL for Hazmat', path: 'pages/check-bol.html',                  desc: 'Add a photo of the BOL: is it hazmat, does it need placards, and is the paper correct.' },
    { id: 'accident-test',      section: 'tools',  group: 'safety',     kind: 'tool',   icon: 'alert', tag: 'Check',      title: 'Post-Accident Test Check', path: 'pages/accident-test.html',              desc: 'Four questions to decide whether a drug test is required.' },

    // ---- Simulator
    { id: 'simulator',          section: 'simulator', hidden: true,     kind: 'sim',    tag: 'Simulator',  title: 'Work Simulator',         path: 'pages/simulator.html',                    desc: 'Broker emails and driver Telegram chats arrive one by one. Decide, reply, and get scored.' }
  ]
};

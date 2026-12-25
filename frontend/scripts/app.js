/* FS AI — shared real data + helpers. Browser globals; no server, no fake data. */
(function () {
  'use strict';

  /* General-information disclaimer for health + finance articles — the same
     wording the API returns in its `disclaimer` field for those divisions. */
  var GENERAL_DISCLAIMER = 'General information only — not medical/financial advice. Consult a qualified professional.';

  /* One line-icon set for the whole site (unslop run 2026-11-20): hand-drawn
     inline SVG, 24x24 viewBox, 1.5 stroke, currentColor. No emoji anywhere.
     The `icon` field on each division below now holds the icon name. */
  var ICON_PATHS = {
    car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
    cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>',
    smartphone: '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
    banknote: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    sliders: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    graduation: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    menu: '<line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    bookmark: '<path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22v-8h6v8"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    wrench: '<path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.7-3.7z"/>',
    /* Footer social brand marks (icons-only footer, owner order
       2026-11-27): same 1.5-stroke line language as the rest of the
       set — YouTube / Instagram are the Feather glyphs, Pinterest is a
       circled P, Threads is the @ sign. No emoji, no icon font, no CDN. */
    youtube: '<path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>',
    instagram: '<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>',
    pinterest: '<circle cx="12" cy="12" r="10"/><path d="M9 20V7h3a3.5 3.5 0 0 1 0 7H9"/>',
    threads: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>'
  };
  /* Filled brand marks — GitHub's octocat cannot be drawn recognisably
     as a 1.5-stroke line icon, so it keeps its canonical filled mark
     (same 24x24 viewBox, currentColor, no external asset). */
  var BRAND_FILL_PATHS = {
    github: '<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>'
  };
  function brandIcon(name) {
    return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + (BRAND_FILL_PATHS[name] || '') + '</svg>';
  }
  function svgIcon(name, cls) {
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON_PATHS[name] || '') + '</svg>';
  }
  /* Field-guide index number — the signature detail (unslop run 2026-11-20):
     every guide carries a quiet mono number, "No. 04". Kept for
     backwards-compatible callers; reader-facing displays now use the
     per-division topic number below. */
  function articleNo(id) {
    return 'No. ' + String(id).padStart(2, '0');
  }
  /* Article pictures (owner order 2026-11-27): one original illustration
     per article, stored at /images/articles/article-<id>.jpg. The path is
     derived from the id — no bundle field, no D1 column — so it works for
     static articles and live-merged ones alike, and a draft's picture is
     already in place the moment it publishes. */
  function articleImage(a) {
    if (!a || !a.id) return '';
    return '/images/articles/article-' + a.id + '.jpg';
  }
  /* Per-division topic number (owner order 2026-11-27): the article's
     position within its own division's PUBLISHED articles, creation order
     (oldest = 1), computed at render time — no stored number, so a new
     publish shifts later numbers automatically. Articles are sorted by
     date ascending, ties by id ascending (ids rise with creation). Returns
     null when the article is not in the list (e.g. a draft) — callers must
     not render a number for it. The input list is never mutated. */
  function divisionTopicNo(article, list) {
    var items = Array.isArray(list) ? list : ARTICLES;
    if (!article) return null;
    var same = items.filter(function (x) { return x.division === article.division; });
    same.sort(function (x, y) {
      if (x.date !== y.date) return x.date < y.date ? -1 : 1;
      return x.id - y.id;
    });
    for (var i = 0; i < same.length; i++) {
      if (same[i].id === article.id) return i + 1;
    }
    return null;
  }
  /* Round 2 (2026-11-20): coded illustration plates. Each division gets a
     flat-colour plate carrying a large hand-drawn line scene of its own
     object — the division icon, drawn big, plus a small scene (road, coins,
     pulse line) in the same white line. No gradients, no glows, no stock,
     no generated images: every shape is coded here, in the division's own
     flat colour. The scene sits left, the big icon right. */
  var DIVISION_SCENES = {
    car: '<circle cx="112" cy="20" r="7"/><line x1="100" y1="78" x2="220" y2="78"/><line x1="104" y1="62" x2="116" y2="62"/><line x1="122" y1="68" x2="134" y2="68"/>',
    cpu: '<rect x="100" y="18" width="10" height="10"/><rect x="118" y="18" width="10" height="10"/><rect x="100" y="36" width="10" height="10"/><line x1="96" y1="66" x2="140" y2="66"/>',
    smartphone: '<path d="M116 58 a12 12 0 0 1 24 0"/><path d="M122 58 a6 6 0 0 1 12 0"/><circle cx="128" cy="58" r="2.5" fill="currentColor" stroke="none"/>',
    banknote: '<circle cx="116" cy="54" r="12"/><circle cx="116" cy="54" r="5"/><circle cx="138" cy="62" r="8"/>',
    send: '<path d="M96 74 C120 50 140 78 158 46" stroke-dasharray="5 5"/><circle cx="96" cy="74" r="3" fill="currentColor" stroke="none"/>',
    sliders: '<line x1="96" y1="26" x2="140" y2="26"/><line x1="96" y1="48" x2="140" y2="48"/><line x1="96" y1="70" x2="140" y2="70"/><circle cx="112" cy="26" r="4.5" fill="currentColor" stroke="none"/><circle cx="128" cy="48" r="4.5" fill="currentColor" stroke="none"/><circle cx="106" cy="70" r="4.5" fill="currentColor" stroke="none"/>',
    heart: '<polyline points="96,54 112,54 120,38 130,66 138,54 150,54"/><circle cx="100" cy="24" r="3"/>',
    graduation: '<rect x="96" y="66" width="48" height="10" rx="2"/><rect x="102" y="54" width="36" height="10" rx="2"/><line x1="96" y1="40" x2="134" y2="40"/>'
  };
  /* Division index number, in DIVISIONS order: Automotive is No. 01. */
  function divisionNo(id) {
    var i = DIVISIONS.findIndex(function (d) { return d.id === id; });
    return 'No. ' + String(i + 1).padStart(2, '0');
  }
  function divisionArt(id, aspect) {
    var d = DIVISIONS.find(function (x) { return x.id === id; });
    if (!d) return '';
    /* Art is anchored right (xMax): on narrow plates the icon — the
       identity — is never cropped, and the scene beside it survives; the
       left of the plate stays flat colour. The banner passes 'meet' so its
       very wide, short band shows the whole scene instead of slicing it. */
    return '<svg class="div-plate-art" viewBox="0 0 240 96" preserveAspectRatio="' + (aspect || 'xMaxYMid slice') + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<g opacity="0.55">' + (DIVISION_SCENES[d.icon] || '') + '</g>' +
      '<g transform="translate(156,18) scale(2.5)">' + (ICON_PATHS[d.icon] || '') + '</g></svg>';
  }
  /* One flat-colour plate: the division colour as a solid band, the white
     line scene on it, and the field-guide index number on a dark chip. */
  function divisionPlate(d, no, cls, aspect) {
    return '<div class="div-plate' + (cls ? ' ' + cls : '') + '" style="background:' + d.color + '">' + divisionArt(d.id, aspect) +
      '<span class="div-plate-no">' + esc(no || divisionNo(d.id)) + '</span></div>';
  }

  /* Round 2 (2026-11-20): each division now has its OWN flat colour, so a
     card is recognisable at a glance — blue/green/amber were shared by two
     or three divisions before. Colours are flat fills only, never gradients. */
  var DIVISIONS = [
    { id: 'automotive', name: 'Automotive', short: 'Automotive', tagline: 'Cars, bikes and the road ahead.', description: 'Practical guides to buying, maintaining and understanding cars and motorcycles — from EV charging to warning lights.', icon: 'car', color: '#2878FF', articleCount: 12 },
    { id: 'ai-technology', name: 'AI & Technology', short: 'AI & Technology', tagline: 'AI explained in plain English.', description: 'Beginner-friendly explainers and honest guides to free AI tools that actually save time.', icon: 'cpu', color: '#19C37D', articleCount: 2 },
    { id: 'gadgets-electronics', name: 'Gadgets & Electronics', short: 'Gadgets & Electronics', tagline: 'Buy the right device, once.', description: 'Buying guides for phones, laptops and tablets — what matters, what does not, and what to pay.', icon: 'smartphone', color: '#F5A623', articleCount: 2 },
    { id: 'finance-money', name: 'Finance & Money', short: 'Finance & Money', tagline: 'Money, explained simply.', description: 'Budgeting, saving and borrowing explained in plain language — no jargon, no promises.', icon: 'banknote', color: '#12A594', articleCount: 3 },
    { id: 'travel-lifestyle', name: 'Travel & Lifestyle', short: 'Travel & Lifestyle', tagline: 'Travel well, spend wisely.', description: 'Budget trips, road-trip checklists and planning guides for travel that fits your pocket.', icon: 'send', color: '#E85D3D', articleCount: 2 },
    { id: 'digital-tools', name: 'Digital Tools', short: 'Digital Tools', tagline: 'Free tools, ready to use.', description: 'Converters and calculators you can use today — no sign-up, no download, no cost.', icon: 'sliders', color: '#9D6BC4', articleCount: 1 },
    { id: 'health-wellness', name: 'Health & Wellness', short: 'Health & Wellness', tagline: 'Small steps, every day.', description: 'Beginner fitness and wellbeing guides — walking, home workouts and habits that stick.', icon: 'heart', color: '#D64570', articleCount: 2 },
    { id: 'education-learning', name: 'Education & Learning', short: 'Education & Learning', tagline: 'Learn a new skill in 30 days.', description: 'Practical learning guides for digital skills — structured, realistic and free to start.', icon: 'graduation', color: '#A9805B', articleCount: 1 }
  ];

  var ARTICLES = [
    { id: 1, title: "EV Charging at Home: A Complete Beginner's Guide", division: 'Automotive', category: 'Electric Vehicles', date: '2026-11-01', excerpt: 'Home chargers, charging speeds, costs and safety — everything a first-time EV owner needs before plugging in.' , body: `<p>Charging an electric car at home is one of the simplest parts of owning one, once you understand how it works. Instead of visiting a fuel station, you plug in when you arrive home and wake up to a car that is ready for the day. This guide explains the basics in plain language, so you can set up home charging safely and use it with confidence.</p><p>Home charging is convenient because it fits into your normal routine. Most daily driving uses only a small part of the battery, so an overnight charge is usually enough to cover the next day. You do not need to wait beside the car while it charges. You plug in, lock the car, and let it charge while you rest.</p><h2>How Home Charging Works</h2><p>An electric car stores energy in a large battery. A home charger sends electricity from your home supply into that battery. The car controls the charging process and stops when the battery reaches the level you have set. Many cars let you set a target charge level and a charging schedule through the dashboard or a phone app.</p><p>Charging speed depends on several things, including the type of charger, the wiring in your home, and the car itself. A standard household outlet charges slowly and is best suited to drivers who travel short distances each day. A dedicated home charger, installed on its own circuit, charges noticeably faster and is the usual choice for regular use. Your owner's manual and the charger instructions will explain what your car supports.</p><h2>Choosing a Home Charger</h2><p>Start by thinking about how you drive. If your daily trips are short and the car can sit plugged in overnight, a simple setup may be enough. If you drive long distances, charge at irregular times, or want a tidier and more permanent installation, a dedicated wall-mounted charger is usually the better option.</p><p>Choose a charger that is made for your car and your home electrical system. Check that it is suitable for outdoor use if it will be mounted outside, and that the cable is long enough to reach the car comfortably without stretching across a walkway.</p><p>Ask a qualified electrician to check your home wiring before you buy or install anything. The electrician can confirm whether your existing supply can support a charger, whether a separate circuit is needed, and where the charger should be placed. This is not a job to do yourself unless you are qualified, because a mistake with home wiring can damage the car, the charger, or your home.</p><h2>What It Costs to Run</h2><p>Home charging is usually cheaper than using public fast chargers, because home electricity is normally priced for household use. The exact cost depends on your electricity tariff, how much you drive, and how efficiently your car uses energy. Your electricity bill will show how much you use, and many cars report how much energy each charge has added.</p><p>Some electricity tariffs offer lower rates at night. If your tariff works that way, scheduling the car to charge overnight can reduce the cost. Check the terms of your tariff first, and set the schedule in the car or charger so it charges during the cheaper hours. You do not need to stay awake to start it.</p><p>There is also a one-off cost for the charger and its installation. Prices vary by model and by the work needed in your home, so ask for a written quote from a qualified installer before you commit. The quote should cover the charger, the wiring, the installation work, and any safety devices that are required.</p><h2>Charging Safely at Home</h2><p>Safety comes first with any electrical equipment. Always follow the instructions that came with your car and your charger. Keep the charger and cable dry, clean, and free from damage. Do not use a charger with a cracked plug, a frayed cable, or signs of overheating, such as discolouration or a burning smell. If you notice any of these signs, stop using it and get it checked by a qualified person.</p><p>Do not use a long extension lead to reach the car, and do not plug a charger into a damaged or loose socket. The charger should plug directly into a suitable outlet or be wired in by an electrician. Keep the charging area clear, and store the cable neatly when it is not in use so it does not get run over or damaged.</p><p>Follow the owner's manual for your car, and get a qualified electrician for any electrical installation or repair work. If you are unsure about anything, ask a qualified electrician or the car manufacturer before you use the charger again. It is always better to pause and ask than to risk damage or injury.</p><h2>A Simple Daily Routine</h2><p>Make charging part of your evening routine. Park, plug in, and check that charging has started. Many cars show a light or a message on the dashboard to confirm this. In the morning, unplug the cable, store it properly, and close the charging port cover before you drive away.</p><p>Home charging is at its best when it is simple, safe, and routine. Choose the right charger for your driving, have it installed by a qualified electrician, and follow the manual. Once it is set up, plugging in at home becomes as natural as charging a phone.</p>`},
    { id: 2, title: 'Car Maintenance Checklist: 12 Things to Check Every Month', division: 'Automotive', category: 'Maintenance', date: '2026-11-01', excerpt: 'Twelve simple monthly checks — oil, tyres, brakes, lights and fluids — that prevent expensive repairs.' , body: `<p>This car maintenance checklist lists 12 things to check every month. A short monthly check can stop small faults from growing into big repair bills. You do not need to be a mechanic to do these checks. You need a few minutes, a clean cloth, and a look at your car once a month. Do the checks when the car is parked on level ground and the engine is cool. </p><h2>1. Engine Oil</h2><p>Remove the dipstick and wipe it clean with a cloth. Put it back in fully, then take it out to check the level. The oil should sit between the marks on the dipstick. If it is low, top it up with the grade of oil your owner's manual recommends. Very dark or gritty oil may mean a service is due. </p><h2>2. Tyres and Tyre Pressure</h2><p>Check the pressure in all four tyres, including the spare if you have one. The correct pressure is listed in the owner's manual or on a sticker inside the driver's door. Check the tread for wear and look for cuts, bulges, or objects stuck in the rubber. Uneven wear can mean the wheels need attention. </p><h2>3. Brakes</h2><p>Listen and feel as you drive. Squealing, grinding, or a brake pedal that feels soft, spongy, or vibrates can all be signs of wear. Look through the wheels if you can see the brake pads, and check the brake fluid level under the bonnet. Do not attempt brake repairs yourself. Get a qualified mechanic to inspect the brakes if anything feels or sounds wrong. </p><h2>4. Lights</h2><p>Turn on the headlights, indicators, brake lights, reverse lights, and hazard lights, and check each one. Ask someone to stand behind the car while you press the brake pedal, or park near a wall and watch the reflection. Replace any bulb that has failed, and clean dirty lenses so the lights stay bright. </p><h2>5. Coolant</h2><p>Check the coolant level in the reservoir when the engine is cold. It should sit between the minimum and maximum marks. Never open a hot radiator cap, because hot coolant can spray out and cause serious burns. If the level keeps dropping, have the cooling system checked for a leak. </p><h2>6. Windscreen Washer Fluid</h2><p>Top up the washer fluid so you can always clean the windscreen. Check that the washer jets spray properly and that the wiper blades clear the glass without streaking, smearing, or squeaking. Replace worn wiper blades promptly, because a clear windscreen matters most in rain. </p><h2>7. Battery</h2><p>Look at the battery terminals for corrosion, which often appears as a white or green crust. Make sure the battery connections are tight. Check the battery hold-down. If the engine turns over slowly when you start the car, or the lights seem dim, have the battery tested by a qualified mechanic. </p><h2>8. Power Steering Fluid</h2><p>If your car uses power steering fluid, check the level in its reservoir and look for leaks around the hoses. Low fluid can make the steering feel heavy or noisy. Many newer cars use electric power steering and have no fluid to check. Your owner's manual will tell you which type your car has. </p><h2>9. Belts and Hoses</h2><p>Look at the belts under the bonnet for cracks, fraying, or a glazed shine. Press a hose gently. It should feel firm, not soft, swollen, or brittle. A failed belt or hose can stop the car suddenly, so report any damage to a mechanic before it breaks. </p><h2>10. Air Filter</h2><p>A dirty air filter can reduce performance and increase fuel use. Take it out and hold it up to the light. If you cannot see light through it, it is full of dust. Clean it or fit a new one. Your owner's manual shows where it sits and how often it should be changed. </p><h2>11. Under the Car</h2><p>Look under the car for leaks. A small amount of clear water under the car after using the air conditioning is normal. Oil, coolant, or fuel on the ground is not normal and should be checked by a mechanic. Check the exhaust for leaks and damage. </p><h2>12. Interior and Safety Equipment</h2><p>Check each belt for wear. Each belt must click in well. Test the horn. Clean the mirrors. Check the spare tyre, jack, and triangle. Look for warning lights. The dashboard warning lights are part of the monthly check. </p><p>Write down each fault you find. A small leak, a worn tyre, or a weak battery is cheaper and easier to fix now than after it fails on the road. Follow the owner's manual for your car, and get a qualified mechanic for brake work and any repair you are not sure about. A monthly check is a simple habit, and it is one of the best ways to keep your car reliable.</p><p>Related reading: <a href="/pages/article?id=5">How to Read Your Car's Warning Lights</a></p>`},
    { id: 3, title: 'Hybrid vs Petrol: Which Saves You More in 2026?', division: 'Automotive', category: 'Buying Guide', date: '2026-11-02', excerpt: 'Fuel, servicing and resale compared honestly, so you can see which one really costs less over five years.' , body: `<p>Choosing between a hybrid and a petrol car is a practical decision, not just a question of fuel. A hybrid uses a petrol engine together with an electric motor and a battery, while a petrol car relies on its engine alone. Over five years, the real cost includes fuel, servicing, insurance, and what the car is worth when you sell it. This guide compares those costs honestly, so you can decide which suits your driving.</p><h2>How a Hybrid Works</h2><p>A hybrid charges its own battery while you drive, using the engine and the energy recovered when you slow down. You do not plug it in. The electric motor helps the engine at low speeds and when pulling away, which is where a petrol engine often uses the most fuel. On a steady motorway run, the difference is smaller, because the engine does most of the work in both types of car.</p><p>This means a hybrid usually saves the most fuel in town driving, with frequent stops and slow traffic. If most of your driving is short urban trips, the savings can be noticeable. If most of your driving is long motorway journeys at a steady speed, the fuel saving is likely to be modest. Think about your own journeys before you decide.</p><h2>Fuel Costs Over Five Years</h2><p>Fuel is the most obvious difference, but it is not the only one. A hybrid generally uses less fuel in town, which adds up over five years of daily driving. The size of the saving depends on how far you drive, how much of that driving is in town, and how you drive. Smooth driving with gentle acceleration helps both types of car use less fuel.</p><p>To compare fairly, work out your own annual distance and your mix of town and motorway driving. Then look at the fuel use figures for the specific models you are considering, and use the same driving pattern for both. A hybrid that saves fuel on paper may save little if your driving is mostly motorway, and a petrol car may cost more than you expect if your driving is mostly in town.</p><h2>Servicing and Maintenance</h2><p>Servicing costs are often similar for the two types, but there are differences worth knowing. A hybrid has extra parts, including a battery and an electric motor, so some repairs can be more specialised. However, the brakes on a hybrid often last longer, because the electric motor helps slow the car and reduces wear on the brake pads.</p><p>Petrol cars have a simpler drivetrain, and most mechanics are familiar with them. That can make some repairs easier to arrange. For either type, follow the service schedule in the owner's manual and use a qualified mechanic. Skipping services to save money usually costs more later, because small problems are found too late.</p><p>Ask about the warranty on the hybrid battery before you buy. The length of cover and the terms vary by manufacturer, so read the details and keep the service history complete. A full service history also helps when you sell the car.</p><h2>Buying Price and Resale Value</h2><p>A hybrid often costs more to buy than a similar petrol car. That higher purchase price is the main reason a hybrid does not always save money overall. The fuel saving has to be large enough, over the years you keep the car, to cover the extra amount you paid at the start.</p><p>Resale value matters too. Demand for hybrids has grown as more drivers look for lower fuel costs, and that can help a hybrid hold its value. But resale values change with the market, with fuel prices, and with new models, so no one can promise what a car will be worth in five years. Treat resale as an estimate, not a guarantee.</p><p>Work out the total cost for your own situation. Add the purchase price, the fuel you expect to use, servicing, insurance, and any tax or charges that apply where you live. Then subtract a realistic resale value. Do this for both cars using the same assumptions, and the better choice for your driving will become clear.</p><h2>Which One Suits You?</h2><p>A hybrid is often the better choice if you drive mainly in town, cover a reasonable distance each year, and plan to keep the car long enough for the fuel saving to matter. A petrol car may be the better choice if you drive mainly on motorways, cover a low annual distance, or want the lowest purchase price and the simplest maintenance.</p><p>Test drive both types on roads like the ones you use every day. Notice how each car feels in traffic, how quiet it is, and how easy it is to drive. Comfort and confidence matter as much as cost, because you will live with the car every day.</p><p>There is no single right answer. A hybrid saves fuel in the right conditions, but it costs more to buy. A petrol car costs less at the start, but it may cost more in fuel. Compare the full five-year cost for your own driving, follow the owner's manual for servicing, and choose the car that fits your journeys, your budget, and the way you drive.</p>`},
    { id: 4, title: 'Motorcycle Buying Guide: How to Choose Your First Bike', division: 'Automotive', category: 'Buying Guide', date: '2026-11-02', excerpt: 'Engine size, riding position, safety gear and running costs — a first-bike guide without the sales talk.' , body: `<p>Buying your first motorcycle is exciting, and it is also a decision that deserves care. The right first bike is one you can control confidently, ride comfortably, and afford to run. It is not the fastest or the biggest bike you can buy. This guide explains how to choose well, step by step.</p><h2>Start With Your Licence and Training</h2><p>Before you look at any bike, check what your licence allows you to ride where you live. Different licences limit engine size and power, and the rules vary by country and by age. Make sure you understand the rules that apply to you before you spend any money.</p><p>Good training matters more than the bike itself. A proper training course teaches you how to control the bike, how to read the road, and how to stay safe in traffic. If you are new to riding, complete the training first and practise in a safe place before you ride on busy roads. A confident, well-trained rider is safer on a modest bike than an untrained rider on a powerful one.</p><h2>Choosing the Right Engine Size</h2><p>For a first bike, a smaller engine is usually the wiser choice. A smaller bike is lighter, easier to handle at low speed, and more forgiving when you make a mistake. It is also cheaper to buy, to insure, and to fuel. You can learn good habits on it and move to a larger bike later, when you have more experience.</p><p>A large, powerful bike can be hard to control for a new rider. It accelerates quickly, it is heavier to move at parking speed, and it can be tiring to ride. Many experienced riders recommend starting small and building up. Your first bike should help you learn, not test your limits.</p><p>Think about how you will use the bike. A small bike is ideal for town riding and short trips. If you plan regular motorway journeys, you may need something with enough power to keep up with traffic comfortably. Test ride the bikes you are considering, and notice how each one feels at the speeds you will actually ride.</p><h2>Riding Position and Comfort</h2><p>Sit on the bike before you buy it. Both feet should reach the ground comfortably, and you should be able to reach the handlebars, brakes, and clutch without stretching or straining. The seat should feel comfortable, and the riding position should feel natural, not cramped or stretched out.</p><p>There are different styles of bike, and each one suits a different kind of riding. An upright bike gives you a good view of the road and is comfortable for everyday use. A sporty bike leans you forward, which can be tiring on long rides. A cruiser sits you low with your feet forward, which suits relaxed riding. Choose the position that feels right for your body and your journeys.</p><p>Take your time. Sit on several bikes and practise pushing the bike around. A bike that feels heavy or awkward in a showroom will feel heavier on the road. Comfort and control matter more than looks.</p><h2>Safety Gear Is Not Optional</h2><p>Budget for safety gear before you buy the bike, because you will need it from your first ride. A good helmet that fits properly is the most important item. It should be comfortable, secure, and in good condition. Replace a helmet that has been dropped or involved in a crash, even if it looks fine, because hidden damage can reduce its protection.</p><p>You also need a jacket, gloves, boots, and trousers made for riding. Proper gear protects you from the weather and from injury if you fall. Ordinary clothes, trainers, and thin gloves are not enough. Buy gear that fits well and that you will actually wear on every ride, in all weathers.</p><p>Consider a bike with anti-lock brakes, often called ABS, if it is available. ABS helps prevent the wheels from locking when you brake hard, which can help you stay in control in an emergency. Ask the seller whether the bike has it, and learn how it works before you ride.</p><h2>Running Costs to Plan For</h2><p>A motorcycle can be cheap to run, but you should plan for the full cost. Fuel is usually the smallest part. Insurance for a new rider can be a large cost, so get quotes before you buy, and compare several insurers. The cost depends on the bike, your age, your experience, and where you keep the bike overnight.</p><p>Allow for servicing, tyres, and replacement parts. Tyres wear out and need replacing, and regular servicing keeps the bike safe and reliable. Follow the service schedule in the owner's manual, and use a qualified mechanic for work you cannot do safely yourself. Keep a small reserve for unexpected repairs, especially if you buy a used bike.</p><p>If you buy used, have the bike inspected by a qualified mechanic before you pay. Check the service history, look for signs of crash damage or poor repairs, and make sure the paperwork matches the bike.</p><p>Your first bike should be one you enjoy riding and can afford to keep. Start with proper training, choose a manageable engine size, pick a riding position that fits you, buy good safety gear, and plan for the full running cost. Take your time, test ride before you buy, and follow the owner's manual. A careful first choice makes riding safer and far more enjoyable.</p>`},
    { id: 5, title: "How to Read Your Car's Warning Lights", division: 'Automotive', category: 'Maintenance', date: '2026-11-03', excerpt: 'What each dashboard light means, which ones need immediate action, and which can wait for the workshop.' , body: `<p>This guide shows you how to read your car's warning lights. A red warning light means stop as soon as it is safe. An amber one means get the car checked within days. Green and blue lights only tell you that something is switched on.</p><p>Warning lights use colours to show how urgent a fault is. Red means a fault that can cause damage or danger. Amber or yellow means a fault, or a system working with limits. Green means a system is switched on. Blue means high beam is on. Your owner's manual has the full list for your model. Symbols and colours vary a little between makes, so your handbook has the final word.</p><h2>Lights That Need Immediate Action</h2><p>The oil pressure light is a red oil can symbol, sometimes with a drip. It means the engine is not getting enough oil pressure. Stop, switch off the engine, and check the oil level. Driving on can destroy the engine within minutes. If the level is fine and the light stays on, do not drive.</p><p>The brake system light is an exclamation mark in a circle, or the word BRAKE. First check that the handbrake is fully released. If the light stays on, the brake fluid may be low or the system has a fault. If the light stays on, stop when it is safe and have the car checked before you drive on.</p><p>The battery light looks like a battery. It means the battery is no longer being charged. Switch off everything you do not need and stop somewhere safe, or head straight to the nearest garage. The engine can cut out, and it may not start again once it is switched off.</p><p>The temperature light looks like a thermometer in waves. It means the engine is overheating. Stop as soon as it is safe and switch off the engine. Never open a hot coolant cap. Let the engine cool before you touch anything.</p><h2>Lights That Mean Check Soon</h2><p>The engine management light means the engine computer has found a fault. A steady light means the car still drives normally, so get the code read soon. A flashing light means the engine is misfiring badly right now. Slow down and get to a garage. If the car shakes or loses power, stop.</p><p>The tyre pressure light looks like a horseshoe with an exclamation mark. It means one or more tyres have lost pressure. Check all four tyres and inflate them. Check a tyre that keeps losing air.</p><p>The ABS light means the system that stops the wheels locking is off. Normal brakes still work, but the wheels can lock under hard braking. Drive gently and get the car checked within days.</p><h2>Other Common Lights</h2><p>The airbag light looks like a seated person with a circle in front. It means one or more airbags or belt tensioners may not work in a crash. Have the airbag system checked soon. Refuel when the fuel light comes on. Keep the washer fluid topped up. Fasten your seat belt first.</p><p>The stability control light means the system is working on a slippery road. If the light stays on after you start the car, check the owner's manual. A blue light on the dashboard almost always means high beam is on.</p><h2>What to Do When a Light Comes On</h2><p>Note the colour of the light and whether it flashes. Red or flashing means act now. Amber means soon. If the light is red, pull over where it is safe and switch on the hazard lights. Then look it up in the manual. The manual shows the exact symbol for your car and what the carmaker wants you to do.</p><p>A light that comes on and then goes off can still mean a fault is stored, so have the code read. Note which light came on. Note when it happened.</p><p>Follow the owner's manual for your car, and ask a garage about brake work, engine faults, and any repair you are not sure about. Your owner's manual has the full list of lights for your car.</p><p>Related reading: <a href="/pages/article?id=2">Car Maintenance Checklist: 12 Things to Check Every Month</a></p>`},
    { id: 6, title: 'Fuel Economy: 15 Proven Ways to Save Fuel', division: 'Automotive', category: 'Driving Tips', date: '2026-11-03', excerpt: 'Driving habits, tyre pressure and servicing — fifteen proven ways to cut fuel use without buying a new car.' , body: `<p>Fuel is one of the biggest running costs of owning a car, and small changes in how you drive and look after your vehicle can add up to real savings over a year. You do not need a new car or expensive equipment to use less fuel. Most of the savings come from simple habits, regular checks, and planning your trips a little better. This guide covers fifteen proven ways to cut your fuel use, starting with the ones that cost nothing at all.</p><h2>Start with how you drive</h2><p>Your driving style has the biggest effect on fuel consumption. Smooth, calm driving uses far less fuel than hard acceleration and heavy braking. When you accelerate gently, the engine works less hard and burns less fuel. When you look ahead and slow down early for traffic lights, junctions, and corners, you avoid wasting the energy you have already built up. Keeping a steady speed also helps, especially on longer journeys where constant speeding up and slowing down adds up quickly. Try to keep your speed moderate and consistent, and give yourself enough time so you are not rushing. A relaxed driver almost always uses less fuel than a hurried one.</p><h2>Fifteen ways to use less fuel</h2><ul><li><strong>Accelerate gently.</strong> Press the accelerator smoothly and build speed gradually instead of pushing the pedal hard from a standstill. Gentle acceleration is one of the easiest ways to save fuel.</li><li><strong>Look ahead and brake early.</strong> Watch the road ahead, ease off the accelerator early, and let the car slow down naturally before you need the brakes. This keeps momentum and saves fuel.</li><li><strong>Keep a steady speed.</strong> Avoid repeated speeding up and slowing down. On open roads, a steady pace uses less fuel than constantly changing speed.</li><li><strong>Use cruise control on long trips.</strong> Where your car has cruise control and the road is clear, it can help hold a steady speed and reduce the small speed changes that waste fuel.</li><li><strong>Slow down a little.</strong> Higher speeds use much more fuel, and the difference between a fast cruise and a moderate one can be significant over a long journey. Arriving a few minutes later often costs very little time.</li><li><strong>Remove unnecessary weight.</strong> Clear out heavy items you do not need from the boot and cabin. Extra weight makes the engine work harder, especially in stop-start driving.</li><li><strong>Take off roof racks and boxes when not in use.</strong> Roof loads increase wind resistance and raise fuel use, even when they are empty. Remove them between trips.</li><li><strong>Check tyre pressure regularly.</strong> Under-inflated tyres increase rolling resistance and make the engine work harder. Check pressures at least once a month and before long trips, using the figures in your owner manual or on the door sticker.</li><li><strong>Keep your car serviced.</strong> Follow the service schedule in your owner manual. Clean filters, fresh oil of the correct grade, and a healthy engine all help the car run efficiently.</li><li><strong>Fix warning lights promptly.</strong> A warning light can signal a fault that makes the engine use more fuel. Do not ignore it, get the car checked by a qualified mechanic.</li><li><strong>Plan your trips.</strong> Combine several errands into one journey instead of making many short trips. A warm engine runs more efficiently than a cold one, so fewer cold starts save fuel.</li><li><strong>Avoid idling for long periods.</strong> If you are stopped for more than a minute or so and it is safe to do so, switching the engine off usually saves more fuel than letting it idle.</li><li><strong>Use air conditioning wisely.</strong> Air conditioning puts extra load on the engine. At low speeds, opening a window can be more efficient, at higher speeds, closed windows with air conditioning are usually better.</li><li><strong>Choose the right gear.</strong> In a manual car, change up early and avoid revving the engine hard in low gears. In an automatic, a gentle right foot lets the gearbox choose efficient gears.</li><li><strong>Track your fuel use.</strong> Note your mileage and fuel fill-ups so you can see what works. A simple record helps you spot changes and keeps the savings visible.</li></ul><h2>What to check each month</h2><p>A short monthly routine keeps the savings going. Check tyre pressures, look for uneven tyre wear, and make sure nothing is dragging or rubbing underneath the car. Check that the air filter is not blocked and that fluid levels are correct. Keep a note of your fuel consumption so you can see whether it is improving. If consumption suddenly gets worse without an obvious reason, such as a change in driving or weather, have the car inspected, because a developing fault can waste fuel long before it causes a breakdown.</p><h2>Small savings add up</h2><p>No single tip here will transform your fuel bill overnight, but together they make a real difference. Start with the free habits, such as smooth driving, steady speed, and removing extra weight, then add the monthly checks. Over a year of driving, the savings can pay for a service, a set of tyres, or simply stay in your pocket. Drive calmly, keep the car healthy, and let the small savings add up.</p>`},
    { id: 7, title: 'ADAS Explained: How Driver Assistance Really Works', division: 'Automotive', category: 'Technology', date: '2026-11-04', excerpt: 'Lane assist, automatic braking and adaptive cruise — what ADAS can do, and what it cannot do for you.' , body: `<p>ADAS explained in plain words. This guide shows how driver assistance really works. ADAS is short for Advanced Driver Assistance Systems. These systems watch the road with cameras, radar, and sensors. They warn the driver about hazards. In some cases they brake or steer for a short moment. They can make driving safer and less tiring. But they are not self-driving systems. The driver stays responsible at all times.</p><h2>What ADAS is</h2><p>ADAS is a group of features that help the driver. They do not replace the driver. A camera behind the windscreen, radar units in the bumpers, and sensors around the car feed facts to a computer. The computer reads lane markings, other cars, and people on foot. When it sees a risk, it warns the driver with a sound, a light, or a shake. In some cases it acts on its own for a short moment. Names vary by car maker, so check your owner manual for what your car has.</p><h2>Lane keeping and lane departure warning</h2><p>Lane systems watch the road markings ahead of the car. A lane departure warning alerts you if the car starts to drift out of its lane without the indicator. A lane keeping system gently steers the car back toward the centre of the lane. These systems work best on well-marked roads in good weather. They can struggle with faded markings, roadworks, heavy rain, snow, or sharp bends. They help a driver who is paying attention. They do not steer the car on their own. Keep your hands on the wheel.</p><h2>Automatic emergency braking</h2><p>Automatic emergency braking, often called AEB, watches the road ahead for cars, people on foot, and sometimes cyclists. If a crash looks likely and the driver has not reacted, it first warns the driver. Then it brakes on its own to cut the impact or avoid it. It can help you avoid a rear-end crash. But it has limits. It may not react in time at very high speeds. It can miss a car that is hidden by a hill or a dip. Heavy rain, fog, or a dirty sensor can make it see less well. It is a safety net, not a replacement for a safe gap and watching the road.</p><h2>Adaptive cruise control</h2><p>Adaptive cruise control builds on plain cruise control. It keeps a set gap to the car ahead. You pick a speed, and the system slows down when traffic slows. Then it speeds up again when the road clears. Some cars can handle stop-and-go traffic. This makes daily driving less stressful. But it has limits. It can be slow to react when a car cuts in close. It may miss a stopped car ahead. Sharp curves can confuse it.</p><h2>Other common systems</h2><p>Many cars also have blind spot monitoring. It warns you about a car in the lane beside you. Rear cross traffic alert warns of traffic from the side when you reverse out of a parking space. Parking assistance can steer the car into a space while you work the pedals. A surround-view camera shows the area around the car. Use each system as a second set of eyes, not the only set. Still do a quick shoulder check.</p><h2>What ADAS cannot do</h2><p>ADAS cannot see everything. Sensors can be blocked by dirt, snow, or ice. Cameras can be blinded by low sun. Radar can struggle in very heavy rain. The systems are made for normal road use. They can be confused by roadworks, short-term markings, or a car that acts in a strange way. They do not make the car self-driving. The law still holds the driver responsible. If a system stops, you drive the car yourself. The driver must be ready to take over at once. Stay alert. Keep your hands ready.</p><h2>Using ADAS well</h2><p>To get the most from these systems, learn what your car has before you need it. Read the owner manual and try each feature on a quiet road. Know how to switch each one on and off. Keep the windscreen, cameras, and sensors clean. Have them checked after any crash or windscreen change. A camera that is out of line may not work right. Learn what each warning means. ADAS works best as a co-pilot, not an autopilot.</p><p>Learn which sensors your car uses. Keep those areas clean. Know what makes the system stumble. Then adaptive cruise, lane centering, and automatic emergency braking can make daily driving less stressful.</p><p>Related reading: <a href="/pages/article?id=8">Electric Vehicle Range: What the Numbers Really Mean</a></p>`},
    { id: 8, title: 'Electric Vehicle Range: What the Numbers Really Mean', division: 'Automotive', category: 'Electric Vehicles', date: '2026-11-04', excerpt: 'WLTP range, real-world range and winter range — how to read the numbers before you buy an EV.' , body: `<p>Electric car range numbers can be hard to read. The WLTP figure is a lab number, not a promise of what you get on your roads. Winter driving can change the result again. Range depends on how and where the car is driven.</p><h2>What WLTP range means</h2><p>Most electric cars quote a WLTP range figure. WLTP stands for Worldwide Harmonised Light Vehicles Test Procedure. It is a standard lab test, so different cars can be compared in a fair way. The test runs the car through set speeds, stops, and starts. The lab stays at 23 degrees. The heating and air conditioning are off, and the car carries no extra load. Each car goes through the same test. So the WLTP figure is good for comparing one car with another. It is not a promise of what you get on your own roads. Think of it as a test benchmark, not a promise of daily range.</p><h2>Why real-world range is different</h2><p>Real driving is not a lab test. Speed is the biggest factor in real range. Driving fast uses much more energy. Drag rises fast as speed rises. A long motorway trip at high speed gives less range than the same trip at low speed. Short town trips, with lots of stops and starts, can be more efficient. Electric cars get back some energy when they slow down. A headwind or a roof box can cut range. Climbing uses more energy. A heavy load can cut range. Heating and air conditioning also use energy from the same battery that drives the car. Smooth driving suits an electric car. Hard driving wastes energy.</p><h2>Winter range and cold weather</h2><p>Range often drops in cold weather, and the drop can be big. A cold battery delivers less energy. The car also uses energy to warm the battery and the cabin. Short trips with cooling down in between use the most energy. Repeated warming up takes a large share of energy. Warming the car while it is plugged in can help. The heat then comes from the grid, not from the battery. Heated seats and a heated steering wheel use less energy than heating the whole cabin. Parking in a garage keeps the battery a little warmer. If you live where winters are cold, expect less range in winter. Plan charging around it.</p><h2>How to read the numbers before buying</h2><p>When you compare electric cars, start with the WLTP figure. Look for real-world range tests from car test groups. These tests drive cars on real roads and show what they did. Note the speed, the weather, and whether heat or air conditioning was on. Short town trips may give range close to the official figure. Long fast trips give less range. Check the battery size as well as the range figure. Check how fast the car can charge. A car that charges fast can be more useful on long trips. That beats a longer range with slow charging.</p><h2>Planning charging around range</h2><p>Most owners charge at home overnight. They start each day with a full battery. So the quoted range matters less than it seems. Range matters most on long trips, where you plan charging stops. Plan stops before you set off. Use the car navigation or a charging app. Keep a safe margin. Do not run the battery very low. Charging slows as the battery fills up. On a long trip, stop at 80% and charge again later. Charging to 80% is quicker than charging to full.</p><h2>Questions worth asking</h2><p>Ask owners what range they get. Ask how much range winter takes. Ask how long a fast charge takes. Check for a heat pump. Try the car for a day. Drive your normal routes.</p><p>Use the WLTP figure to compare cars. Then check real-world tests for your kind of driving.</p><p>Related reading: <a href="/pages/article?id=7">ADAS Explained: How Driver Assistance Really Works</a></p>`},
    { id: 9, title: 'How to Diagnose Common Engine Noises', division: 'Automotive', category: 'Maintenance', date: '2026-11-05', excerpt: 'Knocks, squeals, rattles and hisses — what common engine noises usually mean and when to stop driving.' , body: `<p>Cars make many sounds, and most of them are normal: the hum of tyres, the sound of the engine working, the click of indicators. But some noises are warnings. Learning to recognise the common ones can help you catch a small problem before it becomes an expensive repair, and in some cases it can keep you safe. This guide describes the noises drivers most often report, what they usually mean, and when to stop driving and get help.</p><h2>How to listen to your car</h2><p>Start by paying attention to when a noise happens. Does it appear when you start the engine, when you accelerate, when you brake, when you turn, or when you drive over bumps? Does it change with speed, or with engine speed? Is it coming from the front, the back, or underneath? These details help a mechanic find the cause much faster. If a new noise appears, make a note of when it started and what you were doing. If you are unsure about any noise, it is always better to have the car checked than to keep driving and hope it goes away.</p><h2>Knocking sounds</h2><p>A knocking sound from the engine is one of the noises to take most seriously. It can be a deep, rhythmic knock that changes with engine speed, and it may point to a problem inside the engine, such as worn bearings or a lack of oil pressure. A lighter knocking or pinging sound under acceleration can be caused by poor quality fuel or a timing problem. A knock that appears when you drive over bumps is more likely to come from the suspension or steering, such as a worn joint or a loose component. Engine knocking should never be ignored. Check the oil level if you know how to do so safely, and if the knock is loud, or the oil warning light is on, stop driving and seek a qualified mechanic.</p><h2>Squeals and squeaks</h2><p>A high-pitched squeal when you start the engine or accelerate often comes from a drive belt that is worn, loose, or glazed. The noise may fade as the engine warms up, but the belt still needs attention, because a failed belt can stop the car or damage the engine. A squeal when you brake usually means the brake pads are worn and a built-in wear indicator is touching the disc. This is a warning that the pads need replacing soon. A squeak from the suspension when you go over bumps can be a dry joint or a worn bush. Brake noises deserve prompt attention, because worn brakes take longer to stop the car.</p><h2>Rattles</h2><p>A rattle can be hard to trace because sound travels through the body of the car. A rattle from underneath, especially when the engine is idling, can be a loose heat shield or a damaged exhaust component. A rattle that appears at a certain engine speed and disappears at others is often something loose vibrating at that speed. A rattle from the engine area that gets louder with speed should be checked promptly, because it can be a loose component that may cause further damage if it comes free.</p><h2>Hisses, whistles, and grinding</h2><p>A hissing sound can mean a leak. A hiss from under the bonnet may be a vacuum hose or a coolant hose leaking, and a hiss from a tyre is usually air escaping from a puncture. A whistling sound that rises with speed can be a gap in a door seal or a window not fully closed, but a whistle from the engine can be an air leak in the intake system. A grinding sound is almost always serious. Grinding when you brake means the brake pads may be completely worn and metal is touching metal. Grinding when you change gear can mean a clutch problem. If you hear grinding from the brakes or the engine, stop driving as soon as it is safe and get the car checked.</p><h2>When to stop driving</h2><p>Some noises mean you should stop driving right away. Stop as soon as it is safe if you hear a loud knocking from the engine, grinding from the brakes, or a sudden loud bang. Stop too if a noise comes with a warning light, smoke, a smell of burning, leaking fluid, or a sudden change in how the car handles or brakes. Pull over in a safe place, switch the engine off, and do not try to keep driving to reach a garage. Call for roadside assistance or a qualified mechanic. It is far better to pay for a tow than to risk a breakdown in traffic or a repair bill that is much larger because a damaged part was driven further.</p><h2>Getting the problem fixed</h2><p>When you visit a mechanic, describe the noise as clearly as you can: when it happens, where it seems to come from, and whether it is getting worse. Ask what the cause is, what needs to be replaced, and whether it is safe to drive until the repair is done. Keep a record of repairs so you can spot patterns over time. Most noises have a simple cause and a straightforward fix when caught early, and the habit of listening to your car is one of the cheapest forms of maintenance there is.</p>`},
    { id: 10, title: 'New vs Used Cars: A Practical Buying Guide', division: 'Automotive', category: 'Buying Guide', date: '2026-11-05', excerpt: 'Depreciation, warranty, inspection and finance — the real trade-offs between new and used, side by side.' , body: `<p>Choosing between a new car and a used car is a big choice for a buyer. A new car gives you a warranty and the latest features. A used car often costs much less and may give better value. The best choice depends on your budget, how long you keep the car, how much you drive, and how you feel about a little risk. This is a practical guide to buying. By comparing side by side, you can make a confident choice.</p><h2>Depreciation: the biggest difference</h2><p>New cars lose about 20-30% of their value in the first year, and nearly new cars lose value more slowly. Depreciation, the fall in a car value over time, is the largest cost of owning a new car. A new car loses a large part of its value in the first years. The steepest drop is often in the first year. A buyer of a nearly new car lets the first owner take that early loss. That is why a car a few years old can give much of the use of a new one at a far lower price. When you compare cars, calculate the total cost for your planned ownership period.</p><h2>Warranty and peace of mind</h2><p>A new car comes with a manufacturer warranty. It covers most repairs for a set time or distance. That peace of mind is worth a lot to many buyers. The dealer covers the repair. Some used cars still have part of their first warranty left. Some dealers give their own warranty on used cars. But the cover is often shorter and may leave out more items. An older car bought from a private seller often has no warranty at all. Then the repair bill is yours. Before you buy a used car, check what warranty, if any, is in the deal. A warranty does not remove the need for a check. New cars often have a 3-year warranty and a 5-year powertrain warranty.</p><h2>Inspection: never skip it on a used car</h2><p>A pre-purchase inspection before you buy is essential. The mechanic can check the engine, brakes, suspension, tyres, and electrics. They can look for signs of accident damage or rust. The mechanic can read the service history and check the past work. Ask to see the service records, the ownership papers, and any receipts for past work. Check that the mileage fits the car and its history. Take the car for a real test drive on varied roads. Listen for odd noises. Check that the steering feels right. Make sure all the controls work. If the seller will not allow a check or a test drive, walk away. The cost of a check is small next to the cost of a car with a hidden fault. A pre-purchase inspection is essential for any used car.</p><h2>Finance and running costs</h2><p>An ownership-cost calculator helps you see the total cost over time. How you pay matters as much as what you pay. New cars often come with finance deals from the maker. Makers at times pay part of the finance to move stock. Compare the total amount you pay over the whole deal, not just the monthly sum. You can pay with a loan, dealer finance, or cash. Also compare running costs: insurance, fuel or power, road tax where it applies, and servicing. Set a full budget that covers the price, insurance, and a reserve for upkeep. Do not stretch past it.</p><h2>New car advantages</h2><p>You choose the exact specification, colour, and options. The car has no past owner and no hidden past. You get the full maker warranty, the latest safety kit, and often the newest fuel economy or electric range. The downsides are the price, the fast early loss of value, and the wait. A new car suits buyers who keep it for many years, value peace of mind, and can pay the higher price at the start.</p><h2>Used car advantages</h2><p>The price is lower, the value falls more slowly, and the same budget buys a larger or better car. The risks are hidden faults, a patchy service past, or worn parts that need new ones soon. You can cut these risks with a careful check, a check of the car past, and a trusted seller. A used car suits buyers who want the best value, are glad to have a car checked by a mechanic, and want to keep the price down.</p><h2>Making your decision</h2><p>Start by writing down your budget, your must-have features, and how long you plan to keep the car. Work out the total cost of each choice over that time. Count the fall in value, finance, insurance, and fuel. If you choose used, get a qualified check before you pay. If you choose new, compare the warranty and finance terms. Make sure the total cost fits your budget. Take your time and ask questions.</p><p>Whichever route you take, decide on your total budget first. A careful choice now saves money and worry for years.</p><p>Related reading: <a href="/pages/article?id=4">Motorcycle Buying Guide: How to Choose Your First Bike</a></p>`},
    { id: 11, title: 'Car Safety Ratings Explained', division: 'Automotive', category: 'Safety', date: '2026-11-06', excerpt: 'Crash-test stars, active safety and what a five-star rating does — and does not — guarantee.' , body: `<p>When you shop for a car, the safety rating is often one of the first numbers you see. A car with five stars sounds safe, and a car with three stars sounds risky. A safety rating is a useful guide, not a promise. The stars are explained below. This guide explains what the stars mean and how to use them.</p><h2>What a safety rating measures</h2><p>A safety rating rolls four separate scores into one. Euro NCAP is the main testing programme in Europe. It tests new cars in four areas. The four areas are adult occupant protection, child occupant protection, pedestrian and cyclist protection, and safety assistance. Each area gets a score out of 100, and the four scores make the star rating. A car cannot earn five stars by doing well in crash tests alone. It needs good scores in all four areas to earn the top rating.</p><h2>How crash tests work</h2><p>Crash tests include frontal, side and rear impacts. A frontal test crashes the car into a barrier with a 50% overlap. In a side test, a moving barrier is driven into the side of the car. The pole test is a car that slides sideways into a pole, like a tree. Dummies with sensors are in the car and measure the forces on the body. The tests are the same for every car. A test shows how a car acts in one set crash, not in every crash.</p><h2>Active safety: avoiding the crash</h2><p>Modern safety ratings give weight to systems that help prevent a crash. Automatic emergency braking can spot a car, a pedestrian, or a cyclist ahead, and brake if the driver does not act in time. Lane keeping help warns the driver and can steer the car back into its lane. A system may not spot every hazard, so it is tested in the day and at night.</p><h2>What five stars does not guarantee</h2><p>A five-star rating is a strong result, but it does not promise safety in every crash. Speed, the size of the other car, the angle, and the road are all part of the result. A small car with five stars can still be at a disadvantage in a crash with a much larger and heavier car. A 5-star car from 2015 may not match a 4-star car from 2024. The rating is for the exact car tested, and the equipment can change by trim.</p><h2>How to use ratings when you buy</h2><p>Make the star result a first check, next to your other needs. Read the full test result, not just the stars, and look at the four area scores. If you carry children, read the notes on child seat fitting. Check that the safety kit in the test comes with the car you buy. Ask which systems come as standard and which cost extra.</p><ul><li>Look up the official rating for the exact model and year, not a similar model.</li><li>Compare ratings only from the same test year and programme.</li><li>Read the area scores for adults, children, pedestrians and safety assistance.</li><li>Check that the tested safety equipment is fitted to the car you are buying.</li><li>Remember that a rating is one factor among many, alongside condition, tyres, maintenance and how the car is driven.</li></ul><p>A safety rating is one of the best tools a buyer has, because it is independent, standardised and public.</p><p>It helps you tell a truly safe car from one that only looks safe. Good tyres help a car stop. Careful driving beats a five-star badge.</p><p>Related reading: <a href="/pages/article?id=7">ADAS Explained: How Driver Assistance Really Works</a></p>`},
    { id: 12, title: 'Best Family Cars Compared: Space, Safety and Running Costs', division: 'Automotive', category: 'Comparison', date: '2026-11-06', excerpt: 'Space, safety and running costs compared across popular family cars, so the choice fits your family.' , body: `<p>Choosing a family car means balancing three things that often pull in different directions: space, safety and running costs. A big car gives you room but can cost more to fuel and insure. A small car is cheap to run but may feel cramped on a long trip with children, luggage and a pushchair. The right choice depends on how your family actually uses a car day to day, not on which model looks best in a showroom.</p><h2>Start with how you use the car</h2><p>Before comparing cars, write down a typical week. How many people travel together most often? How far is the school run, the commute and the weekend trip? Do you need to fit child seats, a pushchair, sports equipment or a dog? Do you park in tight streets or a small garage? The answers narrow the choice quickly.</p><h2>Space: more than the boot number</h2><p>Manufacturers quote boot space in litres, but that number alone can mislead. The shape of the boot matters as much as its size. A wide, square boot with a low loading lip is easier to use than a deep, narrow one with the same litre figure, and a high roofline gives more room for tall child seats.</p><p>Check the rear seats in person. Sit in the back with the front seats set for your normal driving position and see how much knee room and headroom is left. Try fitting your child seats and check whether three seats fit across the back if you need them to. Wide-opening rear doors make it much easier to lift a child in and out, especially in a tight parking space.</p><h2>Safety: what to look for in a family car</h2><p>Safety matters more when children travel in the car, and family cars are generally expected to do well in independent crash tests. Look up the official rating for the exact model and year, and read the child occupant score as well as the adult score. Check how the car performed with child seats fitted, and whether the test notes mention any fitting problems.</p><p>Look for child seat anchor points that are easy to reach and clearly marked. Also check driver assistance systems such as automatic emergency braking and blind spot monitoring, and make sure the ones you value are fitted to the version you are buying. Remember that a safety rating is one factor, not a guarantee: always check the official rating for the exact model and year, and keep in mind that careful driving, good tyres and regular maintenance matter just as much.</p><h2>Running costs: the price beyond the price</h2><p>The purchase price is only the start. Fuel or electricity, insurance, servicing, tyres and depreciation all add up over the years you own the car. A car that looks cheap to buy can be expensive to run.</p><p>Fuel economy depends heavily on how you drive. A car that returns good economy on a motorway may use much more fuel on short city trips, and the reverse is true for some hybrids, which are at their best in stop-start traffic. If you can charge at home, an electric car can have very low running costs for daily driving. Get insurance quotes before you buy, and ask what a typical service costs.</p><h2>Comparing the main types of family car</h2><p>Small hatchbacks are the cheapest to buy, fuel and insure, and the easiest to park. They suit families with one or two young children and modest luggage needs, but rear space and boot size can feel tight as children grow. Medium hatchbacks and small SUVs add rear legroom and a larger boot while staying manageable in size and cost.</p><p>Mid-size SUVs are popular with families because they offer a high driving position, wide rear seats and a big boot. Estate cars offer similar boot space with a lower roofline and often better fuel economy. People carriers give the most interior space and the most flexible seating, including seven seats in some models, but they are bigger and heavier. Electric family cars can be very cheap to run day to day, but weigh charging access and purchase price against those savings.</p><h2>A practical way to decide</h2><p>Shortlist two or three cars that fit your space needs and your budget. For each one, look up the official safety rating for the exact model and year, get an insurance quote, and work out a rough yearly running cost including fuel or electricity, servicing and tyres. Then test drive each car with your family and usual luggage.</p><ul><li>Measure space with your own family and equipment, not just the brochure figures.</li><li>Check the child occupant score and the child seat fitting notes in the official test.</li><li>Compare total running costs over a year, not just the purchase price.</li><li>Confirm which safety systems are standard on the version you would actually buy.</li><li>Test drive on roads like the ones you use every day, with passengers and luggage on board.</li></ul><p>There is no single best family car, only the best fit for your family at this stage of life. A car that is spacious enough, safe enough and affordable enough to run will serve you far better than a bigger or faster car that strains the budget or never quite fits the school run.</p>`},
    { id: 13, title: 'What Is AI? A Plain-English Guide for Beginners', division: 'AI & Technology', category: 'Explainer', date: '2026-11-07', excerpt: 'No jargon, no hype: what AI actually is, how it works in everyday tools, and where it helps — and where it does not.' , body: `<p>Artificial intelligence, or AI, is mentioned almost everywhere now: in news stories, in adverts, in workplaces and in schools. The word can sound mysterious, as if it describes a machine that thinks like a person. In reality, most of the AI people use every day is much more ordinary and much more useful than that.</p><h2>What AI actually is</h2><p>AI is a broad name for computer systems that can do tasks which usually need human judgement, such as recognising speech, understanding written language, spotting patterns in data or making a suggestion. A system does not need to be conscious or to understand things the way a person does. It needs to take in information, follow patterns it has learned, and produce a useful result.</p><p>Most modern AI is built with a method called machine learning. Instead of a programmer writing down every rule by hand, the system is shown many examples and learns the patterns in them. It helps to think of AI as a very fast pattern finder: good at sorting, searching, summarising, predicting and generating, but not good at knowing what is true, what is fair or what matters, because those are judgements, not patterns.</p><h2>How AI works in everyday tools</h2><p>You may already use AI several times a day without noticing it. When you type on a phone and it suggests the next word, that is a small language model predicting what usually comes next. When a music or video app recommends something you might like, it is comparing your past choices with the choices of people who liked similar things.</p><p>Voice assistants turn your speech into text, work out the most likely meaning of your words, and then carry out a matching action, such as setting a timer or looking up the weather. Navigation apps predict traffic by combining live reports with patterns from past journeys at the same time of day.</p><p>Chatbots and writing tools are the most visible form of AI today. They are trained on very large amounts of text, so they can produce fluent sentences, answer questions, summarise documents and draft emails. They do this by predicting the most likely next words, not by looking up facts in a book. That is why they can sound confident and still be wrong, and why anything important they produce should be checked.</p><h2>Where AI helps most</h2><p>AI is most helpful when the task is repetitive, large or time-consuming, and when a human can check the result. It can draft a first version of a letter, summarise a long report into a few paragraphs, pull out the key dates from a pile of documents, or turn a rough list of ideas into a structured outline.</p><p>It is also good at handling scale, sorting large amounts of material and flagging what needs attention. For many people the most practical use is as a starting point. A blank page is hard, a rough draft is easier to fix than to create from nothing. Used this way, AI saves time without taking over the thinking. You stay in charge of the facts, the tone and the final decision.</p><h2>Where AI does not help, or can mislead</h2><p>AI is not a reliable source of facts. A chatbot can invent details, dates, names and references that sound convincing but are not real. It can mix up two similar topics, repeat a common misunderstanding, or answer a question it does not understand with a confident-sounding guess. Never rely on an AI answer for medical, legal, financial or safety decisions without checking it against a trusted source.</p><p>AI also reflects the material it was trained on. If the examples contain bias, errors or gaps, the system can repeat them. AI cannot replace human judgement, experience or responsibility. It cannot know your situation or your values unless you tell it, and it cannot take responsibility for a decision. If a task needs care, accuracy or accountability, a person must stay involved.</p><h2>How to use AI well: a simple approach</h2><p>Start small. Pick one task that takes up time and try using an AI tool for it, such as drafting a message, summarising notes or organising ideas. Give the tool clear instructions: what you want, who it is for, how long it should be and what tone to use. The clearer your instruction, the better the result.</p><p>Always check the output. Read it as if a helpful colleague had drafted it: useful, but not necessarily right. Check names, dates, numbers and facts against a reliable source, and remove anything that does not sound like you.</p><ul><li>Use AI for drafting, summarising and organising, not as a source of facts.</li><li>Give clear instructions and ask for a second attempt if the first is not right.</li><li>Check names, dates, numbers and claims against a trusted source.</li><li>Keep private and sensitive information out of AI tools unless you know how it is handled.</li><li>Stay responsible for the final decision, especially when it affects other people.</li></ul><p>AI is a tool, like a calculator or a search engine. It is not a person, not an expert and not a replacement for thinking. Used with that understanding, it can save time, help you learn and make routine work easier.</p>`},
    { id: 14, title: '7 Free AI Tools That Actually Save Time', division: 'AI & Technology', category: 'Tools', date: '2026-11-07', excerpt: 'Seven genuinely free AI tools, tested for real tasks — writing, research, images and everyday work.' , body: `<p>Many AI tools advertise themselves as free, but the word free can mean very different things. Some tools are free with a generous daily limit, some are free only for a short trial, and some are free because they collect your data or show you adverts. This guide describes seven types of genuinely useful free AI tool, what each one does, and what to check before you rely on it.</p><h2>1. A writing helper</h2><p>A writing helper drafts, rewrites and polishes text. You give it a rough idea, a bullet list or a first draft, and it produces a clearer version. Check how much you can write each day on the free tier, whether the tool keeps a copy of your text, and whether you can use it without creating an account.</p><h2>2. A summariser</h2><p>A summariser turns long text into a short version. It can reduce a long article, a meeting transcript or a report to its main points, which saves time when you need to understand something quickly. Check whether there is a limit on the length of the document you can summarise, and how accurate the summary is on a document you already know well. Read the full text for anything that matters.</p><h2>3. A research helper</h2><p>A research helper helps you explore a topic and find useful sources. It can suggest questions to ask, outline the main ideas, and point you towards material worth reading. Check whether the tool shows its sources and how recent they are. Never treat a research helper as a source on its own: follow the links and read the original material.</p><h2>4. An image generator</h2><p>An image generator creates pictures from a written description. You describe what you want, such as a simple illustration for a presentation or a social media post, and the tool produces one or more images. Check how many images you can generate for free each day or month, what size and quality you get, and whether you are allowed to use the images commercially.</p><h2>5. A transcription tool</h2><p>A transcription tool turns speech into written text. You upload a recording of a meeting, a lecture or an interview, and the tool produces a transcript you can search, edit and share. Check how many minutes of audio you can transcribe for free, how accurate the transcript is for your accent and subject, and how the tool handles your recordings. Recordings often contain private conversations, so check whether the audio is stored, how long it is kept, and whether you can delete it.</p><h2>6. A spreadsheet and data helper</h2><p>A spreadsheet helper works with tables and numbers. It can explain a formula in plain language, suggest a formula for a task, clean up a messy list, or help you build a simple chart from your data. Check whether the free tier limits the size of the file or the number of requests, and whether you need to upload your data to use it. Always check the result against your own calculations before you rely on it.</p><h2>7. A translation and language helper</h2><p>A translation helper turns text from one language into another and can explain what a phrase means in context. This is useful for travel, study, work with international contacts, and everyday communication. Check whether the free version limits the amount of text, whether it works well for your language pair, and how it handles your text. For anything important, have a person who knows the language check the result.</p><h2>How to choose and use free tools safely</h2><p>Before you settle on a tool, try it on a small, unimportant task and judge it by the result. A good tool is one that saves you time without creating new problems. Read the free tier limits carefully: a daily limit, a monthly credit allowance and a trial period are three different things, and a tool that feels free in the first week may stop working when the trial ends.</p><p>Pay attention to privacy. Check what the tool collects, whether it keeps your input, and whether you can delete your data. Prefer tools that let you export your work in a common format, such as plain text or a standard document, so you are not locked into one service. If a tool asks for more access than it needs, or will not explain how it uses your data, choose another one.</p><ul><li>Try each tool on a small task before using it for real work.</li><li>Read the free tier limits: daily caps, monthly credits and trial periods are not the same.</li><li>Check privacy and data storage, especially for recordings and private documents.</li><li>Make sure you can export your work in a common format.</li><li>Always review AI output before you send, publish or act on it.</li></ul><p>The best free AI tools are the ones that quietly remove a repetitive step from your day: a first draft, a summary, a transcript, a translation. None of them replaces your judgement, and none of them is worth using if it costs you your privacy or your data. Pick one type, try it for a week, keep the ones that genuinely save time, and drop the rest.</p>`},
    { id: 15, title: 'Smartphone Buying Guide 2026: What Matters Most', division: 'Gadgets & Electronics', category: 'Buying Guide', date: '2026-11-08', excerpt: 'Camera, battery, storage and software support — the four things that decide whether a phone is worth its price.' , body: `<p>Buying a new phone is a bigger decision than it used to be. Phones now last longer, cost more, and differ from each other in ways that are not obvious from a quick look at the shop shelf. The camera, the battery, the storage and the length of software support matter more than small differences in speed for most people.</p><h2>Camera: look beyond the megapixels</h2><p>Camera makers often advertise a high megapixel number, but that number alone tells you very little about photo quality. A phone camera is a system: the lens, the sensor, the software that processes the image, and the way the phone handles low light all matter. A phone with a modest megapixel count and good software can take better photos than a phone with a huge number and poor processing.</p><p>Think about how you actually take photos. If most of your pictures are of family, friends and everyday life, the main camera and the quality of its colours and skin tones matter most. If you photograph children or pets, fast focus and a good portrait mode matter. If you take photos indoors or at night, low-light performance matters far more than zoom range.</p><h2>Battery: capacity is only part of the story</h2><p>Battery life is one of the first things people notice about a new phone, and one of the first things to disappoint them a year later. The battery size, usually given in milliamp hours, is only part of the story. The screen, the processor and the software all affect how long a charge lasts.</p><p>Your own habits matter more than any single test. Streaming video, navigation, gaming and photography use far more power than messaging or reading. If you are often away from a charger, look for a phone that reviewers and owners report as lasting a full day with heavy use, not just one that passes a light-use test.</p><p>Charging matters too. Check whether the phone supports fast charging, wireless charging, or both, and whether a charger is included in the box.</p><h2>Storage: buy for the life of the phone</h2><p>Storage is the amount of space on the phone for apps, photos, videos and files. It is also one of the hardest things to fix later, because most modern phones do not have a slot for a memory card. A phone that feels roomy on the first day can feel cramped a year later once photos, videos, messages and app updates have accumulated.</p><p>Think about what you keep on your phone. Photos and videos take up the most space, especially if you record video in high quality. Large games, offline maps, downloaded music and messaging app media all add up. Check how much storage your current phone uses, then add room to grow.</p><p>As a rough guide, a light user who streams most media and backs up photos regularly may be comfortable with a smaller capacity, while someone who stores many photos, videos and games on the phone itself should choose a larger one. It is usually better to have some spare room.</p><h2>Software support: the hidden value</h2><p>Software support is the length of time the maker will keep updating the phone. These updates include new features, fixes for problems, and security updates that protect the phone from new threats.</p><p>Before you buy, find out how many years of operating system updates and security updates the maker promises for that exact model. A phone with long support will stay safer and more useful for longer, which often makes it better value even if it costs a little more at the start.</p><h2>What else matters</h2><p>The screen affects everything you do on a phone. The size is a personal choice: a larger screen is better for video and reading, while a smaller phone is easier to hold and carry. Hold the phone in your hand and try using it one-handed before you decide.</p><p>Build quality and durability matter if you keep a phone for years. Check the warranty, what it covers, and how easy it is to get the phone repaired where you live. A phone that is cheap to repair is often cheaper to own than one that must be replaced after a cracked screen.</p><h2>A simple buying checklist</h2><p>Start by deciding how long you want to keep the phone and how much you want to spend. Then shortlist two or three phones that fit, and compare them on the things that matter to you: camera quality in real conditions, battery life under heavy use, enough storage for your photos and apps, and the length of software support.</p><ul><li>Test the camera in ordinary light, not just in the shop display.</li><li>Check battery life under heavy use and whether fast charging is included.</li><li>Choose storage for the whole life of the phone, not just the first month.</li><li>Confirm how many years of operating system and security updates are promised.</li><li>Hold the phone, try it one-handed, and check repair and warranty terms.</li></ul><p>The best phone for you is not necessarily the newest or the most expensive one. It is the one whose camera suits the photos you take, whose battery lasts through your day, whose storage fits your life, and whose software will still be supported when you are still using it.</p>`},
    { id: 16, title: 'Laptop vs Tablet: Which One Should You Buy?', division: 'Gadgets & Electronics', category: 'Comparison', date: '2026-11-08', excerpt: 'Work, study, drawing and travel — which device fits your day, and when one device is not enough.' , body: `<p>A laptop and a tablet can both open documents, play videos, and browse the web, so choosing between them is not always easy. The right choice depends less on which device is newer or more popular and more on what you actually do with it every day. A student who takes notes in class, a designer who draws, and a traveller who wants something light in a bag all have different needs. This guide compares the two devices across the situations that matter most, so you can pick the one that fits your day instead of paying for features you will never use.</p><h2>Work and Study</h2><p>For most office work and study, a laptop is still the stronger choice. A physical keyboard makes long typing sessions faster and more comfortable, and a larger screen lets you keep a document open beside a browser tab or a spreadsheet. Most laptops also run full desktop software, which matters if your work depends on a particular program for spreadsheets, coding, accounting, or presentations. If you write essays, prepare reports, or manage files all day, a laptop will usually save you time.</p><p>A tablet can handle lighter work well. Reading, answering short emails, reviewing documents, and taking handwritten notes are all comfortable on a tablet, especially with a stylus. Many students use a tablet as a digital notebook, writing by hand and keeping every subject in one place. The limit appears when the work grows: editing a long document, working with several windows at once, or using software that only exists in a desktop version. A keyboard case helps a tablet, but it rarely matches the feel and speed of a laptop keyboard for hours of typing.</p><h2>Drawing and Creative Work</h2><p>For drawing, sketching, and handwriting, a tablet has a clear advantage. Drawing directly on the screen with a stylus feels natural, and many artists prefer it to drawing on a separate graphics pad while looking at a monitor. Note-taking apps let you mix handwriting, diagrams, and typed text on the same page. If your main creative work is illustration, sketching, or annotating PDFs, a tablet is often the better tool.</p><p>A laptop is better when creative work needs heavy software. Video editing, three-dimensional design, music production, and large photo editing projects usually need the processing power and storage of a laptop, along with desktop programs that are not available on a tablet. Some people use both: a tablet for sketching ideas and a laptop for finishing the work. If you can only buy one device and your creative work is mostly drawing, choose the tablet. If it is mostly editing and rendering, choose the laptop.</p><h2>Travel and Everyday Use</h2><p>A tablet wins on portability. It is lighter, thinner, and easier to hold on a bus, in a waiting room, or in bed. Battery life is often long enough for a full day of reading and video, and the device wakes instantly. For travel, a tablet is an excellent companion for maps, tickets, books, films, and light communication.</p><p>A laptop is heavier and needs more space, but it is a complete workstation you can carry. If you travel for work and need to produce documents, join video calls, and present slides, a laptop is the safer choice. Many travellers compromise with a light, slim laptop that is almost as portable as a tablet while keeping a full keyboard.</p><h2>How to Decide</h2><p>Ask yourself three questions before you buy. First, what will you do on the device for at least an hour every day? If the answer is typing, choose a laptop. If it is drawing or handwriting, choose a tablet. Second, does your essential software run on a tablet? Check before you buy, because a missing program is a deal-breaker. Third, where will you use it? A desk and a bag favour a laptop, a sofa, a classroom, and a plane seat favour a tablet.</p><p>Also think about cost over time. A tablet plus a keyboard case and a stylus can cost almost as much as a basic laptop, so add up the accessories before comparing prices. Check the storage size too: a device that fills up in six months will frustrate you whatever its other strengths. Finally, if you already own one of the two, the other may add more value than a newer version of the same thing. The best device is not the most powerful one on the shelf. It is the one that matches the work, study, and travel of your real life, and that you will still be glad to pick up a year from now.</p>`},
    { id: 17, title: 'Monthly Budgeting: The 50/30/20 Rule Explained', division: 'Finance & Money', category: 'Budgeting', date: '2026-11-09', disclaimer: GENERAL_DISCLAIMER, excerpt: 'Needs, wants and savings in one simple split — how the 50/30/20 rule works on a real monthly income.' , body: `<p>The rule, explained in plain words. Monthly budgeting starts with one plain idea: split your pay after tax into three parts. The 50/30/20 budget can divide your net income into three parts: needs, wants, and savings. Needs take 50% of your net income, wants take 30%, and savings take 20%. </p><h2>What Counts as a Need</h2><p>Needs are costs you cannot avoid, and they include your monthly bills. Rent, groceries, transport, and utility bills: all needs. Health care and a basic phone plan are needs too. Minimum payments on debt are needs, and they sit in the 50% share. Skip a need, and your home or job may suffer. Needs stay tied to where you live and how you travel. </p><h2>What Counts as a Want</h2><p>Wants are costs that are not a must, like dining out and streaming. Dining out, streaming, travel, and gym memberships are wants. Leave room for fun in your budget. Wants can take up to 30% of your spending. Cut a want first when money runs low. </p><h2>Savings and Extra Debt Payments</h2><p>The 20% share is for your future: an emergency fund and extra debt payments. This is the money you put toward retirement, an emergency fund, and other savings. Extra payments on high-interest debt sit in the savings share. If you have high-interest debt, pay the extra here first. The 50/30/20 budget is one option, and other splits can fit you better. </p><h2>A Worked Example</h2><p>Start with your net income for the month. Needs take 50% of it, wants take 30%, and savings take 20%. Groceries, transport, and phone sit in the needs share. Dining out and streaming sit in the wants share. An emergency fund sits in the savings share. If rent alone takes 50% of your pay, the needs share is full. Then wants or savings must shrink for a while. The rule shows the trade-off, so it cannot hide until the money runs out. </p><h2>When the Split Does Not Fit</h2><p>In high-cost areas, housing costs alone can take more than half of your pay. If you live in a high-cost area, the 60/30/10 budget might work best. Use the split as a target and a way to measure your budget. A student, a family with kids, and a single person all split their pay in their own way. Savings need a share each month, even a small one. </p><h2>How to Start This Month</h2><p>Check your account statements to see your spending patterns. Start with last month, not with a guess. Look at your bank statements and sort each cost into needs, wants, or savings. Add up each group and compare it with the 50/30/20 budget. Then pick one change only, like moving a set sum to savings on payday. Set a schedule for yourself, and review your budget each month. Review your budget on a monthly basis and make adjustments as needed. A budget is not a punishment. It is a plan, not a punishment. </p><p>General information only — not medical/financial advice. Consult a qualified professional.</p><p>Related reading: <a href="/pages/article?id=24">Understanding Interest: Loans Explained Simply</a></p>`},
    { id: 18, title: 'How to Start Saving With a Small Income', division: 'Finance & Money', category: 'Saving', date: '2026-11-09', disclaimer: GENERAL_DISCLAIMER, excerpt: 'Saving is a habit before it is an amount. Small, automatic steps that work even on a tight income.' , body: `<p>Saving money on a small income can feel impossible. After rent, food, and transport, there may be almost nothing left, and advice to save a large share of your pay can sound like it comes from another world. But saving does not have to start big. Small, automatic steps add up over months, and the habit matters more than the amount at the beginning. This guide is for tight budgets: practical moves that work when money is short and every unit counts.</p><h2>Start With a Tiny, Fixed Amount</h2><p>Pick an amount so small that you will barely notice it, and save it every time you get paid. It could be the price of one snack, one ride, or one small treat each week. The number matters less than the regularity. A small amount saved every payday builds two things at once: a growing balance and the habit of paying yourself first. Once the habit is steady, you can raise the amount slowly, a little at a time, without feeling a sudden squeeze.</p><p>Choose a round target for your first milestone, such as one week of basic expenses, and celebrate quietly when you reach it. Early wins keep you going. If a month is unusually hard, reduce the amount instead of stopping completely. A smaller saving still keeps the habit alive, while stopping often means never starting again.</p><h2>Make It Automatic</h2><p>Willpower is unreliable at the end of a long day, so remove the decision. If your bank allows it, set an automatic transfer that moves your chosen amount to a separate savings account on payday, before you have a chance to spend it. If automatic transfers are not available, move the money yourself within an hour of being paid, before any other spending. Keeping savings in a separate account helps too: money in your everyday account feels available, while money in a separate place feels set aside.</p><p>If your income arrives irregularly, save a small share of each payment as it comes in, rather than waiting for a payday that may not arrive on schedule. Even a small share of each payment is better than waiting for a perfect month.</p><h2>Find Money Without Feeling Deprived</h2><p>Look for one small, repeatable saving rather than a dramatic cut. Cook one extra meal at home each week instead of buying it. Carry water instead of buying a drink. Walk a short distance instead of paying for a ride. Share a subscription with family instead of paying alone. None of these alone will change your finances, but together they can free the small amount you save each payday.</p><p>Be honest about what you will actually keep doing. Cutting everything enjoyable at once usually fails within weeks. Keep one small pleasure that matters to you, and cut the spending you barely notice or enjoy. A budget you can live with for a year beats a strict plan you abandon in a month.</p><h2>Build an Emergency Cushion First</h2><p>Your first savings goal should be a small emergency cushion, enough to cover a minor surprise such as a repair, a medical cost, or a few days without work. This cushion is what stops a small problem from becoming a debt. Keep it somewhere you can reach it quickly in a real emergency, but not so easy to reach that everyday spending dips into it. Once the cushion exists, you can start saving toward other goals, such as education, tools for work, or a future move.</p><p>If you already have debt, the balance is delicate. Minimum payments must come first, because missed payments bring penalties and stress. After the minimums, split any extra between the emergency cushion and extra debt payments. Once the cushion is in place, extra money can go more firmly toward reducing debt.</p><h2>Track Spending for One Month</h2><p>You cannot fix what you cannot see. For one month, write down every cost, however small. Use a notebook or a simple note on your phone. At the end of the month, look for patterns: small daily costs that add up, subscriptions you forgot, or spending that happens when you are tired or bored. Most people find at least one leak they did not know about. Fix one leak, and move the saved amount into your automatic saving.</p><p>Review your progress monthly, not daily. Daily checks create worry, monthly checks show real progress. If your income grows, even slightly, raise your saving before your spending grows to match. That single habit, saving the raise before spending it, is one of the most powerful ways a small income slowly becomes a stronger one.</p><p><strong>Please note:</strong> this article is general education, not personal financial advice. Costs, interest rates, and available accounts vary by country and provider, and what works for one person may not suit another. For decisions about debt or long-term savings, consider speaking with a qualified adviser in your own country.</p>`},
    { id: 19, title: 'Travel on a Budget: Plan a Trip Without Overspending', division: 'Travel & Lifestyle', category: 'Budget Travel', date: '2026-11-10', excerpt: 'Transport, stays and food — a step-by-step plan for a trip that stays inside your budget.' , body: `<p>A good trip does not need a large budget. It needs a plan made before you leave, because most overspending starts with small choices. Planning ahead is what keeps a trip inside its budget. A taxi, a meal on the main square, and a late hotel booking can push costs up. A trip without a plan can cost more than you think. A clear plan for transport, food, and stays keeps the trip fun. </p><h2>Step One: Set the Total Budget First</h2><p>Your daily travel budget per person is the first number to set. Set the total from what you can spend, not from a loan. Accommodation is 30-40% of the daily budget, food is 25-30%, and transport is 15-20%. Write the numbers down before you book. If the numbers do not fit the trip, change the trip, not the budget. Fewer days, a closer place, or a cheaper season. The buffer is not extra spending money, it is cover for surprises. Set aside 15-20% of your total budget as a buffer you do not touch unless you must. Budget travel goes wrong when there is no buffer. </p><h2>Step Two: Choose Transport Early</h2><p>Flights are often the biggest cost of a trip abroad, and they can change a lot with good planning. Book 6-8 weeks ahead for domestic flights and 3-5 months ahead for trips abroad. Check the full cost of each choice, not just the ticket price. Once you arrive, use local transport: buses and metros cost far less than taxis. Buy a travel pass if you ride a lot. Public transport is almost always far cheaper than taxis, and it runs well. Overnight trains and buses save both transport costs and one night of stay. </p><h2>Step Three: Pick a Stay That Fits the Plan</h2><p>Stay prices shift with place, season, and the day of the week. Guesthouses and local hotels away from the centre offer better value than big hotels in prime spots. Always read reviews that name noise, cleanliness, and safety. A stay with a kitchen lets you cook, and cooking two meals a day saves a lot. If you travel with others, sharing a big room often costs less per person than split rooms. Book early, and check the terms first. </p><h2>Step Four: Plan Food Like a Local</h2><p>Food is where many travelers overspend without realizing it. Eat where locals eat, away from the main square, and you will pay less for better food. Markets and street food stalls are cheap and good. Eat a good breakfast, carry water and a snack, and keep one big meal a day for restaurants. With a kitchen, cook breakfast and pack lunch. Try street food at a busy stall. Set a daily food limit and track it in a rough way, so you know where you stand. One dear meal by choice, not three a day. </p><h2>Step Five: Choose Activities With Care</h2><p>List the places you truly want to see, and put the rest on a maybe list. Most cities have far more free things than people know. Museums are free on some days, and parks, markets, and viewpoints cost nothing to see. A city pass saves cash only if you use it a lot. Check open days and free hours before you go, since a shut site is a lost trip. Leave free time in each day. Slow days are cheaper and more fun. Track spending each night for five minutes: transport, stay, food, and fun. If one part runs over, trim the next day. A budget trip is not a trip with no joy. Budget travel is not about giving things up. </p><p>Follow the steps, and travel well.</p><p>Related reading: <a href="/pages/article?id=25">How to Plan a Road Trip: Checklist and Costs</a></p>`},
    { id: 20, title: 'Free Digital Tools: Converters and Calculators You Can Use Today', division: 'Digital Tools', category: 'Tools', date: '2026-11-10', excerpt: 'Twenty free converters and calculators on this site — fuel, budget, loans, units, dates and more.' , body: `<p>The FS AI website offers twenty free converters and calculators that you can use today without installing anything or creating an account. They cover everyday questions: how much fuel a trip will use, what a monthly budget looks like, what a loan payment might be, how to change one unit into another, and how many days sit between two dates. This article introduces all twenty tools, grouped by what they help you do, so you can find the right one in seconds.</p><h2>Money Tools</h2><p>Start with the budget calculator, which splits an income into needs, wants, and savings using the simple 50/30/20 idea. It helps you see the shape of your month before you spend it. The savings goal calculator works the other way round: enter a goal and a monthly amount, and it shows how long reaching it may take. The loan calculator estimates monthly payments from a loan amount, a term, and an interest rate you enter, so you can compare different terms side by side. The interest calculator shows how interest grows on savings or on a loan over time, and the currency converter changes one currency amount into another using a rate you enter yourself. Use these tools for planning and learning, the figures depend on the numbers you enter, and real rates and terms vary by country and provider.</p><h2>Fuel and Travel Tools</h2><p>The fuel cost calculator is one of the most useful tools before a road trip. Enter the distance, your vehicle fuel use, and the fuel price, and it estimates the fuel cost for the journey. The trip budget planner adds stays, food, and activities to that transport cost, giving you a full trip estimate in one place. The distance converter changes kilometres into miles and back, which helps when you read a guide written in different units. Together these tools turn vague travel guesses into a written plan you can check before you leave.</p><h2>Units and Measurements</h2><p>Everyday life mixes units constantly, and the unit converters handle the most common changes. The length converter changes metres, centimetres, kilometres, inches, feet, and miles. The weight converter changes grams, kilograms, pounds, and ounces. The temperature converter changes Celsius and Fahrenheit, which matters for recipes, weather, and health. The volume converter changes litres, millilitres, cups, and gallons for cooking and fuel. Each converter works instantly: enter a number, choose the units, and the result appears. They are useful for study, cooking, shopping, and any task where a number arrives in unfamiliar units.</p><h2>Date and Time Tools</h2><p>The date calculator finds the number of days between two dates, which helps with planning leave, deadlines, and countdowns. The age calculator works out an age from a birth date. The work-hours calculator adds up hours across a week from start and finish times, useful for checking a roster or a timesheet. The time duration tool adds or subtracts hours and minutes, which is handy when you add up travel legs or study sessions. These small tools remove the mental arithmetic that often causes planning mistakes.</p><h2>Everyday Helpers</h2><p>The remaining tools cover daily questions. The percentage calculator finds a percentage of a number, a discount, or a change between two numbers. The tip calculator splits a bill and works out a tip per person. The BMI calculator gives a general body mass index from height and weight, as a rough guide only, not a medical judgement. The word counter counts words and characters in a piece of text. All twenty tools run in your browser, and none of them asks for personal details or stores what you enter. Try the one you need today, and keep the tools page bookmarked for the next time a number needs answering.</p>`},
    { id: 21, title: "Walking for Health: A Beginner's Fitness Guide", division: 'Health & Wellness', category: 'Fitness', date: '2026-11-11', disclaimer: GENERAL_DISCLAIMER, excerpt: 'How much walking helps, how to start safely, and how to build a daily habit that actually lasts.' , body: `<p>Walking is one of the simplest forms of exercise there is. You do not need a gym membership, special equipment, or previous experience. You already know how to do it. All you need is a pair of comfortable shoes and a little time in your day. For many people, walking is the easiest way to move from doing almost no exercise to being regularly active.</p><p>This guide explains how much walking actually helps, how to start safely if you are new to exercise, and how to turn a short daily walk into a habit that lasts. There is no single perfect amount of walking, and there is no need to chase a magic number. The goal is to move more than you did yesterday, and to keep doing it.</p><h2>How Much Walking Helps</h2><p>Walking is a gentle form of exercise that uses your legs, your core, and your arms. A steady walk raises your heart rate a little, warms up your joints, and gets your blood moving. Over time, regular walking can help you feel less stiff in the morning, sleep better at night, and have more energy during the day. Many people also find that a walk clears their head and lifts their mood, especially after a long day sitting at a desk.</p><p>Walking supports your general fitness without putting heavy strain on your knees and ankles. Because one foot is always on the ground, the impact is much lower than running or jumping. That makes it a good choice for people returning to exercise after a long break, for older adults, and for anyone carrying extra weight. It is also easy to fit into a normal day. You can walk to the shop, walk part of the way to work, or take a short walk after lunch. Even ten minutes of walking is better than ten minutes of sitting still, and short walks add up. Three ten-minute walks give you thirty minutes of movement, a solid daily target for a beginner.</p><h2>How to Start Safely</h2><p>If you have not exercised for a long time, start slowly. Begin with short, easy walks on flat ground, for about ten to fifteen minutes at a time. Walk at a pace where you can still talk comfortably. If you are breathing so hard that you cannot finish a sentence, slow down. There is no prize for going too fast on day one, and pushing too hard is the fastest way to feel sore, tired, and discouraged.</p><p>Wear comfortable shoes with good support and socks that do not rub. Loose, comfortable clothing helps you move freely. In warm weather, take water with you and walk in the shade when you can. In cold weather, wear layers you can remove as you warm up. Walk on even surfaces at first, such as pavements and park paths, and watch out for uneven ground, loose stones, and traffic. Start slowly for the first few minutes, settle into your normal pace, and slow down again for the last few minutes instead of stopping suddenly.</p><h3>Listen to Your Body</h3><p>Some mild muscle tiredness after a new activity is normal, but sharp pain is not. This article is general education, not medical advice. Stop walking and rest if you feel pain, dizziness, chest discomfort, or unusual breathlessness. If you have a health condition, such as heart trouble, diabetes, joint problems, or high blood pressure, or if you have been told to be careful with exercise, talk to your doctor before starting a new walking routine. The same applies if you are recovering from an injury or surgery.</p><h2>Building a Daily Habit</h2><p>The hardest part of walking is not the walking itself. It is remembering to do it, day after day. The best way to build the habit is to attach your walk to something you already do. Walk after breakfast, walk after lunch, or walk in the evening after dinner. When the walk has a fixed place in your routine, you do not have to decide each day whether to go. You just go.</p><p>Start with a goal you know you can meet. Five days a week for fifteen minutes is a good first target. If that feels easy after two weeks, add five minutes, or add one more day. Small increases are safer than sudden jumps, and they are easier to keep. If you miss a day, do not treat it as a failure. Just walk the next day. One missed walk does not undo the habit, so get back on track quickly and kindly.</p><p>Walking with someone else can help you stay consistent. A friend, family member, or neighbour makes the time pass faster and gives you a reason to show up. If you prefer to walk alone, music or a podcast can make the walk more enjoyable. Some people like to keep a simple record of their walks, such as the date and how long they walked. You do not have to set aside a special hour to walk more. Get off the bus one stop early, take the stairs for one or two floors, or walk to a nearby shop instead of driving. A short walk on a rainy day is still a walk, and it still counts. Start small, walk regularly, and let the habit grow at your own pace.</p>`},
    { id: 22, title: 'How to Learn a New Digital Skill in 30 Days', division: 'Education & Learning', category: 'Learning', date: '2026-11-11', excerpt: 'One skill, thirty days, thirty minutes a day — a realistic plan with daily milestones and free resources.' , body: `<p>Learning a new digital skill can feel like a huge task, but it does not have to be. You do not need to study for hours every day, and you do not need to pay for an expensive course. With one skill, thirty days, and thirty minutes a day, you can make real progress. Fifteen hours of focused practice is enough to go from knowing nothing to doing useful, basic work.</p><p>This guide gives you a realistic plan. It works for many digital skills, such as spreadsheets, photo editing, basic coding, video editing, or graphic design. The steps are the same whatever you choose. Pick one skill, learn a little each day, practise what you learn, and finish the month with something real to show for it.</p><h2>Step One: Pick One Skill</h2><p>Choose a single skill and write it down. The skill should be specific enough that you can tell whether you are improving. Learning spreadsheets is vague. Learning to build a simple budget spreadsheet with formulas is specific. A clear target makes it much easier to plan your days and to see your progress.</p><p>Pick a skill that connects to something you actually want to do. If you want to organise your money better, learn spreadsheets. If you want to make simple posters for a club or a small business, learn a basic design tool. Motivation lasts longer when the skill solves a real problem in your life.</p><p>Before you start, check what you need. Most digital skills only need a computer or a phone, an internet connection, and a free tool. Many good tools have free versions that are enough for a beginner. Do not spend money on day one. Start free, and only think about paying later, when you know the skill is worth it.</p><h2>The Thirty-Day Plan</h2><p>The plan has four weeks, and each week has a different job. You will spend about thirty minutes a day, five or six days a week, with one rest day. Thirty minutes is short enough to fit into a busy day and long enough to learn something real. A short session is far better than skipping the day entirely.</p><h3>Week One: Learn the Basics (Days 1 to 7)</h3><p>Your job this week is to learn the layout of your tool and the most common actions. Follow a beginner tutorial with your own copy of the tool open. Learn how to open a file, save your work, undo a mistake, and find the main menus. By the end of the week, you should be able to do five or six basic actions without looking them up every time.</p><h3>Week Two: Practise Small Tasks (Days 8 to 14)</h3><p>This week, stop following tutorials step by step and start doing small tasks on your own. If you are learning spreadsheets, build a small weekly shopping list with totals. If you are learning design, make a simple poster. These tasks will feel slow, and you will need to look things up.</p><h3>Week Three: Build a Real Project (Days 15 to 21)</h3><p>Now pick one real project and work on it a little each day. The project should be something you would actually use or show to someone: a budget tracker, a short video about a place you like, or a simple web page about a hobby. A project gives your practice a purpose and forces you to solve real problems.</p><h3>Week Four: Finish and Review (Days 22 to 30)</h3><p>Use this week to finish your project, tidy it up, and fix the mistakes you noticed. Then look back at what you learned. Write down the ten most useful things you can now do, and try each one from memory. On the last day, show your project to someone and explain how you made it.</p><h2>Free Resources You Can Use</h2><p>There are many free ways to learn a digital skill. Free video lessons on large video platforms can walk you through the basics. Public libraries often give free access to online learning courses. The help pages published by the makers of a tool are usually free. Online forums can help when you get stuck, if you describe your problem clearly.</p><p>When you choose a resource, check that it matches your tool and your level. A tutorial for a different version can be confusing, and a course for experts will move too fast. Pick one main resource and stick with it. One finished course teaches more than five half-finished ones.</p><h2>How to Stay on Track</h2><p>Keep your practice time fixed. The same thirty minutes each day, if you can manage it, makes the habit easier to keep. Put your phone on silent during practice, and keep a notebook next to you for notes and questions. Track your progress simply: a calendar with a tick for each day you practised is enough.</p><p>Expect the middle of the month to feel hard. Around day twelve or thirteen, the newness wears off and the work feels slower. This is the point where most people stop. Push through it by making the task smaller: practise for just ten minutes if that is all you can face. Ten minutes keeps the habit alive, and you will often find that once you start, you keep going.</p>`},
    { id: 23, title: 'Home Workout Basics: No Equipment Needed', division: 'Health & Wellness', category: 'Fitness', date: '2026-11-11', disclaimer: GENERAL_DISCLAIMER, excerpt: 'Bodyweight exercises, a simple weekly routine and safe form — a home workout that needs no equipment.' , body: `<p>You do not need a gym, weights, or machines to exercise at home. Your own body weight is enough to build strength, improve balance, and get your heart working. A home workout can take as little as fifteen to twenty minutes, it costs nothing, and you can do it in a small space, such as a living room or a bedroom with the furniture pushed back.</p><p>This guide covers the basic bodyweight exercises, a simple weekly routine you can follow, and how to do each movement safely. You do not need to be fit to start. You only need to start at a level that suits you now and build up slowly.</p><h2>Before You Start</h2><p>Clear a space where you can stretch out your arms and lie down without hitting anything. Wear comfortable clothes and shoes with good grip, or go barefoot on a non-slip floor if you prefer. Keep a bottle of water nearby. If you have a mat, a towel, or a rug, use it for floor exercises so your knees and back are comfortable.</p><p>Always warm up first. A warm-up prepares your muscles and joints and lowers the chance of pulling something. March in place for one minute, then do slow arm circles, gentle side bends, and a few easy squats. Your warm-up should take about three to five minutes and should leave you feeling warm, not tired.</p><h3>A Note on Safety</h3><p>This article is general education, not medical advice. Stop exercising and rest if you feel pain, dizziness, chest discomfort, or unusual breathlessness. If you have a health condition, such as heart trouble, high blood pressure, diabetes, joint problems, or back trouble, or if you are recovering from an injury, talk to your doctor before starting a new exercise routine. Never push through sharp pain.</p><h2>The Basic Exercises</h2><p>These four exercises cover the main parts of your body. Learn the form first, before you worry about doing many repetitions. Good form matters more than big numbers.</p><h3>1. Squats</h3><p>Stand with your feet about shoulder-width apart. Keep your chest up and your arms out in front of you for balance. Bend your knees and push your hips back. Go down as far as you can while keeping your heels on the floor and your knees pointing in the same direction as your toes. Then push through your heels to stand back up. Do eight to twelve repetitions.</p><h3>2. Knee Push-Ups</h3><p>Start on your hands and knees, with your hands under your shoulders and your knees on the floor. Keep your body in a straight line from your head to your knees. Lower your chest towards the floor by bending your elbows, then push back up. Keep your back flat and do not let your hips sag. Do five to ten repetitions.</p><h3>3. Glute Bridge</h3><p>Lie on your back with your knees bent and your feet flat on the floor, close to your hips. Keep your arms by your sides. Push through your heels to lift your hips up until your body forms a straight line from your shoulders to your knees. Hold for a second, then lower slowly. Do ten to fifteen repetitions.</p><h3>4. Plank</h3><p>Lie face down, then lift your body onto your forearms and your toes. Keep your body in one straight line from head to heels. Do not let your hips drop or rise too high. Look at the floor and breathe normally. Hold for ten to twenty seconds to start, and rest if your form breaks.</p><h2>A Simple Weekly Routine</h2><p>Do this routine three days a week, with at least one rest day between sessions. A rest day does not mean sitting still all day. It means giving your muscles time to recover while you walk, stretch, or do light activity.</p><ul><li><strong>Warm-up:</strong> three to five minutes of marching in place, arm circles, and easy squats.</li><li><strong>Squats:</strong> two sets of eight to twelve repetitions, resting one minute between sets.</li><li><strong>Knee push-ups:</strong> two sets of five to ten repetitions.</li><li><strong>Glute bridge:</strong> two sets of ten to fifteen repetitions.</li><li><strong>Plank:</strong> two holds of ten to twenty seconds.</li><li><strong>Finish:</strong> one minute of marching in place, then gentle stretching.</li></ul><p>The whole routine takes about twenty minutes. If you are new to exercise, start with one set of each exercise instead of two. When the routine feels easier after two or three weeks, add a few more repetitions, or add a second set.</p><h2>Safe Form, Every Time</h2><p>Form is what keeps exercise safe. Move slowly and with control, especially when lowering your body. Never bounce, jerk, or rush a movement. Breathe out as you push or lift, and breathe in as you lower or return. In squats, your knees should follow the direction of your toes. If an exercise hurts a joint, stop it and try an easier version.</p><h2>Staying With It</h2><p>Pick fixed days and a fixed time for your workouts, and write them on a calendar. Three short sessions a week are enough to make progress, and a fixed schedule makes it harder to forget. Keep a simple record of what you did: the date, the exercises, and how many repetitions you managed. Watching those numbers grow slowly is one of the best rewards for sticking with it.</p>`},
    { id: 24, title: 'Understanding Interest: Loans Explained Simply', division: 'Finance & Money', category: 'Loans', date: '2026-11-11', disclaimer: GENERAL_DISCLAIMER, excerpt: 'Simple interest, compound interest and monthly payments — what a loan really costs, worked out step by step.' , body: `<p>A loan lets you borrow money now and pay it back later, usually in monthly payments. The price of borrowing is interest. Interest is the extra money you pay on top of the amount you borrowed, and it is the part of a loan that most people find confusing.</p><p>Understanding interest helps you see the true cost of a loan. In this guide, simple interest, compound interest, and monthly payments are explained simply.</p><p>This example is an illustration only, not a real loan offer. It uses round numbers to show how the math works. Real loans use different rates and terms.</p><h2>What Interest Is</h2><p>When you borrow money, the lender charges you for the use of that money. That charge is interest. It is usually shown as a yearly rate, called a percentage. A rate of ten percent a year means that for every one hundred units of money you borrow, you pay about ten units of interest in a year, if nothing else changes. The amount you borrow at the start is called the principal. The total you pay back is the principal plus the interest.</p><p>Interest is not the only cost of a loan. Some loans also have fees, such as a fee for setting up the loan or a fee for paying it back late. When you compare loans, look at the total amount you will pay, including fees, not just the interest rate.</p><h2>Simple Interest</h2><p>Simple interest is worked out only on the principal, the amount you first borrowed. The interest does not change as you pay the loan back, because it is always calculated on the same starting amount. You borrow a fixed amount, and you pay a fixed amount of interest each year on that amount. If you borrow for two years, you pay two years of interest.</p><h2>Compound Interest</h2><p>Compound interest is different. It is worked out not only on the principal, but also on the interest that has already been added. Each time interest is added, the amount you owe grows, and the next lot of interest is calculated on that larger amount.</p><p>Most long-term loans, such as home loans and many personal loans, use compound interest, usually calculated monthly. Every month, interest is added to what you owe, and the next month's interest is calculated on the new balance. If you pay on time, your payments cover the interest and slowly reduce the principal. If you miss payments, the balance can grow.</p><h2>Monthly Payments</h2><p>Most loans are repaid in monthly payments. Each payment usually covers two things. Some of it pays the interest for that month. The rest reduces the principal. Early in a loan, most of your payment goes towards interest, because the balance is still large. Later, as the balance falls, more of your payment goes towards the principal.</p><p>The size of your monthly payment depends on three things: how much you borrow, the interest rate, and how long you take to pay it back. Taking longer lowers the monthly payment, because the cost is spread over more months, but it usually raises the total amount you pay, because interest is charged for a longer time.</p><h2>A Worked Example</h2><p>The example below is an illustration only. It uses round numbers to show how the math works. It is not a real loan offer, and real rates, fees, and terms will vary. General information only. This article is not personal financial advice.</p><p>Suppose you borrow 1000 units for one year at a simple interest rate of ten percent a year. First, work out the interest. Ten percent of 1000 is 100. So the interest for the year is 100. Next, add the interest to the principal. The total to repay is 1000 plus 100, which is 1100. If you pay it back in twelve monthly payments, divide 1100 by 12. The monthly payment is about ninety-two units a month.</p><p>Now suppose the same loan used compound interest, added monthly at the same yearly rate. The monthly rate would be ten percent divided by twelve. In the first month, a small amount of interest is added to the balance, so the balance grows a little. Month by month, the interest is worked out on a slightly larger balance.</p><p>This example shows two key lessons. A longer loan usually costs more in total, even when the monthly payment is smaller. Compound interest costs more than simple interest at the same rate, because interest is charged on interest as well as on the principal.</p><h2>Before You Borrow</h2><p>Ask yourself four questions before you take a loan. First, do I need to borrow now, or can I keep saving for this instead? Second, can I pay the monthly payment every month, even if I earn less for a while? Third, what is the total amount I will pay, with interest and all extra costs? Fourth, what if I pay late one month?</p><p>Always read the loan terms in full before you sign. Check the interest rate, whether it is simple or compound, how often interest is added, the length of the loan, the monthly payment, any fees, and the total repayment. If any part is unclear, check with the bank before you sign.</p><p>Related reading: <a href="/pages/article?id=17">Monthly Budgeting: The 50/30/20 Rule Explained</a></p>`},
    { id: 25, title: 'How to Plan a Road Trip: Checklist and Costs', division: 'Travel & Lifestyle', category: 'Road Trips', date: '2026-11-11', excerpt: 'Route, fuel, stays, food and safety — a complete road-trip checklist with a realistic cost breakdown.' , body: `<p>A road trip is one of the most flexible ways to travel. You choose the route, you choose where to stop, and you can change your plans as you go. But a good road trip does not happen by accident. It takes a little planning: a sensible route, a check of the car, a plan for fuel, places to stay, food, and a clear idea of what it will cost.</p><p>The trip in the examples here is a four-day journey for two travellers, covering about one thousand km in total.</p><h2>Plan the Route</h2><p>Start by choosing your destination and the road you will take to get there. Look at a map and work out the total distance, then divide it into daily driving sections. Most people are comfortable driving for about four to six hours a day, with breaks. Driving for much longer than that in one day is tiring, and tired driving is dangerous.</p><p>On a long route, know where the fuel stops are before the road gets quiet. Download offline maps before you go, and keep them as a backup. Carry a paper map too. Tell someone your plan: give a family member or a friend your route, your overnight stops, and your travel days.</p><h2>Check the Car Before You Go</h2><p>A few checks before you leave can prevent most roadside problems. Check the engine oil, the coolant, the brake fluid, and the windscreen washer fluid. Check the tyre pressure, including the spare tyre, and look at the tyres for cuts, cracks, or worn tread. Check that all the lights and brakes work. Test the brakes before you leave.</p><p>Keep your car papers and the roadside help number with you. Pack a small emergency kit with a first-aid kit, a triangle, a blanket, and water. Keep a torch and charger in the car.</p><h2>Fuel, Stays, and Food</h2><p>Fuel is usually the biggest cost of a road trip. To estimate it, divide your total distance by the distance your car travels on one unit of fuel, then multiply by the price of fuel. Use your car's average and the trip distance to work out your fuel use.</p><p>For overnight stays, decide in advance whether you will book ahead or find a place when you arrive. In busy seasons, book your stays early. Same-day booking keeps your route open, but rooms may cost more.</p><h2>Staying Safe on the Road</h2><p>Share the driving if you can. Take a break every two hours, even if you do not feel tired. Get out of the car, stretch, and drink water at each stop. Do not drive if you are sleepy. Stop and rest early rather than risk an accident.</p><p>Keep your valuables out of sight when you leave the car, and lock the car every time. Park in well-lit places at night. Keep a power bank and some cash with you, as small stops may take cash only. If your car breaks down, move to a safe place away from traffic, put out your warning triangle, and ask for help.</p><h2>The Complete Checklist</h2><ul><li><strong>Route:</strong> destination, daily driving sections, fuel stops, overnight addresses, offline map.</li><li><strong>Car:</strong> oil, coolant, brake fluid, washer fluid, tyre pressure and spare tyre, lights, brakes.</li><li><strong>Documents:</strong> driving licence, car papers, insurance, roadside help number.</li><li><strong>Emergency kit:</strong> torch, first-aid kit, warning triangle, high-visibility vest, blanket, water.</li><li><strong>Stays:</strong> bookings confirmed, cancellation terms checked, contact numbers saved.</li><li><strong>Food and water:</strong> snacks, drinking water, a plan for one proper meal a day.</li><li><strong>Money:</strong> card, some cash, a rough daily budget written down.</li><li><strong>Phone:</strong> charger, offline map, emergency numbers, someone at home told your plan.</li><li><strong>Comfort:</strong> sunglasses, sunscreen, warm layer, rubbish bag, tissues.</li></ul><h2>Example Budget</h2><p>The budget below is only an example. It is not a list of real prices. Prices for fuel, rooms, and food vary by place, season, and country, and you should replace every number with the price you find for your own trip. The example is for two travellers, four days, and about one thousand km of driving.</p><p>Fuel for one thousand km costs the most, about two hundred and fifty. Simple lodging for three nights costs about one hundred and eighty. Food and drink for two travellers for four days cost about one hundred and sixty. Road tolls and parking cost about forty. Snacks and water cost about thirty. Keep about fifty aside for surprises on the road. Add them up and the total is about seven hundred and ten.</p><p>A flat tyre or a longer route can add cost, and a small reserve stops a surprise from ruining the trip. A good rule is to add about ten percent to your estimated total as your reserve. Plan it well, drive safely, and enjoy the road.</p><p>Related reading: <a href="/pages/article?id=19">Travel on a Budget: Plan a Trip Without Overspending</a></p>`}
  ];

  var TOOLS = [
    { id: 'netmonitor', name: 'FS AI NetMonitor', category: 'Digital', description: 'Free, privacy-first browser network diagnostics — speed test, DNS/WHOIS lookup, and AI-powered troubleshooting. See exactly how every result was measured.', badge: 'LIVE • v1.2.0', keywords: 'netmonitor network speed internet connection monitor wifi router', external: 'https://fs-ai-netmonitor.pages.dev', download: '/download/netmonitor' },
    { id: 'fuel-cost', name: 'Fuel Cost', category: 'Automotive', description: 'Total fuel cost for a trip from distance, consumption and fuel price.' },
    { id: 'mileage', name: 'Mileage', category: 'Automotive', description: 'Fuel economy in km/l and l/100 km from distance driven and fuel used.' },
    { id: 'maintenance-planner', name: 'Vehicle Maintenance Planner', category: 'Automotive', description: 'Next service date and distance from your last service and interval.' },
    { id: 'tyre-pressure', name: 'Tyre Pressure Guide', category: 'Automotive', description: 'Convert tyre pressure between PSI, bar and kPa.' },
    { id: 'monthly-budget', name: 'Monthly Budget', category: 'Finance', description: 'Split your income with the 50/30/20 rule: needs, wants, savings.' },
    { id: 'savings', name: 'Savings', category: 'Finance', description: 'Future value of regular savings with compound interest.' },
    { id: 'loan-payment', name: 'Loan Payment Estimator', category: 'Finance', description: 'Monthly loan payment from amount, annual rate and term.' },
    { id: 'currency-converter', name: 'Currency Converter', category: 'Finance', description: 'Convert an amount with a rate you enter yourself. No live rates are used — never enter a rate you have not checked.' },
    { id: 'storage-converter', name: 'Storage Converter', category: 'Digital', description: 'Convert between bytes, KB, MB, GB and TB.' },
    { id: 'internet-speed', name: 'Internet Speed Converter', category: 'Digital', description: 'Convert between Mbps, MB/s, Kbps and Gbps.' },
    { id: 'data-unit', name: 'Data Unit Converter', category: 'Digital', description: 'Convert data amounts between bits, bytes, KB, MB, GB and TB.' },
    { id: 'file-size', name: 'File Size Calculator', category: 'Digital', description: 'Estimate download time from file size and connection speed.' },
    { id: 'travel-budget', name: 'Travel Budget', category: 'Travel', description: 'Total trip budget from daily costs, days and transport.' },
    { id: 'distance-planner', name: 'Distance Planner', category: 'Travel', description: 'Travel time and fuel needed from distance and average speed.' },
    { id: 'trip-cost', name: 'Trip Cost Estimator', category: 'Travel', description: 'Full trip cost: fuel, tolls, food and stays.' },
    { id: 'age-calculator', name: 'Age Calculator', category: 'Everyday', description: 'Exact age in years, months and days from a date of birth.' },
    { id: 'percentage', name: 'Percentage Calculator', category: 'Everyday', description: 'Find a percentage of a number, or what percentage one number is of another.' },
    { id: 'date-calculator', name: 'Date Calculator', category: 'Everyday', description: 'Days between two dates, or a date a number of days from today.' },
    { id: 'unit-converter', name: 'Unit Converter', category: 'Everyday', description: 'Convert length, weight and temperature between common units.' },
    { id: 'time-calculator', name: 'Time Calculator', category: 'Everyday', description: 'Add or subtract hours and minutes, and find the difference between two times.' }
  ];

  /* Bangla mode (owner order 2026-12-25): /bn/ pages render through
     this SAME code path and markup as the English site — only the
     language changes, never the UI. BN is true only on lang="bn"
     pages; every English page takes the exact old branches. */
  var BN = typeof document !== 'undefined' && !!document.documentElement && document.documentElement.lang === 'bn';
  function bnNum(n) { return String(n).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[Number(d)]; }); }
  var BN_DIVISIONS = {
    'automotive': { name: 'অটোমোটিভ', short: 'অটোমোটিভ', tagline: 'গাড়ি, বাইক আর সামনের রাস্তা।', description: 'ঢাকার জ্যাম হোক বা গ্রামের রাস্তা — গাড়ি আর মোটরসাইকেল কেনা, যত্ন নেওয়া আর বোঝার কাজের গাইড।' },
    'ai-technology': { name: 'এআই ও প্রযুক্তি', short: 'এআই', tagline: 'সহজ বাংলায় এআই বুঝুন।', description: 'নতুনদের জন্য সহজ করে বোঝানো, আর সত্যিকারের কাজে লাগে এমন ফ্রি এআই টুলের গাইড।' },
    'gadgets-electronics': { name: 'গ্যাজেট ও ইলেকট্রনিক্স', short: 'গ্যাজেট', tagline: 'ঠিক জিনিসটা কিনুন, একবারই।', description: 'ঈদ-পূজার অফারে ফোন কেনার আগে দেখে নিন — ফোন, ল্যাপটপ আর ট্যাবলেটের কোনটা সত্যিই দরকার, কোনটা না।' },
    'finance-money': { name: 'টাকাপয়সা', short: 'টাকাপয়সা', tagline: 'টাকার কথা, সহজ ভাষায়।', description: 'বিকাশ, নগদ আর রকেটে টাকা পাঠানো থেকে বাজেট, সঞ্চয় আর ঋণ — টাকাপয়সার কথা সহজ ভাষায়, কোনো মিথ্যা আশা দেওয়া হয় না।' },
    'travel-lifestyle': { name: 'ভ্রমণ ও জীবনযাপন', short: 'ভ্রমণ', tagline: 'ভালো করে ঘুরুন, খরচ বুঝে।', description: 'ঈদে বাড়ি যাওয়া হোক বা কক্সবাজার-সাজেক ঘোরা — কম খরচে যাওয়ার আর আগে থেকে প্ল্যান করার গাইড।' },
    'digital-tools': { name: 'ডিজিটাল টুলস', short: 'ডিজিটাল টুলস', tagline: 'ফ্রি টুলস, এখনই ব্যবহার করুন।', description: 'কনভার্টার আর ক্যালকুলেটর — সাইন-আপ লাগে না, ডাউনলোড লাগে না, টাকাও লাগে না।' },
    'health-wellness': { name: 'স্বাস্থ্য', short: 'স্বাস্থ্য', tagline: 'রোজ ছোট ছোট পদক্ষেপ।', description: 'প্রচণ্ড গরমে পানি খাওয়া, রোজ হাঁটা আর ঘরে বসে ব্যায়াম — ধরে রাখা যায় এমন অভ্যাসের গাইড।' },
    'education-learning': { name: 'পড়াশোনা ও শেখা', short: 'পড়াশোনা', tagline: 'নতুন কাজ শিখুন নিজের গতিতে।', description: 'পড়াশোনা, নতুন কাজ শেখা আর সারাজীবন শিখতে থাকার কাজের গাইড।' }
  };
  function bnDivision(d) { return (d && BN_DIVISIONS[d.id]) || { name: d.name, short: d.short, tagline: d.tagline, description: d.description }; }
  var BN_TOOL_CATS = { 'Digital': 'ডিজিটাল', 'Automotive': 'অটোমোটিভ', 'Finance': 'টাকাপয়সা', 'Travel': 'ভ্রমণ', 'Everyday': 'রোজকার' };
  var BN_TOOLS = {
    'netmonitor': { name: 'FS AI NetMonitor', description: 'লোডশেডিংয়ের পর নেট ধীর হয়ে গেল? গ্রামে সিগন্যাল দুর্বল? ডেটা প্যাক শেষ হওয়ার আগেই ব্রাউজারে ফ্রি স্পিড টেস্ট করে দেখে নিন। আপনার তথ্য গোপন থাকে, আর প্রতিটা ফল কীভাবে মাপা হলো তা পরিষ্কার দেখতে পাবেন।' },
    'fuel-cost': { name: 'তেলের খরচ', description: 'দূরত্ব, তেল খরচ আর তেলের দাম থেকে পুরো পথের খরচের হিসাব।' },
    'mileage': { name: 'মাইলেজ', description: 'কত পথ গেলেন আর কত তেল লাগল, তা থেকে কিলোমিটার প্রতি লিটার হিসাব।' },
    'maintenance-planner': { name: 'সার্ভিসিংয়ের প্ল্যান', description: 'শেষ সার্ভিসিং আর ব্যবধান থেকে পরের সার্ভিসিংয়ের তারিখ আর দূরত্ব।' },
    'tyre-pressure': { name: 'টায়ারের হাওয়া', description: 'টায়ারের হাওয়া PSI, bar আর kPa-তে বদলে দেখুন।' },
    'monthly-budget': { name: 'মাসের বাজেট', description: '৫০/৩০/২০ নিয়মে আয় ভাগ করুন: দরকার, শখ আর সঞ্চয়।' },
    'savings': { name: 'সঞ্চয়', description: 'নিয়মিত সঞ্চয় সুদে বেড়ে ভবিষ্যতে কত হবে, তার হিসাব।' },
    'loan-payment': { name: 'ঋণের কিস্তি', description: 'ঋণের পরিমাণ, সুদের হার আর মেয়াদ থেকে মাসের কিস্তির হিসাব।' },
    'currency-converter': { name: 'টাকার হিসাব বদলানো', description: 'নিজের দেওয়া রেটে হিসাব বদলান — বিকাশ-নগদের হিসাবও বাংলাদেশি টাকায় (৳) দিয়েই শুরু হয়। লাইভ রেট ব্যবহার হয় না।' },
    'storage-converter': { name: 'স্টোরেজ বদলানো', description: 'বাইট, KB, MB, GB আর TB-এর মধ্যে বদলে দেখুন।' },
    'internet-speed': { name: 'ইন্টারনেটের গতি বদলানো', description: 'Mbps, MB/s, Kbps আর Gbps-এর মধ্যে বদলে দেখুন।' },
    'data-unit': { name: 'ডেটার হিসাব বদলানো', description: 'ডেটা প্যাকের হিসাব বিট, বাইট, KB, MB, GB আর TB-তে বদলে দেখুন।' },
    'file-size': { name: 'ফাইলের সাইজ আর ডাউনলোডের সময়', description: 'ফাইলের সাইজ আর নেটের গতি থেকে ডাউনলোডে কত সময় লাগবে, তার হিসাব।' },
    'travel-budget': { name: 'ভ্রমণের বাজেট', description: 'রোজকার খরচ, দিন আর যাতায়াত থেকে পুরো ভ্রমণের বাজেট।' },
    'distance-planner': { name: 'দূরত্বের প্ল্যান', description: 'দূরত্ব আর গড় গতি থেকে পৌঁছানোর সময় আর তেলের হিসাব।' },
    'trip-cost': { name: 'ভ্রমণের মোট খরচ', description: 'পুরো খরচের হিসাব: তেল, টোল, খাওয়া আর থাকা।' },
    'age-calculator': { name: 'বয়সের হিসাব', description: 'জন্মতারিখ থেকে বছর, মাস আর দিনে ঠিকঠাক বয়স।' },
    'percentage': { name: 'শতকরার হিসাব', description: 'কোনো সংখ্যার শতকরা কত, বা একটা সংখ্যা আরেকটার কত শতাংশ।' },
    'date-calculator': { name: 'তারিখের হিসাব', description: 'দুই তারিখের মধ্যে কত দিন, বা আজ থেকে এত দিন পর কোন তারিখ।' },
    'unit-converter': { name: 'একক বদলানো', description: 'দৈর্ঘ্য, ওজন আর তাপমাত্রা চেনা এককে বদলে দেখুন।' },
    'time-calculator': { name: 'সময়ের হিসাব', description: 'ঘণ্টা আর মিনিট যোগ-বিয়োগ করুন, দুই সময়ের পার্থক্য দেখুন।' }
  };
  function bnTool(t) { var b = BN_TOOLS[t.id] || {}; return { name: b.name || t.name, description: b.description || t.description, category: BN_TOOL_CATS[t.category] || t.category }; }
  /* The Bangla articles (window.FSAI_BN_ARTICLES from bn-data.js,
     loaded before app.js on /bn/ pages) as card-ready objects:
     Bangla title/body, real date/category from the English bundle. */
  function bnArticles() {
    var data = (typeof window !== 'undefined' && window.FSAI_BN_ARTICLES) || {};
    return Object.keys(data).map(function (id) {
      var seed = ARTICLES.find(function (a) { return a.id === Number(id); }) || {};
      var firstP = String(data[id].body || '').match(/<p>([\s\S]*?)<\/p>/);
      return { id: Number(id), title: data[id].title, division: data[id].division, category: 'বাংলায় পড়ুন',
        date: seed.date || '', excerpt: firstP ? firstP[1].replace(/<[^>]*>/g, '') : '', body: data[id].body, bn: true };
    }).sort(function (a, b) { return a.id - b.id; });
  }
  function bnArticleFor(a) { return bnArticles().find(function (x) { return x.id === a.id; }) || null; }

  var AGENTS = [
    { id: 'business-manager', name: 'Business Manager', role: 'Central coordination', status: 'Ready' },
    { id: 'automotive-research', name: 'Automotive Research', role: 'Automotive division research', status: 'Ready' },
    { id: 'technology-research', name: 'Technology Research', role: 'AI & Technology research', status: 'Ready' },
    { id: 'gadget-research', name: 'Gadget Research', role: 'Gadgets & Electronics research', status: 'Ready' },
    { id: 'finance-research', name: 'Finance Research', role: 'Finance & Money research', status: 'Ready' },
    { id: 'travel-research', name: 'Travel Research', role: 'Travel & Lifestyle research', status: 'Ready' },
    { id: 'digital-tools', name: 'Digital Tools', role: 'Tools division', status: 'Ready' },
    { id: 'health-research', name: 'Health Research', role: 'Health & Wellness research', status: 'Ready' },
    { id: 'education-research', name: 'Education Research', role: 'Education & Learning research', status: 'Ready' },
    { id: 'seo', name: 'SEO', role: 'Search optimisation', status: 'Ready' },
    { id: 'content-creation', name: 'Content Creation', role: 'Article drafting', status: 'Ready' },
    { id: 'fact-checking', name: 'Fact Checking', role: 'Accuracy verification', status: 'Ready' },
    { id: 'publishing', name: 'Publishing', role: 'Publishing after owner approval', status: 'Ready' },
    { id: 'analytics', name: 'Analytics', role: 'Performance reporting', status: 'Ready' },
    { id: 'monetization', name: 'Monetization', role: 'Ad income (ads only)', status: 'Ready' },
    { id: 'security', name: 'Security', role: 'Security & monitoring', status: 'Ready' }
  ];

  /* Account statuses, verified 2026-11-11/13 — Search Console is verified
     (verification file google745797e85dfd966e.html is served from this site)
     and Analytics is connected (GA4 G-JVSCJT2DHJ is tagged on every public
     page). Facebook / WhatsApp Business / Business Email are PAUSED by the
     owner — not created, no progress claimed. AdSense / Affiliate pending. */
  var ACCOUNTS = [
    { name: 'GitHub', handle: 'mdalfahad841-code/fs-ai', url: 'https://github.com/mdalfahad841-code/fs-ai', status: 'Exists', detail: 'Public repository fs-ai exists.' },
    { name: 'YouTube', handle: '@FSAI-e5f', url: 'https://www.youtube.com/@FSAI-e5f', status: 'Exists', detail: 'Channel handle @FSAI-e5f.' },
    { name: 'Pinterest', handle: 'watchwithf', url: 'https://www.pinterest.com/watchwithf/', status: 'Exists', detail: 'Profile watchwithf.' },
    { name: 'Instagram', handle: '@fsai.406', url: 'https://www.instagram.com/fsai.406', status: 'Exists', detail: 'Profile @fsai.406.' },
    { name: 'Threads', handle: '@fsai.406', url: 'https://www.threads.com/@fsai.406', status: 'Exists', detail: 'Profile @fsai.406 — verified signed in 2026-11-27.' },
    { name: 'Facebook', handle: null, url: null, status: 'Paused', detail: 'Paused by owner — not created yet.' },
    { name: 'WhatsApp Business', handle: null, url: null, status: 'Paused', detail: 'Paused by owner — not created yet.' },
    { name: 'Business Email', handle: null, url: null, status: 'Paused', detail: 'Paused by owner — not created yet.' },
    { name: 'Search Console', handle: 'Verified 2026-11-11', url: null, status: 'Verified', detail: 'Verified — verification file google745797e85dfd966e.html is served from this site.' },
    { name: 'Analytics', handle: 'GA4 G-JVSCJT2DHJ', url: null, status: 'Tracking Connected — Reporting API Not Connected', detail: 'Tracking Connected — GA4 tag G-JVSCJT2DHJ is live on every public page; no GA4 Reporting API is connected. Traffic is reported as "Data unavailable" until a real GA4 report is wired in; no numbers are claimed.' },
    { name: 'AdSense', handle: null, url: null, status: 'Pending', detail: 'Not applied for yet — revenue is $0.00.' },
    { name: 'Affiliate', handle: null, url: null, status: 'Pending', detail: 'Not started yet.' }
  ];

  var SITE = {
    name: 'FS AI', fullName: 'FAHAD SOMRAT AI', tagline: 'One Platform. Multiple Possibilities.',
    hero: 'EXPLORE MORE. KNOW MORE. DO MORE.',
    founder: 'Fahad Somrat',
    revenue: '$0.00', traffic: 'Data unavailable'
  };

  function divisionById(id) { return DIVISIONS.find(function (d) { return d.id === id; }) || null; }
  /* Division-page state for a ?division= slug: 'all' when no slug is given,
     'division' when it matches a real division, 'not-found' when it matches
     none. The page uses this so an unknown slug shows "Division not found"
     instead of silently falling back to the all-divisions view. */
  function divisionPageState(id) {
    if (!id) return { status: 'all', division: null, slug: null };
    var div = divisionById(id);
    if (!div) return { status: 'not-found', division: null, slug: id };
    return { status: 'division', division: div, slug: id };
  }
  function articlesByDivision(name) { return ARTICLES.filter(function (a) { return a.division === name; }); }
  /* Related guides (site traffic, 2026-11-23): 3 articles for the
     article page — same division first (newest first), then other
     divisions to fill to 3. Never the current article, and never an
     article the current body already links (2026-11-28: bodies now
     carry a Related-reading link; without this the linked article
     would appear twice in the served source — once in the body, once
     in the related list — breaking the A4 exactly-once rule, while
     the SEO internal-links rule requires the body link). `list` is the
     merged ARTICLES array (published only — drafts never enter it,
     static-wins), so the picker can never surface a draft. Pure: takes
     the list, returns a new array, changes nothing. */
  /* Article ids linked from a body (`?id=N` / `&id=N`) — the same
     extraction the backend SEO check uses (publishing/divisions.js
     extractLinkedArticleIds). */
  function linkedArticleIds(body) {
    var ids = {};
    var m;
    var re = /[?&]id=(\d+)/g;
    while ((m = re.exec(String(body || ''))) !== null) ids[Number(m[1])] = true;
    return ids;
  }
  function relatedArticles(current, list) {
    var items = Array.isArray(list) ? list : ARTICLES;
    var currentId = current ? current.id : null;
    var linked = linkedArticleIds(current ? current.body : '');
    var same = [];
    var other = [];
    var i;
    for (i = 0; i < items.length; i += 1) {
      var a = items[i];
      if (!a || a.id === currentId || linked[a.id]) continue;
      if (current && a.division === current.division) same.push(a); else other.push(a);
    }
    same.sort(sortLatestFirst);
    other.sort(sortLatestFirst);
    return same.concat(other).slice(0, 3);
  }
  function articleById(id) { return ARTICLES.find(function (a) { return a.id === Number(id); }) || null; }
  /* Reading sequence (owner order 2026-11-27): the 6 series arcs from
     the idea bank — a fixed "next guide" order per arc. Data only: no
     article body, title or publish status is touched. `list` is the
     merged published ARTICLES list (same source as relatedArticles),
     so a next article that is a draft — or not yet published — can
     never be linked: the nav is dropped instead of linking a draft.
     The last article in an arc loops back to the first ("start
     again"), so the sequence never dead-ends. Pure: takes the list,
     returns a new object, changes nothing. */
  var SERIES_ARCS = [
    { name: 'EV series', ids: [1, 7, 8] },
    { name: 'Buying guides', ids: [4, 10, 12, 15, 16] },
    { name: 'Money basics', ids: [17, 18, 24] },
    { name: 'Health basics', ids: [21, 23] },
    { name: 'Free tools', ids: [14, 20] },
    { name: 'Travel', ids: [19, 25] }
  ];
  function seriesForArticle(current, list) {
    var items = Array.isArray(list) ? list : ARTICLES;
    if (!current) return null;
    var arc = null;
    var index = -1;
    var i;
    var j;
    for (i = 0; i < SERIES_ARCS.length; i += 1) {
      j = SERIES_ARCS[i].ids.indexOf(current.id);
      if (j !== -1) { arc = SERIES_ARCS[i]; index = j; break; }
    }
    if (!arc) return null; /* not in any arc — no nav */
    var byId = {};
    for (i = 0; i < items.length; i += 1) if (items[i]) byId[items[i].id] = items[i];
    if (!byId[current.id]) return null; /* current not in the published list — no nav */
    var next = byId[arc.ids[(index + 1) % arc.ids.length]] || null;
    if (!next) return null; /* next not published yet — never link a draft */
    return { arc: arc.name, ids: arc.ids.slice(), index: index, total: arc.ids.length, next: next, isLast: index === arc.ids.length - 1 };
  }
  /* The nav block for the article page: a small "Part X of Y" label
     plus the next-guide link. Returns '' when there is no arc, so the
     page renders nothing extra on articles outside any arc. */
  function renderSeriesNav(current, list) {
    var s = seriesForArticle(current, list);
    if (!s) return '';
    var part = 'Part ' + (s.index + 1) + ' of ' + s.total;
    /* The next guide also carries its per-division topic number (owner
       order 2026-11-27) in full "Division · Topic N" form — arcs cross
       divisions (Buying guides: Automotive → Gadgets; Free tools: AI &
       Technology → Digital Tools), so the division is informative here.
       The number is computed from the same list the arc was picked from,
       so it can never point at a draft. */
    var items = Array.isArray(list) ? list : ARTICLES;
    var topicNo = divisionTopicNo(s.next, items);
    var topicSuffix = topicNo ? ' <span class="series-nav-topic">' + esc(s.next.division) + ' · Topic ' + topicNo + '</span>' : '';
    var nextLine = s.isLast
      ? 'You finished the ' + esc(s.arc) + ' — start again: <a href="article?id=' + s.next.id + '">' + esc(s.next.title) + '</a> →' + topicSuffix
      : 'Next guide: <a href="article?id=' + s.next.id + '">' + esc(s.next.title) + '</a> →' + topicSuffix;
    return '<nav class="series-nav" aria-label="Reading sequence"><p class="series-nav-label">' + esc(s.arc) + ' · ' + part + '</p><p class="series-nav-next">' + nextLine + '</p></nav>';
  }
  function countsByDivision() {
    return DIVISIONS.map(function (d) {
      return { division: d.name, count: articlesByDivision(d.name).length };
    });
  }
  function formatDate(iso) {
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(BN ? 'bn-BD' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* Internal AI-draft banner strip (2026-11-20): the public article page
     must never render the AI-DRAFT warning block. The publish layer
     already strips + validates before anything can publish, and the API
     strips again — this is the last net, on the page that actually renders
     the body. Same markers as backend/utils/draftBanner.js: a line only
     counts when it STARTS with one of them, so prose that merely mentions
     AI-DRAFT mid-sentence is left alone. The leading banner block goes
     together with its surrounding blank lines; any stray banner line
     further down is dropped too. */
  var DRAFT_BANNER_LINE_RE = /^\s*(AI-DRAFT\b.*|This draft was written by\b.*|It has NOT been fact-checked\b.*|SCAFFOLD\b.*)$/i;
  function stripDraftBanner(body) {
    if (typeof body !== 'string' || body === '') return body;
    var lines = body.split('\n');
    var i = 0;
    var sawBanner = false;
    while (i < lines.length) {
      if (DRAFT_BANNER_LINE_RE.test(lines[i])) { sawBanner = true; i += 1; continue; }
      if (lines[i].trim() === '') { i += 1; continue; }
      break;
    }
    var rest = sawBanner ? lines.slice(i) : lines;
    var out = [];
    var j;
    for (j = 0; j < rest.length; j += 1) {
      if (!DRAFT_BANNER_LINE_RE.test(rest[j])) out.push(rest[j]);
    }
    var cleaned = out.join('\n');
    return cleaned === body ? body : cleaned;
  }

  /* Markdown bodies (2026-11-28): D1 bodies are markdown — "## "
     headings, blank-line paragraphs, "[text](url)" links, "- " bullets,
     "**bold**" — but the article page inserts the body as HTML, so a
     markdown body showed literal "##" markers and a raw link on the
     live page (#38, verified 2026-11-28; #1, an HTML bundle body,
     renders clean). The static bundle is HTML because the bundle build
     converts at build time; live-merged rows arrive raw. Converting
     D1 bodies is not an option: the publish gate compares body_hash,
     so a conversion would stale the stored PASS rows, and a fresh
     HTML re-check fails on the platform's extractClaims HTML bug.
     So the page renders markdown at render time instead.
     Detection: a body is markdown when a line starts with a "# "
     heading ("## " / "### ") or it contains a "[text](url)" link.
     HTML bundle bodies contain neither, so they pass through
     BYTE-IDENTICAL — never re-parsed or re-serialised. The converter
     is the same line-based state machine the bundle regen used
     (proven on all six live-merged bodies, visible-text parity
     verified), so runtime output matches the bundle build's HTML for
     the same input. Headings, bullets and paragraphs are recognised
     per line, so a heading with no blank line after it and a bullet
     list straight after a label line still convert. */
  var MD_HEADING_RE = /^#{1,3}\s+\S/m;
  var MD_LINK_RE = /\[[^\]]+\]\([^)]+\)/;
  function isMarkdownBody(body) {
    if (typeof body !== 'string' || body === '') return false;
    return MD_HEADING_RE.test(body) || MD_LINK_RE.test(body);
  }
  /* Article-body sanitisation (security audit 2026-12-11): bodies are
     AI/owner-authored and rendered with innerHTML, so they are treated
     as untrusted markup. Markdown text is HTML-escaped before the
     link/bold substitutions, link URLs are allowlisted, and HTML
     bodies pass an allowlist sanitiser. A body that is already safe
     (every tag/attribute allowlisted, every URL safe) is returned
     BYTE-IDENTICAL — the static bundle bodies must not change. */
  var ARTICLE_TAGS = {
    p: 1, h2: 1, h3: 1, h4: 1, ul: 1, ol: 1, li: 1, strong: 1, em: 1,
    b: 1, i: 1, u: 1, s: 1, blockquote: 1, code: 1, pre: 1, a: 1,
    img: 1, figure: 1, figcaption: 1, table: 1, thead: 1, tbody: 1,
    tr: 1, th: 1, td: 1, br: 1, hr: 1, span: 1, div: 1, small: 1,
    sup: 1, sub: 1
  };
  var ARTICLE_DROP_CONTENT = {
    script: 1, style: 1, iframe: 1, object: 1, embed: 1, form: 1,
    textarea: 1, select: 1, button: 1, title: 1, svg: 1, math: 1,
    video: 1, audio: 1, template: 1, noscript: 1, xmp: 1, plaintext: 1
  };
  var ARTICLE_ATTRS = {
    a: { href: 1, title: 1, rel: 1, target: 1 },
    img: { src: 1, alt: 1, width: 1, height: 1, loading: 1 },
    td: { colspan: 1, rowspan: 1 }, th: { colspan: 1, rowspan: 1 }
  };
  function decodeEntitiesForCheck(v) {
    return String(v)
      .replace(/&#x([0-9a-f]+);?/gi, function (m, h) { return String.fromCharCode(parseInt(h, 16)); })
      .replace(/&#(\d+);?/g, function (m, d) { return String.fromCharCode(parseInt(d, 10)); })
      .replace(/&colon;/gi, ':').replace(/&(tab|newline);/gi, '');
  }
  function isSafeArticleUrl(value, isImg) {
    if (typeof value !== 'string') return false;
    var v = decodeEntitiesForCheck(value).replace(/[\u0000-\u0020\u007f]/g, '');
    if (!v || v.indexOf('\\') !== -1) return false;
    if (/^https:\/\//i.test(v)) return true;
    if (!isImg && /^(http:\/\/|mailto:|tel:)/i.test(v)) return true;
    if (isImg && /^data:image\/(png|jpeg|gif|webp);base64,/i.test(v)) return true;
    if (/^(\/|#|\?|\.\/|\.\.\/)/.test(v) && !/^\/\//.test(v)) return true;
    // Bare relative path (no scheme): no colon before any / ? #
    return !/^[a-z][a-z0-9+.-]*:/i.test(v);
  }
  function parseTagAttrs(attrText) {
    var attrs = [];
    var re = /([^\s"'\/=<>`]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    var m;
    while ((m = re.exec(attrText || '')) !== null) {
      attrs.push({ name: m[1].toLowerCase(), value: m[2] !== undefined ? m[2] : (m[3] !== undefined ? m[3] : (m[4] !== undefined ? m[4] : '')) });
    }
    return attrs;
  }
  function sanitizeArticleHtml(html) {
    if (typeof html !== 'string' || html === '') return html;
    var tokenRe = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9-]*)((?:\s+(?:[^<>"'\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?))*)\s*(\/?)>|([^<]+)|</g;
    var out = [];
    var changed = false;
    var dropUntil = null;
    var m;
    while ((m = tokenRe.exec(html)) !== null) {
      var raw = m[0];
      if (m[4] !== undefined) { if (!dropUntil) out.push(m[4]); continue; }
      if (raw === '<') { changed = true; if (!dropUntil) out.push('&lt;'); continue; }
      if (raw.indexOf('<!--') === 0) { changed = true; continue; }
      var tag = m[1].toLowerCase();
      var isClose = raw.charAt(1) === '/';
      if (dropUntil) {
        if (isClose && tag === dropUntil) dropUntil = null;
        changed = true;
        continue;
      }
      if (ARTICLE_DROP_CONTENT[tag]) {
        changed = true;
        if (!isClose && m[3] !== '/') dropUntil = tag;
        continue;
      }
      if (!ARTICLE_TAGS[tag]) { changed = true; continue; }
      if (isClose) { out.push('</' + tag + '>'); continue; }
      var allowed = ARTICLE_ATTRS[tag] || {};
      var kept = [];
      var attrs = parseTagAttrs(m[2]);
      for (var i = 0; i < attrs.length; i++) {
        var a = attrs[i];
        if (a.name === 'class' || a.name === 'id') {
          if (/^[a-zA-Z0-9 _-]+$/.test(a.value)) kept.push(a); else changed = true;
          continue;
        }
        if (!allowed[a.name]) { changed = true; continue; }
        if ((a.name === 'href' && !isSafeArticleUrl(a.value, false))
            || (a.name === 'src' && !isSafeArticleUrl(a.value, true))) { changed = true; continue; }
        if (a.name === 'target' && a.value !== '_blank' && a.value !== '_self') { changed = true; continue; }
        kept.push(a);
      }
      var hasBlank = kept.some(function (a) { return a.name === 'target' && a.value === '_blank'; });
      var hasRel = kept.some(function (a) { return a.name === 'rel'; });
      if (hasBlank && !hasRel) { kept.push({ name: 'rel', value: 'noopener noreferrer' }); changed = true; }
      if (kept.length !== attrs.length) changed = true;
      var rebuilt = '<' + tag + kept.map(function (a) {
        return ' ' + a.name + '="' + esc(a.value) + '"';
      }).join('') + (m[3] === '/' ? '/' : '') + '>';
      if (rebuilt !== raw) {
        // Attribute spacing/quoting differences alone do not force a
        // rewrite of an otherwise-safe tag; only dropped/added parts do.
        if (changed) out.push(rebuilt); else out.push(raw);
      } else {
        out.push(raw);
      }
    }
    return changed ? out.join('') : html;
  }
  function mdInline(s) {
    // Text-node escaping only (& < >): quotes/apostrophes are safe in
    // text and escaping them would churn every rendered article.
    s = String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (whole, text, url) {
      var clean = url.replace(/&amp;/g, '&').trim();
      if (!isSafeArticleUrl(clean, false) || /["'<>\s]/.test(clean)) return text;
      return '<a href="' + esc(clean) + '">' + text + '</a>';
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    return s;
  }
  function renderMarkdownBody(body) {
    var lines = String(body).split('\n');
    var out = [];
    var para = [];
    var items = [];
    var flushPara = function () { if (para.length) { out.push('<p>' + mdInline(para.join(' ')) + '</p>'); para = []; } };
    var flushList = function () { if (items.length) { out.push('<ul>' + items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>'); items = []; } };
    var i;
    for (i = 0; i < lines.length; i += 1) {
      var ln = lines[i].trim();
      if (!ln) { flushPara(); flushList(); continue; }
      var h3 = ln.match(/^###\s+(.*)$/);
      var h2 = !h3 && ln.match(/^##\s+(.*)$/);
      if (h3 || h2) { flushPara(); flushList(); out.push(h3 ? '<h3>' + mdInline(h3[1].trim()) + '</h3>' : '<h2>' + mdInline(h2[1].trim()) + '</h2>'); continue; }
      var bullet = ln.match(/^[-*]\s+(.*)$/);
      if (bullet) { flushPara(); items.push(mdInline(bullet[1].trim())); continue; }
      if (items.length) { items[items.length - 1] += ' ' + mdInline(ln); continue; }
      if (ln.charAt(0) === '<') { flushPara(); out.push(sanitizeArticleHtml(ln)); continue; }
      para.push(ln);
    }
    flushPara(); flushList();
    return out.join('');
  }
  /* The article page's body renderer: strip the internal draft banner
     first (line-based, works for both formats), then convert markdown
     bodies to HTML; HTML bodies pass through unchanged. */
  function renderBody(body) {
    var cleaned = stripDraftBanner(body);
    if (typeof cleaned !== 'string' || cleaned === '') return cleaned;
    return isMarkdownBody(cleaned) ? renderMarkdownBody(cleaned) : sanitizeArticleHtml(cleaned);
  }

  /* Live articles (Phase 2, 2026-11-22; precedence fixed 2026-12-12):
     the public pages read the live published list from the Worker
     (GET /api/articles, published-only, D1-backed) and merge it over
     the static bundle, so a newly auto-published article appears
     without a manual deploy AND a dashboard edit to an existing
     article surfaces immediately. Merge rule: for ids present in
     both, the LIVE (D1) row wins for title/division/excerpt/body/
     slug/disclaimer/SEO — the static bundle is only an offline /
     API-failure fallback. The replacement happens IN PLACE at the
     static article's index, so article count, list order and
     per-division topic numbering are unchanged. Two static-only
     fields are preserved on a shared id: `category` (the live row
     carries only category_id, no name) and `date` (the original
     publish date; an edit must not renumber topics). Static-only
     ids are kept, so a partial or empty live response can never
     delete an article. Pages render only after liveReady settles
     (bounded by the 5 s timeout), so no stale static body is shown
     when the API answers.
     Field mapping: the live row carries `division` (slug) and
     `division_name`; the frontend carries `division` (name).
     publishedAt (or published_at) is normalised to a YYYY-MM-DD
     date. The body is rendered by the exact same code path as a
     static article's body — there is no second renderer. On ANY
     failure the static bundle is used exactly as today.
     In-memory only: nothing is persisted, so there is no stale data
     across visits. */
  var LIVE_API_URL = 'https://fs-ai.mdalfahad841.workers.dev/api/articles?limit=100';
  var LIVE_TIMEOUT_MS = 5000;

  function divisionNameForSlug(slug) {
    var d = DIVISIONS.find(function (x) { return x.id === slug; });
    return d ? d.name : '';
  }

  function mapLiveArticle(row) {
    if (!row || typeof row !== 'object') return null;
    var id = Number(row.id);
    if (!id || !isFinite(id)) return null;
    if (typeof row.title !== 'string' || row.title.trim() === '') return null;
    var publishedAt = (typeof row.publishedAt === 'string') ? row.publishedAt : ((typeof row.published_at === 'string') ? row.published_at : '');
    var date = (/^\d{4}-\d{2}-\d{2}/.test(publishedAt)) ? publishedAt.slice(0, 10) : '';
    var divisionName = (typeof row.division_name === 'string' && row.division_name) ? row.division_name : divisionNameForSlug(row.division);
    if (!divisionName) return null; /* unplaceable row (no division name and unknown slug) — skip, never render half-mapped */
    var a = {
      id: id,
      title: row.title,
      division: divisionName,
      category: '',
      date: date,
      excerpt: (typeof row.excerpt === 'string') ? row.excerpt : '',
      body: (typeof row.body === 'string') ? row.body : ''
    };
    if (typeof row.slug === 'string' && row.slug) a.slug = row.slug;
    if (typeof row.disclaimer === 'string' && row.disclaimer) a.disclaimer = row.disclaimer;
    if (typeof row.seo_title === 'string' && row.seo_title) a.seoTitle = row.seo_title;
    if (typeof row.seo_description === 'string' && row.seo_description) a.seoDescription = row.seo_description;
    return a;
  }

  function mergeLiveArticles(staticList, liveRows) {
    var indexById = {};
    var i;
    for (i = 0; i < staticList.length; i += 1) indexById[staticList[i].id] = i;
    var merged = staticList.slice();
    var added = [];
    var seen = {};
    var rows = Array.isArray(liveRows) ? liveRows : [];
    for (i = 0; i < rows.length; i += 1) {
      var mapped = mapLiveArticle(rows[i]);
      if (!mapped || seen[mapped.id]) continue;
      seen[mapped.id] = true;
      if (Object.prototype.hasOwnProperty.call(indexById, mapped.id)) {
        /* Shared id: live (D1) content wins, replaced in place so
           order/numbering hold; static category + publish date kept. */
        var seed = staticList[indexById[mapped.id]];
        var replacement = {};
        var k;
        for (k in seed) replacement[k] = seed[k];
        for (k in mapped) replacement[k] = mapped[k];
        replacement.category = seed.category || mapped.category;
        replacement.date = seed.date || mapped.date;
        merged[indexById[mapped.id]] = replacement;
      } else {
        added.push(mapped);
      }
    }
    added.sort(function (a, b) { return a.id - b.id; });
    for (i = 0; i < added.length; i += 1) merged.push(added[i]);
    return merged;
  }

  function applyLiveArticles(liveRows) {
    var merged = mergeLiveArticles(ARTICLES, liveRows);
    var changed = merged.length !== ARTICLES.length;
    for (var j = 0; !changed && j < merged.length; j += 1) {
      if (merged[j] !== ARTICLES[j]) changed = true; /* shared-id live replacement */
    }
    if (!changed) return false; /* nothing new or updated */
    /* Replace the array contents IN PLACE: window.FSAI.ARTICLES and every
       closure over ARTICLES keep pointing at the same array object. */
    ARTICLES.length = 0;
    for (var i = 0; i < merged.length; i += 1) ARTICLES.push(merged[i]);
    /* Division card counts are data-driven from the merged list. */
    DIVISIONS.forEach(function (d) { d.articleCount = articlesByDivision(d.name).length; });
    return true;
  }

  /* The fetch starts at parse time (app.js loads synchronously, before the
     page scripts), so it usually resolves before DOMContentLoaded. The
     promise ALWAYS resolves — true when live articles were merged, false
     otherwise — so a render waiting on it can never hang: the wait is
     bounded by the 5 s timeout even if AbortController is unavailable. */
  var liveReady = (function () {
    if (typeof fetch !== 'function') return Promise.resolve(false);
    var controller = null;
    if (typeof AbortController !== 'undefined') {
      try { controller = new AbortController(); } catch (e) { controller = null; }
    }
    var timeoutId = null;
    var fetched = fetch(LIVE_API_URL, { cache: 'no-store', signal: controller ? controller.signal : undefined })
      .then(function (res) {
        if (!res || !res.ok) return null;
        return res.json();
      })
      .then(function (data) {
        if (!data || !Array.isArray(data.articles)) return false;
        return applyLiveArticles(data.articles);
      })
      .catch(function () { return false; });
    var timeout = (typeof setTimeout === 'function')
      ? new Promise(function (resolve) {
          timeoutId = setTimeout(function () {
            if (controller) { try { controller.abort(); } catch (e) { /* already settled */ } }
            resolve(false);
          }, LIVE_TIMEOUT_MS);
        })
      : null;
    var raced = timeout ? Promise.race([fetched, timeout]) : fetched;
    return raced.then(function (ok) {
      if (timeoutId !== null && typeof clearTimeout === 'function') clearTimeout(timeoutId);
      return !!ok;
    });
  })();


  /* P-C (2026-12-18): article + division + tools helpers. Pure and
     honest: featured = newest real article, no popularity signal is
     invented anywhere (there is no view-count data to rank by). */
  function sortOldestFirst(a, b) {
    var d = String(a.date).localeCompare(String(b.date));
    return d !== 0 ? d : a.id - b.id;
  }
  /* Prev/next in the site sequence: the article's own division in
     topic order (date ascending, ties by id — the same order
     divisionTopicNo numbers). Ends return null, never a wrap-around
     link dressed as "next". */
  function prevNextArticle(current, list) {
    var items = Array.isArray(list) ? list : ARTICLES;
    if (!current) return { prev: null, next: null };
    var same = items.filter(function (x) { return x && x.division === current.division; }).sort(sortOldestFirst);
    for (var i = 0; i < same.length; i++) {
      if (same[i].id === current.id) {
        return { prev: same[i - 1] || null, next: same[i + 1] || null };
      }
    }
    return { prev: null, next: null };
  }
  function divisionCategories(list) {
    var seen = {};
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (a) {
      if (a && a.category && !seen[a.category]) { seen[a.category] = true; out.push(a.category); }
    });
    return out.sort(function (x, y) { return x.localeCompare(y); });
  }
  /* Search-within-category + category filter + sort for a division
     list. Query matches title/excerpt/category (case-insensitive).
     Sort: 'newest' (default) / 'oldest' / 'title'. Input never
     mutated. */
  function filterDivisionArticles(list, opts) {
    var o = opts || {};
    var q = String(o.query || '').trim().toLowerCase();
    var cat = o.category || '';
    var out = (Array.isArray(list) ? list : []).filter(function (a) {
      if (!a) return false;
      if (cat && a.category !== cat) return false;
      if (!q) return true;
      return (a.title + ' ' + (a.excerpt || '') + ' ' + (a.category || '')).toLowerCase().indexOf(q) !== -1;
    });
    if (o.sort === 'oldest') out.sort(sortOldestFirst);
    else if (o.sort === 'title') out.sort(function (a, b) { return String(a.title).localeCompare(String(b.title)); });
    else out.sort(sortLatestFirst);
    return out;
  }
  function toolCategories(list) {
    var seen = {};
    var out = [];
    (Array.isArray(list) ? list : TOOLS).forEach(function (t) {
      if (t && t.category && !seen[t.category]) { seen[t.category] = true; out.push(t.category); }
    });
    return out;
  }
  /* Tools directory search + category filter over the real TOOLS
     metadata (name/description/category). Only real, working tools
     exist in TOOLS, so a filtered card can never be nonfunctional. */
  function filterTools(list, opts) {
    var o = opts || {};
    var q = String(o.query || '').trim().toLowerCase();
    var cat = o.category || '';
    return (Array.isArray(list) ? list : TOOLS).filter(function (t) {
      if (!t) return false;
      if (cat && t.category !== cat) return false;
      if (!q) return true;
      return (t.name + ' ' + (t.description || '') + ' ' + (t.category || '') + ' ' + (t.keywords || '')).toLowerCase().indexOf(q) !== -1;
    });
  }

  /* P-B (2026-12-18): reading time from the real body word count
     (200 wpm, minimum 1). No body -> no claim (empty string). */
  function readingTime(a) {
    var body = a && typeof a.body === 'string' ? a.body : '';
    var words = body.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length;
    if (!words) return '';
    var mins = Math.max(1, Math.round(words / 200));
    return BN ? bnNum(mins) + ' মিনিটে পড়ুন' : mins + ' min read';
  }

  /* P-B saved articles: localStorage only (no account, nothing leaves
     the device). Stored as a JSON array of article ids under
     'fsai-saved'. Every access is guarded — private mode / quota /
     corrupt JSON all degrade to "nothing saved", never an error. */
  var SAVED_KEY = 'fsai-saved';
  function savedIds() {
    try {
      var raw = localStorage.getItem(SAVED_KEY);
      var list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) return [];
      return list.map(Number).filter(function (n) { return isFinite(n) && n > 0; });
    } catch (e) { return []; }
  }
  function isSaved(id) { return savedIds().indexOf(Number(id)) !== -1; }
  function toggleSaved(id) {
    var n = Number(id);
    var list = savedIds();
    var i = list.indexOf(n);
    if (i === -1) list.push(n); else list.splice(i, 1);
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(list)); } catch (e) {}
    return i === -1;
  }
  function saveButton(a) {
    var saved = isSaved(a.id);
    return '<button type="button" class="save-btn" data-save-id="' + a.id + '" aria-pressed="' + (saved ? 'true' : 'false') +
      '" aria-label="' + (BN ? (saved ? 'সেভ করা থেকে সরান: ' : 'পরে পড়ার জন্য সেভ করুন: ') : (saved ? 'Remove from saved: ' : 'Save for later: ')) + esc(a.title) + '">' +
      svgIcon('bookmark') + '<span>' + (BN ? (saved ? 'সেভ করা' : 'সেভ করুন') : (saved ? 'Saved' : 'Save')) + '</span></button>';
  }
  function syncSaveButtons() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    var ids = savedIds();
    document.querySelectorAll('[data-save-id]').forEach(function (btn) {
      var saved = ids.indexOf(Number(btn.getAttribute('data-save-id'))) !== -1;
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      var label = btn.querySelector ? btn.querySelector('span') : null;
      if (label) label.textContent = BN ? (saved ? 'সেভ করা' : 'সেভ করুন') : (saved ? 'Saved' : 'Save');
    });
    document.querySelectorAll('.saved-count').forEach(function (badge) {
      badge.textContent = BN ? bnNum(ids.length) : String(ids.length);
      if (ids.length) badge.removeAttribute('hidden'); else badge.setAttribute('hidden', '');
    });
  }
  function renderSaved(root) {
    if (!root) return;
    var ids = savedIds();
    var items = ids.map(function (id) { var a = articleById(id); return BN && a ? (bnArticleFor(a) || a) : a; }).filter(Boolean);
    if (!items.length) {
      root.innerHTML = BN ? '<p class="muted">এখনো কিছু সেভ করা হয়নি। যেকোনো গাইডে সেভ করুন চাপলেই সেটা এই ডিভাইসেই আপনার জন্য অপেক্ষা করবে।</p>' : '<p class="muted">No saved guides yet. Tap Save on any guide and it will wait for you here, on this device.</p>';
      return;
    }
    root.innerHTML = items.map(articleCard).join('');
    fixArticleLinks(root);
    refreshReveal();
  }
  /* Delegated save clicks: cards render late and re-render, so bind
     once on document (same pattern as the theme toggle). */
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('click', function (e) {
      var target = (e && e.target) || null;
      if (!target || typeof target.closest !== 'function') return;
      var btn = target.closest('[data-save-id]');
      if (!btn) return;
      toggleSaved(btn.getAttribute('data-save-id'));
      syncSaveButtons();
      var savedGrid = document.getElementById('savedGrid');
      if (savedGrid) renderSaved(savedGrid);
      syncSaveButtons();
    });
  }


  window.FSAI = {
    SITE: SITE, DIVISIONS: DIVISIONS, ARTICLES: ARTICLES, TOOLS: TOOLS, AGENTS: AGENTS, ACCOUNTS: ACCOUNTS,
    DISCLAIMER: GENERAL_DISCLAIMER,
    divisionById: divisionById, divisionPageState: divisionPageState, articlesByDivision: articlesByDivision, articleById: articleById,
    articleImage: articleImage,
    relatedArticles: relatedArticles,
    seriesForArticle: seriesForArticle, renderSeriesNav: renderSeriesNav,
    countsByDivision: countsByDivision, formatDate: formatDate, esc: esc, readingTime: readingTime,
    savedIds: savedIds, isSaved: isSaved, toggleSaved: toggleSaved, renderSaved: renderSaved, syncSaveButtons: syncSaveButtons, stripDraftBanner: stripDraftBanner,
    saveButton: saveButton, prevNextArticle: prevNextArticle, divisionCategories: divisionCategories,
    filterDivisionArticles: filterDivisionArticles, toolCategories: toolCategories, filterTools: filterTools,
    renderBody: renderBody, isMarkdownBody: isMarkdownBody, renderMarkdownBody: renderMarkdownBody,
    sanitizeArticleHtml: sanitizeArticleHtml,
    liveReady: liveReady, mapLiveArticle: mapLiveArticle, mergeLiveArticles: mergeLiveArticles, applyLiveArticles: applyLiveArticles,
    BN: BN, bnNum: bnNum, bnDivision: bnDivision, bnTool: bnTool, bnArticles: bnArticles, bnArticleFor: bnArticleFor
  };

  /* Shared rendering: header, footer, division grid, article cards, tools grid. */
  function renderHeader(active) {
    /* P-B header (design pack): logo, 8 category links, search pill,
       theme toggle, hamburger (panel at <=1180px). Internal links use
       the clean route form (no ".html"). */
    var inPages = window.location.pathname.indexOf('/pages/') !== -1;
    var prefix = inPages ? '../' : '';
    var catHref = function (d) { return BN ? '/pages/division?division=' + d.id : (inPages ? '' : 'pages/') + 'division?division=' + d.id; };
    var navLabel = { 'ai-technology': 'AI & Tech', 'gadgets-electronics': 'Gadgets', 'finance-money': 'Finance', 'travel-lifestyle': 'Travel', 'health-wellness': 'Health', 'education-learning': 'Education' };
    var links = DIVISIONS.map(function (d) {
      return '<a href="' + catHref(d) + '">' + esc(BN ? bnDivision(d).short : (navLabel[d.id] || d.short)) + '</a>';
    }).join('') + '<a href="' + (BN ? '/pages/tools' : (inPages ? 'tools' : 'pages/tools')) + '"' +
      (active === 'Tools' ? ' class="active" aria-current="page"' : '') + '>' + (BN ? 'টুলস' : 'Tools') + '</a>';
    return '<header class="site-header"><div class="wrap header-inner">' +
      '<a class="brand" href="' + (BN ? '/bn/' : (prefix || '/')) + '" aria-label="' + (BN ? 'FS AI হোম' : 'FS AI home') + '"><span class="brand-mark">FS</span><span class="brand-text"><strong>AI</strong><small>' + (BN ? 'ফাহাদ সম্রাট এআই' : 'Fahad Somrat AI') + '</small></span></a>' +
      '<nav class="main-nav" aria-label="' + (BN ? 'বিভাগগুলো' : 'Categories') + '">' + links + '</nav>' +
      '<div class="header-actions">' +
      '<div class="header-search" id="headerSearch">' +
      '<button class="header-search-toggle" id="headerSearchToggle" type="button" aria-label="' + (BN ? 'খুঁজুন' : 'Open search') + '" aria-expanded="false">' + svgIcon('search') + '</button>' +
      '<form class="header-search-form" role="search" action="' + (BN ? '/bn/' : (prefix || '/')) + '" method="get">' + svgIcon('search') +
      '<label for="headerSearchInput" class="visually-hidden">' + (BN ? 'গাইড, বিভাগ আর টুলস খুঁজুন' : 'Search guides, categories and tools') + '</label>' +
      '<input id="headerSearchInput" name="q" type="search" placeholder="' + (BN ? 'গাইড খুঁজুন...' : 'Search guides...') + '" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="headerSearchResults" aria-autocomplete="list">' +
      '</form>' +
      '<div class="header-search-results" id="headerSearchResults" role="listbox" aria-label="Search results" hidden></div>' +
      '</div>' +
      (BN
        ? '<a class="lang-toggle" href="/" hreflang="en" lang="en" aria-label="Read in English">EN</a>'
        : '<a class="lang-toggle" href="/bn/" hreflang="bn" lang="bn" aria-label="বাংলায় পড়ুন">বাংলা</a>') +
      '<button class="theme-toggle" id="themeToggle" type="button" aria-label="' + (BN ? 'আলো-আঁধার বদলান' : 'Switch light and dark theme') + '">' + svgIcon('sun', 'icon-sun') + svgIcon('moon', 'icon-moon') + '</button>' +
      '<button class="nav-toggle" id="navToggle" type="button" aria-label="' + (BN ? 'মেনু খুলুন' : 'Open menu') + '" aria-expanded="false">' + svgIcon('menu') + '</button>' +
      '</div></div></header>';
  }

  /* P-B mobile bottom nav (design pack): Home / Categories / Tools /
     Saved. Saved is real — localStorage ids, count badge, list on the
     homepage #saved section. Shown only at <=768px (main.css). */
  function bottomNav(prefix, inPages) {
    var path = (window.location && window.location.pathname) || '/';
    var home = path === '/' || /\/index(\.html)?$/.test(path);
    var item = function (href, icon, label, isActive, extra) {
      return '<a href="' + href + '"' + (isActive ? ' class="active" aria-current="page"' : '') + '>' +
        svgIcon(icon) + '<span>' + label + '</span>' + (extra || '') + '</a>';
    };
    var count = savedIds().length;
    var badge = '<span class="saved-count"' + (count ? '' : ' hidden') + '>' + (BN ? bnNum(count) : count) + '</span>';
    if (BN) {
      return '<nav class="bottom-nav" aria-label="মোবাইল মেনু">' +
        item('/bn/', 'home', 'হোম', path === '/bn/' || path === '/bn/index' || path === '/bn/index.html') +
        item('/bn/divisions', 'grid', 'বিভাগ', path.indexOf('/bn/divisions') !== -1) +
        item('/pages/tools', 'wrench', 'টুলস', path.indexOf('/tools') !== -1) +
        item('/bn/#saved', 'bookmark', 'সেভ করা', false, badge) +
        '</nav>';
    }
    return '<nav class="bottom-nav" aria-label="Mobile">' +
      item(prefix || '/', 'home', 'Home', home) +
      item(inPages ? 'division' : 'pages/division', 'grid', 'Categories', path.indexOf('/division') !== -1) +
      item(inPages ? 'tools' : 'pages/tools', 'wrench', 'Tools', path.indexOf('/tools') !== -1) +
      item((prefix || '/') + '#saved', 'bookmark', 'Saved', false, badge) +
      '</nav>';
  }

  function renderFooter() {
    var inPages = window.location.pathname.indexOf('/pages/') !== -1;
    var prefix = inPages ? '../' : '';
    var existing = ACCOUNTS.filter(function (a) { return a.status === 'Exists'; });
    /* Icons-only footer (owner order 2026-11-27): each account is just
       its brand logo — no visible name, handle or URL text. The platform
       name lives only in aria-label (screen readers), and the click
       still opens the same profile URL. */
    var links = existing.map(function (a) {
      var icon = a.name === 'GitHub' ? brandIcon('github') : svgIcon(a.name.toLowerCase());
      return '<a href="' + a.url + '" target="_blank" rel="noopener" aria-label="' + esc(a.name) + '">' + icon + '</a>';
    }).join('');
    /* A1.2 (2026-11-23): the public footer carries no owner-internal
       wording — no revenue, traffic, analytics-status or account-status
       lines. Those stay in the owner dashboard (dashboard.js reads
       SITE/ACCOUNTS/AGENTS for that). What is public here: the account
       links, and the article/division/tool counts, derived from the
       merged list at render time. */
    if (BN) {
      var bp = '/';
      return '<footer class="site-footer"><div class="wrap footer-grid">' +
        '<div><h3>FS AI</h3><p>ফাহাদ সম্রাট এআই — এক জায়গায় সবকিছু।</p>' +
        '<p>প্রতিষ্ঠাতা: ফাহাদ সম্রাট।</p></div>' +
        '<div><h3>বিভাগগুলো</h3><p>' + DIVISIONS.map(function (d) { return '<a href="' + bp + 'pages/division?division=' + d.id + '">' + esc(bnDivision(d).name) + '</a>'; }).join(' · ') + '</p>' +
        '<p><a href="' + bp + 'pages/about">আমাদের কথা</a> · <a href="' + bp + 'pages/contact">যোগাযোগ</a> · <a href="' + bp + 'pages/privacy">গোপনীয়তা</a> · <a href="' + bp + 'pages/terms">শর্তাবলি</a></p></div>' +
        '<div><h3>অ্যাকাউন্ট</h3><p class="footer-accounts">' + links + '</p></div>' +
        '<div><h3>এই সাইটে</h3><p>আর্টিকেল: ' + bnNum(ARTICLES.length) + ' · বিভাগ: ' + bnNum(DIVISIONS.length) + ' · টুলস: ' + bnNum(TOOLS.length) + '</p></div>' +
        '</div><div class="wrap footer-bottom"><p>© ২০২৬ FS AI (ফাহাদ সম্রাট এআই) — ফ্রি টুলস, আপনার তথ্য গোপন থাকে। <a href="' + bp + 'pages/about">আমাদের কথা</a> · <a href="' + bp + 'pages/contact">যোগাযোগ</a> · <a href="' + bp + 'pages/privacy">গোপনীয়তা</a> · <a href="' + bp + 'pages/terms">শর্তাবলি</a></p></div></footer>' +
        bottomNav(prefix, inPages);
    }
    return '<footer class="site-footer"><div class="wrap footer-grid">' +
      '<div><h3>FS AI</h3><p>Fahad Somrat AI — One Platform. Multiple Possibilities.</p>' +
      '<p>Founded by Fahad Somrat.</p></div>' +
      '<div><h3>Divisions</h3><p>' + DIVISIONS.map(function (d) { return '<a href="' + prefix + 'pages/division?division=' + d.id + '">' + esc(d.name) + '</a>'; }).join(' · ') + '</p>' +
      '<p><a href="' + prefix + 'pages/about">About</a> · <a href="' + prefix + 'pages/contact">Contact</a> · <a href="' + prefix + 'pages/privacy">Privacy</a> · <a href="' + prefix + 'pages/terms">Terms</a></p></div>' +
      '<div><h3>Accounts</h3><p class="footer-accounts">' + links + '</p></div>' +
      '<div><h3>On this site</h3><p>Articles: ' + ARTICLES.length + ' · Divisions: ' + DIVISIONS.length + ' · Tools: ' + TOOLS.length + '</p></div>' +
      '</div><div class="wrap footer-bottom"><p>© 2026 FS AI (Fahad Somrat AI) — Free &amp; Privacy-First Web Tools. <a href="' + prefix + 'pages/about">About</a> · <a href="' + prefix + 'pages/contact">Contact</a> · <a href="' + prefix + 'pages/privacy">Privacy</a> · <a href="' + prefix + 'pages/terms">Terms</a></p></div></footer>' +
      bottomNav(prefix, inPages);
  }

  function articleCard(a) {
    /* Per-division topic number (owner order 2026-11-27) replaces the
       global "No. NN" on every reader-facing card. The fallback keeps the
       old display only for an article outside the published list — in
       production every rendered article is in ARTICLES, so it never runs. */
    var rt = readingTime(a);
    var titleLink = BN
      ? '<h3><a href="' + (a.bn ? '/bn/article?id=' + a.id : '/pages/article?id=' + a.id) + '">' + esc(a.title) + '</a></h3>'
      : '<h3><a href="pages/article?id=' + a.id + '">' + esc(a.title) + '</a></h3>';
    var readLink = BN
      ? '<a class="read-more" href="' + (a.bn ? '/bn/article?id=' + a.id : '/pages/article?id=' + a.id) + '">বাংলায় পড়ুন →</a>'
      : '<a class="read-more" href="pages/article?id=' + a.id + '">Read article →</a>';
    return '<article class="card article-card reveal"><img class="card-img" src="' + articleImage(a) + '" alt="" loading="lazy" decoding="async" width="1600">' +
      '<div class="card-tag">' + esc(a.division) + (a.category ? ' · ' + esc(a.category) : '') + '</div>' +
      titleLink +
      '<p>' + esc(a.excerpt) + '</p>' +
      '<div class="article-meta-row"><time datetime="' + a.date + '">' + formatDate(a.date) + '</time>' +
      (rt ? '<span class="article-no">' + rt + '</span>' : '') + '</div>' +
      '<div class="card-actions">' + readLink +
      saveButton(a) + '</div></article>';
  }
  /* articleCard links are written from the site root; fix them when rendered on a sub-page. */
  function fixArticleLinks(root) {
    if (BN || window.location.pathname.indexOf('/pages/') === -1) return;
    root.querySelectorAll('a[href^="pages/"]').forEach(function (a) { a.setAttribute('href', a.getAttribute('href').replace(/^pages\//, '')); });
  }

  /* A1.6c (2026-11-23): "latest" = max date, with a deterministic
     tie-break of HIGHEST id (date desc, then id desc). The old
     date-only sort was stable-sort arbitrary between equal dates
     (id 1 vs id 13, both 2026-11-11); after the A2 date fix the tie
     will be ids 21–25 at 2026-11-11 and the same rule picks id 25. */
  function sortLatestFirst(a, b) {
    var d = b.date.localeCompare(a.date);
    return d !== 0 ? d : b.id - a.id;
  }

  function renderDivisions(root) {
    if (!root) return;
    root.innerHTML = DIVISIONS.map(function (d, i) {
      var no = String(i + 1).padStart(2, '0');
      var bd = BN ? bnDivision(d) : d;
      return '<article class="card division-card reveal"><div class="div-body">' +
        '<div class="div-card-top"><span class="div-card-no">' + (BN ? bnNum(no) : no) + '</span>' +
        '<span class="div-icon" style="color:' + d.color + '">' + svgIcon(d.icon) + '</span></div>' +
        '<h3>' + esc(bd.name) + '</h3>' +
        '<p class="div-tagline">' + esc(bd.tagline) + '</p><p>' + esc(bd.description) + '</p>' +
        '<p class="div-count">' + (BN ? bnNum(d.articleCount) + 'টি আর্টিকেল' : d.articleCount + ' article' + (d.articleCount === 1 ? '' : 's')) + '</p>' +
        '<a class="btn btn-outline" href="' + (BN ? '/pages/division?division=' + d.id : 'pages/division?division=' + d.id) + (BN ? '">বিভাগটা দেখুন (ইংরেজি) →' : '">Explore ' + esc(d.short) + ' →') + '</a></div></article>';
    }).join('');
    fixArticleLinks(root);
    refreshReveal();
  }

  function renderArticles(root, list) {
    if (!root) return;
    var items = list || ARTICLES.slice().sort(sortLatestFirst);
    root.innerHTML = items.map(articleCard).join('') || '<p>No articles found.</p>';
    fixArticleLinks(root);
    refreshReveal();
  }

  function renderTools(root) {
    if (!root) return;
    root.innerHTML = TOOLS.map(function (t) {
      var bt = BN ? bnTool(t) : t;
      return '<article class="card tool-card reveal"><p class="card-tag">' + esc(bt.category) + (t.badge ? ' · <span class="live-badge">' + esc(t.badge) + '</span>' : '') + '</p><h3>' + esc(bt.name) + '</h3><p>' + esc(bt.description) + '</p>' +
        (t.external
          ? '<a class="btn btn-outline" href="' + esc(t.external) + '" target="_blank" rel="noopener">' + (BN ? 'NetMonitor চালু করুন ↗' : 'Launch NetMonitor ↗') + '</a>' + (t.download ? ' <a class="btn btn-outline" href="' + esc(t.download) + '">' + (BN ? 'অ্যান্ড্রয়েড অ্যাপ নামান' : 'Download Android APK') + '</a>' : '')
          : '<a class="btn btn-outline" href="' + (BN ? '/pages/tools?tool=' + t.id : 'pages/tools?tool=' + t.id) + '">' + (BN ? 'টুলটা খুলুন →' : 'Open tool →') + '</a>') + '</article>';
    }).join('');
    fixArticleLinks(root);
    refreshReveal();
  }

  /* Hero moment (unslop run 2026-11-20, cover plate added in round 2): the
     latest guide rendered as a real card with a tall flat-colour cover —
     the article's division scene, large, with its per-division "Topic N"
     on the plate (owner order 2026-11-27 replaces the global "No. NN"). */
  function renderHeroPreview(root) {
    if (!root) return;
    var latest = BN ? bnArticles()[0] : ARTICLES.slice().sort(sortLatestFirst)[0];
    if (!latest) return;
    var seed = BN ? ARTICLES.find(function (x) { return x.id === latest.id; }) : latest;
    var div = DIVISIONS.find(function (x) { return x.name === (seed && seed.division); });
    var plate = div ? (BN ? divisionPlate(div, 'বাংলা গাইড') : divisionPlate(div, 'Topic ' + divisionTopicNo(latest))) : '';
    root.innerHTML = '<article class="card hero-preview">' + plate +
      '<div class="hero-preview-body"><p class="card-tag">' + esc(latest.division) + ' · ' + esc(latest.category) + '</p>' +
      '<h3><a href="' + (BN ? '/bn/article?id=' + latest.id : 'pages/article?id=' + latest.id) + '">' + esc(latest.title) + '</a></h3>' +
      '<p>' + esc(latest.excerpt) + '</p>' +
      '<p class="hero-preview-meta"><time datetime="' + latest.date + '">' + formatDate(latest.date) + '</time>' +
      (readingTime(latest) ? ' · ' + readingTime(latest) : '') + '</p>' +
      '<div class="card-actions"><a class="read-more" href="' + (BN ? '/bn/article?id=' + latest.id : 'pages/article?id=' + latest.id) + '">' + (BN ? 'বাংলায় পড়ুন →' : 'Read article →') + '</a>' +
      saveButton(latest) + '</div></div></article>';
  }

  window.FSAI.renderHeader = renderHeader;
  window.FSAI.renderFooter = renderFooter;
  window.FSAI.renderDivisions = renderDivisions;
  window.FSAI.renderArticles = renderArticles;
  window.FSAI.renderTools = renderTools;
  window.FSAI.articleCard = articleCard;
  window.FSAI.articleNo = articleNo;
  window.FSAI.divisionTopicNo = divisionTopicNo;
  window.FSAI.divisionNo = divisionNo;
  window.FSAI.divisionPlate = divisionPlate;
  window.FSAI.divisionIcon = function (id) {
    var d = DIVISIONS.find(function (x) { return x.id === id; });
    return d ? svgIcon(d.icon) : '';
  };
  window.FSAI.renderHeroPreview = renderHeroPreview;
  window.FSAI.sortLatestFirst = sortLatestFirst;

  /* A1.1: re-observe .reveal elements after a render. animations.js
     (loaded after app.js) exposes window.FSAI.refreshReveal; if it
     has not loaded yet this is a harmless no-op — its own
     MutationObserver catches the same nodes. */
  function refreshReveal() {
    if (window.FSAI && typeof window.FSAI.refreshReveal === 'function') window.FSAI.refreshReveal();
  }

  /* A1.5: hero stats, Latest-articles subhead and the tools link are
     derived from the merged list at runtime, never from hard-coded
     copy. Called immediately on DOMContentLoaded (static bundle) and
     again in renderShared (after the live merge), so a newly published
     article updates every count without a deploy.
     Marcelo run 2026-11-27: the stats render as a giant number with a
     spec chip each (the live articles count is the blue hero number) —
     same numbers, same order, no hard-coded copy. The counts stay bare
     text inside <strong> so the />N</ assertions in closeout-a1 still
     match. */
  function renderDerivedCounts() {
    var stats = document.getElementById('heroStats');
    if (stats) {
      stats.innerHTML = BN
        ? '<span class="hero-stat"><strong class="hero-stat-num">' + bnNum(DIVISIONS.length) + '</strong><span class="hero-stat-label">বিভাগ</span></span>' +
          '<span class="hero-stat"><strong class="hero-stat-num">' + bnNum(ARTICLES.length) + '</strong><span class="hero-stat-label">আর্টিকেল</span></span>' +
          '<span class="hero-stat"><strong class="hero-stat-num">' + bnNum(TOOLS.length) + '</strong><span class="hero-stat-label">ফ্রি টুলস</span></span>'
        : '<span class="hero-stat"><strong class="hero-stat-num">' + DIVISIONS.length + '</strong><span class="hero-stat-label">divisions</span></span>' +
          '<span class="hero-stat"><strong class="hero-stat-num">' + ARTICLES.length + '</strong><span class="hero-stat-label">articles</span></span>' +
          '<span class="hero-stat"><strong class="hero-stat-num">' + TOOLS.length + '</strong><span class="hero-stat-label">free tools</span></span>';
    }
    var sub = document.getElementById('latestSubhead');
    if (sub) sub.textContent = BN ? bnNum(bnArticles().length) + 'টি বাংলা আর্টিকেল, বাকিগুলো আস্তে আস্তে আসবে' : ARTICLES.length + ' articles across ' + DIVISIONS.length + ' divisions';
    var viewAll = document.getElementById('viewAllArticles');
    if (viewAll) viewAll.textContent = BN ? 'সব ' + bnNum(ARTICLES.length) + 'টি আর্টিকেল দেখুন \u2192' : 'View all ' + ARTICLES.length + ' articles \u2192';
    var toolsLink = document.getElementById('allToolsLink');
    if (toolsLink) toolsLink.textContent = BN ? 'সব ' + bnNum(TOOLS.length) + 'টি টুলস →' : 'All ' + TOOLS.length + ' tools →';
    if (window.FSAI && typeof window.FSAI.refreshSearchHint === 'function') window.FSAI.refreshSearchHint();
  }
  window.FSAI.renderDerivedCounts = renderDerivedCounts;

  /* Shared rendering waits for the live merge (Phase 2): the grids, hero
     and footer must see the merged list, not the static-only one. The wait
     is bounded by the 5 s fetch timeout, and resolves immediately when
     there is no fetch (old browser / offline test sandbox). */
  function renderShared() {
    var h = document.getElementById('siteHeader');
    if (h) h.innerHTML = renderHeader(h.getAttribute('data-active') || 'Home');
    var f = document.getElementById('siteFooter');
    if (f) f.innerHTML = renderFooter();
    var hp = document.getElementById('heroPreview');
    if (hp) renderHeroPreview(hp);
    var dg = document.getElementById('divisionGrid');
    if (dg) renderDivisions(dg);
    /* P-B homepage sections: Featured = the latest guide from each of
       Automotive, AI & Technology and Finance & Money (real articles,
       no popularity claim); Latest = newest 6; More guides = the next
       6 after Latest, excluding Featured. Other pages keep the full
       list render. */
    var isHome = window.location.pathname === '/' || window.location.pathname === '/bn/' || /\/index(\.html)?$/.test(window.location.pathname);
    var sorted = ARTICLES.slice().sort(sortLatestFirst);
    var featured = [];
    if (isHome && BN) {
      featured = bnArticles().slice(0, 3);
      var bfg = document.getElementById('featuredGrid');
      if (bfg) renderArticles(bfg, featured);
    } else if (isHome) {
      ['Automotive', 'AI & Technology', 'Finance & Money'].forEach(function (name) {
        var pick = sorted.find(function (a) { return a.division === name; });
        if (pick) featured.push(pick);
      });
      var fg = document.getElementById('featuredGrid');
      if (fg) renderArticles(fg, featured);
    }
    var ag = document.getElementById('articleGrid');
    if (ag) renderArticles(ag, BN ? bnArticles() : (isHome ? sorted.slice(0, 6) : undefined));
    if (isHome) {
      var shown = {};
      featured.concat(sorted.slice(0, 6)).forEach(function (a) { shown[a.id] = true; });
      var more = BN ? [] : sorted.filter(function (a) { return !shown[a.id]; }).slice(0, 6);
      var mg = document.getElementById('moreGrid');
      if (mg) renderArticles(mg, more);
      var sg = document.getElementById('savedGrid');
      if (sg) renderSaved(sg);
    }
    var tg = document.getElementById('toolGrid');
    if (tg) renderTools(tg);
    if (BN) { var tgh = document.getElementById('toolGridHome'); if (tgh) renderTools(tgh); }
    var y = document.getElementById('year');
    if (y) y.textContent = '2026';
    renderDerivedCounts();
    refreshReveal();
    syncSaveButtons();
  }
  document.addEventListener('DOMContentLoaded', function () {
    renderDerivedCounts();
    liveReady.then(renderShared);
  });
})();

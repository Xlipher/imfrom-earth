#!/usr/bin/env python3
"""Build WordPress-incorporation pages for I'm From Earth (approved by David 2026-12-14)."""
import os
PUB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "public")

NAV = """<header class="topbar">
  <a class="brand" href="/"><span class="badge" aria-hidden="true">:-:</span> David's Designs · imfrom.earth</a>
  <nav>
    <a href="/">Home</a><a href="/about">About</a><a href="/earthfeed">Earthfeed</a><a href="/explore">Explore</a><a href="/games">Games</a><a href="/profiles">Profiles</a><a href="/images">Images</a><a href="/videos">Videos</a><a href="/mission-log-001">Mission Log</a><a href="/#accounts">Accounts</a>
  </nav>
</header>"""

FOOT = """<footer>
  <p>I'm From Earth · David's Designs Studio · imfrom.earth · A social home for Earthlings · <a href="/contact">Contact</a> · <a href="/terms">Terms</a> · <a href="/privacy">Privacy</a> · <a href="/earth-pass">Earth Pass</a> · !:-:! :■:</p>
</footer>
<button id="mascot" type="button" aria-label="Poke the speechless mascot">
  <span id="mascotBubble" hidden>:-:</span>
  <span class="mascot-face" aria-hidden="true">:-:</span>
</button>
<script>
const m=document.getElementById('mascot'),b=document.getElementById('mascotBubble');
m.addEventListener('click',()=>{b.hidden=false;setTimeout(()=>b.hidden=true,1400);});
</script>"""

STYLE = """<style>
.page-hero{padding:2.2rem 0 .5rem;text-align:center}
.page-hero h1{font-size:clamp(2.2rem,7vw,4rem);margin:.2rem 0;text-transform:uppercase;letter-spacing:.02em}
.page-hero p{max-width:760px;margin:.6rem auto;line-height:1.65;opacity:.92}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem;margin:1.4rem 0}
.info-card{background:rgba(255,255,255,.04);border:2px solid var(--line);border-radius:18px;padding:1.1rem 1.2rem}
.info-card h3{margin:.2rem 0 .5rem;color:#ffe08a}
.info-card p,.info-card li{line-height:1.6;opacity:.92}
.stamp{font-weight:900;color:#f5c542;letter-spacing:.12em;text-transform:uppercase;font-size:.78rem}
.story{max-width:820px;margin:0 auto 1.2rem;background:rgba(255,255,255,.04);border:2px solid var(--line);border-radius:18px;padding:1.2rem 1.4rem}
.story h3{margin:.2rem 0;color:#ffe08a}.story p{line-height:1.65;opacity:.94}
.price{font-size:2rem;font-weight:900;color:#f5c542}
.center{text-align:center}
</style>"""

def page(slug, title, desc, hero_kicker, hero_h1, hero_p, body):
    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} — I'm From Earth · David's Designs Studio</title>
<meta name="description" content="{desc}">
<link rel="stylesheet" href="/style.css">
{STYLE}
</head>
<body>
{NAV}
<main>
  <section class="page-hero">
    <div class="badge">:-: {hero_kicker}</div>
    <h1>{hero_h1}</h1>
    <p>{hero_p}</p>
  </section>
  <section class="section">
{body}
  </section>
</main>
{FOOT}
</body>
</html>
"""
    with open(os.path.join(PUB, slug + ".html"), "w") as f:
        f.write(html)
    print("built", slug)

def cards(items):
    out = ['    <div class="cards">']
    for stamp, h, p in items:
        out.append(f'      <article class="info-card"><div class="stamp">{stamp}</div><h3>{h}</h3><p>{p}</p></article>')
    out.append("    </div>")
    return "\n".join(out)

JOIN = """    <p class="center"><a class="btn gold" href="/#accounts">Join the Earthlings</a> <a class="btn ghost" href="/earthfeed">Read the Earthfeed</a></p>"""

page("about", "About", "A social home for the whole planet — the I'm From Earth mission by David's Designs Studio.",
     "David's Designs Studio", "A Social Home<br>for the Whole Planet",
     "I'm From Earth is a playful social home for humans everywhere. Wherever you wake up, you belong here — everyday stories beside a living picture of the world, with the paladin, druid, warrior, priest, boy explorer and the speechless :-: mascot on crew.",
     cards([
       ("The Mission", "Everyday stories, not highlight reels", "We unite the planet through real, ordinary stories: your sky, your street, your small good moments — shared with Earthlings on every continent."),
       ("Our Values", "Kindness · Curiosity · Care", "Assume good intent. Stay curious about how life looks elsewhere. Care for the one planet we all share — Overview Effect, Earth by the Numbers, Pale Blue Dot."),
       ("What Earthlings Do", "Post · Explore · Play · Challenge", "Share moments on the Earthfeed, explore live views of Earth, play games together, and join weekly global challenges like Show Us Your Sky."),
       ("The Crew", "One planet. One crew.", "Paladin, druid, warrior and priest, the boy explorer, Computer Planets, Computer Stars, AI Planets and AI Stars — and :■:, four circles at 90° with a square in the middle."),
     ]) + "\n" + JOIN)

stories = [
 ("Hello, Earthlings", "Nov 30, 2026", "Welcome to a friendly corner of the internet for sharing everyday life from wherever you are. Introduce yourself: your place, one small local detail, and what your sky looks like today."),
 ("Five Small Steps to Settle In", "Nov 30, 2026", "Complete your profile, pick a home region, follow three Earthlings, make a first post, then join a challenge or a game. That's the whole onboarding — small steps, planet-wide friends."),
 ("This Week's Challenge: Show Us Your Sky", "Nov 30, 2026", "Post your current sky with your location and local time. Favorites are featured on the Earthfeed, and every participant earns the Sky Watcher badge. Same sky, different view, one Earth."),
 ("Wander the Planet From Right Here", "Nov 30, 2026", "Drop into live city, nature and space views, follow the sunrise as it circles the globe, and save your favorite corners of Earth to revisit."),
 ("Game Night, Planet-Wide", "Nov 30, 2026", "Weekly cross-time-zone game sessions — Earth Dash, Orbital Friends and GeoGuess Live — with badges for participation, not only for winning. Friendly competition, anywhere on Earth."),
 ("Say Hi From Where You Are", "Nov 30, 2026", "Your first post: where you are, one small detail only a local would know, and your sky right now. A rainy coast, a desert town, a mountain village — every answer is the right answer."),
 ("How We Treat Each Other Here", "Nov 30, 2026", "Assume good intent. Disagree without contempt. Credit creators. Ask before sharing others' photos or locations. Report problems instead of retaliating. Kindness is the house rule."),
 ("A Social Home for Earthlings", "Nov 30, 2026", "Unlike places built for scrolling past, this is a shared room where statuses, live planet views, challenges and games live together. Where are you from? Simply: Earth."),
]
body = "\n".join(
    f'    <article class="story"><div class="stamp">Earthfeed · {d}</div><h3>{t}</h3><p>{p}</p></article>'
    for t, d, p in stories)
page("earthfeed", "Earthfeed", "Stories, challenges and hellos from Earthlings everywhere — the I'm From Earth feed.",
     "Earthfeed", "The Earthfeed",
     "Everyday moments from Earthlings everywhere. Say hi from where you are — your place, one small local detail, and what your sky looks like.",
     body + "\n" + JOIN)

page("explore", "Explore Earth", "Live Earth views: city cams, nature cams, space views, sunrise tracker and favorite places.",
     "Explore Earth", "Wander the Planet<br>From Right Here",
     "A living picture of the world: drop into live views of cities, wild places and orbit, follow the sunrise around the globe, and save your favorite corners of Earth.",
     cards([
       ("City Cams", "Streets waking up", "Watch neighborhoods on other continents start their day while yours winds down — the planet is always awake somewhere."),
       ("Nature Cams", "Wild Earth, live", "Forests, coasts, volcanoes and watering holes. Quiet windows into the home we share with every other species."),
       ("Space Views", "The Overview Effect", "Earth from orbit — the view that changed astronauts forever. One blue marble, no borders, everybody aboard."),
       ("Sunrise Tracker", "Follow the dawn", "Chase the terminator line as morning sweeps the planet, and check weather overlays before your next adventure."),
     ]) + "\n    <p class=\"center\">Live-view missions are being charted at Mission Control. Meanwhile, <a href=\"/videos\">watch the crew explore Earth</a> or <a href=\"/images\">browse the gallery</a>.</p>\n" + JOIN)

page("games", "Games", "Play together, anywhere — Earth Dash, Orbital Friends and GeoGuess Live.",
     "Games", "Play Together,<br>Anywhere",
     "Games for Earthlings in every time zone: friendly competition, badges for showing up, and game night, planet-wide.",
     cards([
       ("Game 01", "Earth Dash", "Race around world landmarks — sprint past pyramids, towers and harbors on a planet-wide course."),
       ("Game 02", "Orbital Friends", "Co-op space-station building: assemble your station together, module by module, above the blue marble."),
       ("Game 03", "GeoGuess Live", "Guess locations from live Earth views. The better you know the planet, the faster you place the pin."),
       ("Badges & Boards", "Stamps for explorers", "Passport-style badges, leaderboards, unlockable map themes and replays — participation counts, not only winning."),
     ]) + "\n    <p class=\"center\">The games are in the Mission Control workshop. Join the crew now and be first on the leaderboard when they launch.</p>\n" + JOIN)

page("profiles", "Profiles", "Meet the Earthlings — member profiles from Lisbon to Kyoto to Lagos to Mexico City.",
     "Profiles", "Meet the Earthlings",
     "Every Earthling has a home region, a sky, and a story. Here is the kind of crew you'll meet — then claim your own profile in Accounts.",
     cards([
       ("Lisbon, Portugal", "Maya", "Tram bells, tiled streets and Atlantic light. Posts her sky over the Tagus and collects sunrise badges."),
       ("Kyoto, Japan", "Kenji", "Temple gardens and mountain mist. Shares quiet morning views and GeoGuess Live streaks."),
       ("Lagos, Nigeria", "Amara", "Lagoon breeze and market color. Challenge champion — her Show Us Your Sky entries set the bar."),
       ("Mexico City, Mexico", "Diego", "High-altitude skies over a vast valley. Earth Dash racer and game-night regular."),
     ]) + """
    <p class="center"><strong id="earthlingCount">—</strong> registered Earthlings aboard so far. Earthling #1's seat is still open for a visitor.</p>
<script>
fetch('/api/count').then(r=>r.json()).then(d=>{document.getElementById('earthlingCount').textContent=d.count;}).catch(()=>{});
</script>
""" + JOIN)

tiers = [
 ("Free Explorer", "$0", "Profile, Earthfeed, basic games and public challenges. Free forever — the free tier stays free."),
 ("Earthling Plus", "$4.99/mo", "Custom profile themes, extra badges and an ad-free Earthfeed."),
 ("Globe Trotter", "$9.99/mo", "All games and maps, priority support and exclusive challenges."),
 ("Planet Patron", "$99.99/mo", "Everything, the patron badge, early features — and you support the mission."),
]
body = '    <div class="cards">\n' + "\n".join(
    f'      <article class="info-card"><div class="stamp">{n}</div><div class="price">{p}</div><p>{d}</p></article>'
    for n, p, d in tiers) + "\n    </div>"
page("earth-pass", "Earth Pass", "Choose your Earth Pass — membership tiers for I'm From Earth, coming soon.",
     "Earth Pass", "Choose Your<br>Earth Pass",
     "Membership passes for the social home for Earthlings. <strong>Coming soon</strong> — no checkout and no charges today; joining as a Free Explorer is open right now through Accounts.",
     body + "\n    <p class=\"center\">Cancel anytime when passes launch · Secure checkout · Free tier stays free</p>\n" + JOIN)

page("contact", "Contact", "Say hello to the I'm From Earth team — hello@imfrom.earth, worldwide and online only.",
     "Contact", "Say Hello<br>to the Team",
     "Worldwide, online only — like the planet, we're everywhere and nowhere in particular.",
     cards([
       ("Email", "hello@imfrom.earth", "The fastest way to reach Mission Control. Account help, safety reports, partnerships and press all start here."),
       ("Support Hours", "Daily 9:00–21:00 UTC", "Earthlings on shift across time zones. If it's night where you are, it's morning for someone on the crew."),
       ("Safety", "Report, don't retaliate", "See something unkind? Report it and the crew will handle it. Kindness is the house rule."),
       ("Partnerships & Press", "Build with us", "David's Designs Studio is growing — projects, creative arts and collaborations welcome."),
     ]) + "\n" + JOIN)

page("terms", "Terms", "Plain-language community terms for I'm From Earth.",
     "Terms", "Community Terms",
     "Plain language, no fine-print traps. Using I'm From Earth means agreeing to these.",
     cards([
       ("Be Kind", "No harassment, hate or spam", "Treat Earthlings the way you'd want to be treated in their neighborhood. Disagree without contempt."),
       ("Your Content", "You own it", "You own what you post and grant us the right to display it on the site so other Earthlings can see it."),
       ("Accounts", "Keep it honest", "One person, one account. Accounts that abuse the community can be suspended or removed."),
       ("As-Is", "A growing mission", "The service is provided as-is while we build. Features may change as Mission Control charts new territory."),
     ]))

page("privacy", "Privacy", "Plain-language privacy summary for I'm From Earth — we do not sell personal data.",
     "Privacy", "Privacy, Plainly",
     "What we collect, why, and your controls — in plain language.",
     cards([
       ("What We Collect", "Account info + your posts", "The details you give us to create an account, and the content you choose to share with Earthlings."),
       ("How We Use It", "Run and improve the service", "Signing you in, showing your profile and posts, keeping the community safe. That's it."),
       ("No Selling", "Your data is not for sale", "We do not sell personal data. Cookies are used for login and basic analytics only."),
       ("Your Controls", "Export or delete", "You can request an export of your data or deletion of your account at any time via hello@imfrom.earth."),
     ]))

print("done")

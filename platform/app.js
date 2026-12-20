// Encode user-written text before inserting it into HTML templates.
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

// CampusConnect prototype: in-memory sample data; no production backend.
  /*
    quick heads up before u scroll thru this whole thing:

    Every feature below (Feed, Map, People, Groups, Events, whatever) does
    basically same 3 things, so once u spot pattern once
    u've basically read whole file:
      1. A fake data array/object sitting up top (`posts`, `events`,
         `buildingData`, etc.)
      2. A render function that rebuilds HTML from data
         (`renderPosts()`, `renderEvents()`)
      3. Little action functions buttons call (`toggleLike()`,
         `toggleRsvp()`) that change data, then call render
         function again so screen catches up.

    That's what React does for u automatically I'm
    doing it by hand since theres no framework. Yes, its more typing.
    No, I don't regret skipping framework, since it means anyone can
    open this file/it just... works. No npm install, no build step,
    no "works on my machine."
  */

  /* ---------- TAB SWITCHING ---------- */
  // no router, no framework literally hiding/showing divs based on which nav
  // button got clicked. Every tab already exists in DOM whole time
  function switchToPage(pageName){
    document.querySelectorAll('.tab-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.page === pageName);
    });
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page-' + pageName).classList.add('active');
  }
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchToPage(btn.dataset.page));
  });

  /* ---------- GLOBAL SEARCH ---------- */
  // search bar tht actually searches everything at once (posts, people, groups, events)
  // instead of being decorative. Right now its jst Array.filter() on fake data — once
  // theres real database this should become actual search query, not JS loop.
  function runGlobalSearch(query){
    const resultsEl = document.getElementById('globalSearchResults');
    const q = query.trim().toLowerCase();
    if(!q){
      resultsEl.classList.remove('show');
      resultsEl.innerHTML = '';
      return;
    }

    const postMatches = posts.filter(p => p.title.toLowerCase().includes(q) || p.body.toLowerCase().includes(q)).slice(0, 4);
    const peopleMatches = people.filter(p => p.name.toLowerCase().includes(q) || p.handle.toLowerCase().includes(q)).slice(0, 4);
    const groupMatches = Object.entries(groups).filter(([key, g]) => g.name.toLowerCase().includes(q)).slice(0, 4);
    const eventMatches = events.filter(e => e.title.toLowerCase().includes(q) || e.desc.toLowerCase().includes(q)).slice(0, 4);

    let html = '';
    if(postMatches.length){
      html += '<div class="gs-group-label">§ POSTS</div>';
      html += postMatches.map(p => `<div class="gs-result-item" onclick="goToSearchResult('feed')"><div>${escapeHTML(p.title)}</div><div class="gs-sub">@${p.author}</div></div>`).join('');
    }
    if(peopleMatches.length){
      html += '<div class="gs-group-label">§ PEOPLE</div>';
      html += peopleMatches.map(p => `<div class="gs-result-item" onclick="goToSearchResult('people')"><div>${p.name}</div><div class="gs-sub">${p.handle}</div></div>`).join('');
    }
    if(groupMatches.length){
      html += '<div class="gs-group-label">§ GROUPS</div>';
      html += groupMatches.map(([key, g]) => `<div class="gs-result-item" onclick="goToSearchResult('groups', '${key}')"><div>${escapeHTML(g.name)}</div><div class="gs-sub">${escapeHTML(g.meta)}</div></div>`).join('');
    }
    if(eventMatches.length){
      html += '<div class="gs-group-label">§ EVENTS</div>';
      html += eventMatches.map(e => `<div class="gs-result-item" onclick="goToSearchResult('events')"><div>${escapeHTML(e.title)}</div><div class="gs-sub">${e.month} ${e.day} · ${escapeHTML(e.location)}</div></div>`).join('');
    }

    resultsEl.innerHTML = html || '<div class="gs-empty">No matches across posts, people, groups, or events.</div>';
    resultsEl.classList.add('show');
  }

  function goToSearchResult(page, extraKey){
    switchToPage(page);
    if(page === 'groups' && extraKey && typeof selectGroup === 'function') selectGroup(extraKey);
    document.getElementById('globalSearchResults').classList.remove('show');
    document.getElementById('globalSearchInput').value = '';
  }

  document.addEventListener('click', (e) => {
    const wrap = document.querySelector('.global-search-wrap');
    if(wrap && !wrap.contains(e.target)) document.getElementById('globalSearchResults').classList.remove('show');
  });

  /* ---------- NOTIFICATIONS ---------- */
  // these notifs are 100% fake, jst sitting here so bell icon has something to
  // show. Real 1s need backend tht actually tracks who liked/commented/friend-requested what.
  function toggleNotifs(){
    document.getElementById('notifDropdown').classList.toggle('show');
  }
  document.addEventListener('click', (e) => {
    const wrap = document.querySelector('.notif-wrap');
    if(wrap && !wrap.contains(e.target)) document.getElementById('notifDropdown').classList.remove('show');
  });

  /* ---------- MAP: drag to pan ---------- */
  // I built my own drag-to-pan instead of using a map library because the map itself is a
  // hand-drawn SVG, not real geodata — Google Maps API felt like overkill for a fake campus map.
  // Basically just tracking how far the mouse moved since you clicked down.
  const viewport = document.getElementById('mapViewport');
  const canvas = document.getElementById('mapCanvas');
  let panX = -300, panY = -150, dragging = false, startX, startY;
  function applyPan(){ canvas.style.transform = `translate(${panX}px, ${panY}px)`; }
  applyPan();

  viewport.addEventListener('mousedown', (e) => {
    dragging = true; viewport.classList.add('dragging');
    startX = e.clientX - panX; startY = e.clientY - panY;
  });
  window.addEventListener('mousemove', (e) => {
    if(!dragging) return;
    panX = e.clientX - startX; panY = e.clientY - startY;
    applyPan();
  });
  window.addEventListener('mouseup', () => { dragging = false; viewport.classList.remove('dragging'); });
  function nudgeMap(dx, dy){ panX += dx; panY += dy; applyPan(); }

  const buildingData = {
    desaussure: { tag:'Historic', name:'DeSaussure College', body:'Completed in 1809, one of the two oldest buildings on the Horseshoe. Mixes student housing with academic offices today.', icon:'🏛️', walk:'9 min walk', x:529, y:229 },
    rutledge: { tag:'Historic', name:'Rutledge College', body:'Opened in 1805 as the very first building on campus. Still used for housing and classes.', icon:'🏛️', walk:'9 min walk', x:529, y:329 },
    elliott: { tag:'Dorm', name:'Elliott College', body:'Built in 1837, part of the historic Horseshoe ring. Used as student housing today.', icon:'🏠', walk:'10 min walk', x:549, y:429 },
    pinckney: { tag:'Dorm', name:'Pinckney College', body:'Also built in the 1830s as a twin to Elliott College. Still a residence hall.', icon:'🏠', walk:'10 min walk', x:909, y:229 },
    harper: { tag:'Historic', name:'Harper College', body:'Built in 1848, twin building to Legare College. Now mixes housing with administrative offices.', icon:'🏛️', walk:'11 min walk', x:909, y:329 },
    legare: { tag:'Historic', name:'Legare College', body:'Built in 1848. Housed many of the first Black students admitted after integration in the 1870s.', icon:'🏛️', walk:'11 min walk', x:889, y:429 },
    mckissick: { tag:'Museum', name:'McKissick Museum', body:'Built in 1940, originally planned as the main university library. Now home to the campus museum collections.', icon:'🖼️', walk:'8 min walk', x:729, y:479 },
    longstreet: { tag:'Arts', name:'Longstreet Theatre', body:'Dates to 1855 and briefly served as a Civil War hospital. Converted into a theater-in-the-round in the 1970s.', icon:'🎭', walk:'7 min walk', x:649, y:199 },
    cooper: { tag:'Study Spot', name:'Thomas Cooper Library', body:'The map room on floor 2 is basically empty even during finals week. Bring headphones anyway.', icon:'📚', walk:'6 min walk', x:729, y:609 },
    russell: { tag:'Student Union', name:'Russell House', body:'Built in 1955, the main student union. Einstein Bros lobby has zero line before 10am.', icon:'🍽️', walk:'4 min walk', x:529, y:649 },
    closehipp: { tag:'Academic', name:'Close-Hipp', body:'Home to Hospitality, Retail and Sport Management programs. East elevator has been down for two weeks.', icon:'🏢', walk:'9 min walk', x:1009, y:569 },
    moore: { tag:'Academic', name:'Darla Moore School of Business', body:'Opened in 2013. Named after the first woman to have a major business school named after her.', icon:'🏢', walk:'12 min walk', x:1229, y:489 },
    swearingen: { tag:'Academic', name:'Swearingen Engineering Center', body:'Built in 1987 to give the growing engineering school more space.', icon:'⚙️', walk:'13 min walk', x:1259, y:649 },
    preston: { tag:'Dorm', name:'Preston College', body:'Preston has the best dorm rooms on campus hands down — ask for a 2nd floor.', icon:'🏠', walk:'3 min walk', x:409, y:769 },
    wadehampton: { tag:'Dorm', name:'Wade Hampton', body:'Part of the original womens residence cluster, rebuilt in the 1960s. Now open to all students.', icon:'🏠', walk:'2 min walk', x:289, y:849 },
    thomson: { tag:'Wellness', name:'Thomson Student Health Center', body:'Built in 1973, today focused on student mental health and wellbeing services.', icon:'⛑️', walk:'5 min walk', x:609, y:809 },
    strom: { tag:'Wellness', name:'Strom Thurmond Wellness Center', body:'Opened in 2003. The main fitness and wellness facility on campus.', icon:'💪', walk:'7 min walk', x:909, y:799 },
    koger: { tag:'Arts', name:'Koger Center for the Arts', body:'Built in 1988. The main performing arts venue on campus.', icon:'🎭', walk:'15 min walk', x:1409, y:409 },
    colonial: { tag:'Athletics', name:'Colonial Life Arena', body:'Home to Gamecock basketball and major campus concerts and events.', icon:'🏟️', walk:'14 min walk', x:1429, y:809 },
    williamsbrice: { tag:'Athletics', name:'Williams-Brice Stadium', body:'Originally built in the 1930s, expanded decades later into the current football stadium.', icon:'🏈', walk:'18 min walk', x:259, y:1009 },
  };

  function selectBuilding(key){
    const d = buildingData[key];
    const el = document.getElementById('mapInfo');
    el.innerHTML = `
      <div class="building-preview"><span style="font-size:36px;">${d.icon}</span></div>
      <div class="map-info-body">
        <span class="tag">${d.tag.toUpperCase()}</span>
        <h3>${d.name}</h3>
        <p>${d.body}</p>
        <div class="route-line">→ ${d.walk} from Greene St.</div>
      </div>`;
    el.classList.add('show');

    const path = document.getElementById('routePath');
    path.setAttribute('d', `M409 909 L${d.x} ${d.y}`);
    path.setAttribute('opacity', '1');
  }

  /* ---------- REPORT AN ISSUE (map pins) ---------- */
  // this 1 I'm lowkey proud of lets students drop pin for stuff like broken
  // elevator or safety concern, right on map. For now pins vanish on refresh, but
  // concept works end to end: pick category, pick building, describe it, done.
  const issueReports = [];
  let nextIssueId = 1;

  function openReportIssueModal(){
    const select = document.getElementById('issueBuilding');
    select.innerHTML = Object.keys(buildingData).map(key =>
      `<option value="${key}">${buildingData[key].name}</option>`
    ).join('');
    document.getElementById('issueDesc').value = '';
    document.getElementById('issueError').style.display = 'none';
    document.getElementById('reportIssueModalOverlay').classList.add('show');
  }
  function closeReportIssueModal(){
    document.getElementById('reportIssueModalOverlay').classList.remove('show');
  }
  function submitIssueReport(){
    const category = document.getElementById('issueCategory').value;
    const buildingKey = document.getElementById('issueBuilding').value;
    const desc = document.getElementById('issueDesc').value.trim();
    const errorEl = document.getElementById('issueError');

    if(!desc){
      errorEl.textContent = 'Describe what the issue is.';
      errorEl.style.display = 'block';
      return;
    }
    if(isFlaggedText(desc)){
      errorEl.textContent = 'That description was blocked by the content filter.';
      errorEl.style.display = 'block';
      return;
    }

    const b = buildingData[buildingKey];
    const user = getCurrentUserInfo();
    issueReports.push({
      id: 'issue' + (nextIssueId++), category, desc, buildingName: b.name,
      x: b.x + 18, y: b.y - 18, reporter: user.name,
    });
    closeReportIssueModal();
    renderIssuePins();
  }

  function renderIssuePins(){
    document.querySelectorAll('.issue-pin').forEach(p => p.remove());
    const canvas = document.getElementById('mapCanvas');
    issueReports.forEach(issue => {
      const pin = document.createElement('div');
      pin.className = 'building issue-pin';
      pin.style.left = issue.x + 'px';
      pin.style.top = issue.y + 'px';
      pin.innerHTML = `<div class="issue-pin-mark" onclick="showIssueDetail('${issue.id}')" role="button" tabindex="0" aria-label="Reported issue: ${issue.category}" onkeydown="if(event.key==='Enter')showIssueDetail('${issue.id}')">⚠</div><div class="pin-label">${issue.category}</div>`;
      canvas.appendChild(pin);
    });
  }

  function showIssueDetail(id){
    const issue = issueReports.find(i => i.id === id);
    const el = document.getElementById('mapInfo');
    el.innerHTML = `
      <div class="building-preview"><span style="font-size:36px;">⚠</span></div>
      <div class="map-info-body">
        <span class="tag">${issue.category.toUpperCase()}</span>
        <h3>${issue.buildingName}</h3>
        <p>${escapeHTML(issue.desc)}</p>
        <div class="route-line">Reported by ${issue.reporter}</div>
      </div>`;
    el.classList.add('show');
  }


  function matchesQuery(key, query){
    const d = buildingData[key];
    const q = query.toLowerCase();
    return d.name.toLowerCase().includes(q) || d.tag.toLowerCase().includes(q) || d.body.toLowerCase().includes(q);
  }

  function filterMapBuildings(query){
    const resultsEl = document.getElementById('mapSearchResults');
    const trimmed = query.trim();

    document.querySelectorAll('.building[data-key]').forEach(pin => {
      const key = pin.dataset.key;
      if(!trimmed){
        pin.classList.remove('dimmed', 'highlighted');
      } else if(matchesQuery(key, trimmed)){
        pin.classList.remove('dimmed');
        pin.classList.add('highlighted');
      } else {
        pin.classList.add('dimmed');
        pin.classList.remove('highlighted');
      }
    });

    if(!trimmed){
      resultsEl.classList.remove('show');
      resultsEl.innerHTML = '';
      return;
    }

    const matches = Object.keys(buildingData).filter(key => matchesQuery(key, trimmed));
    if(matches.length === 0){
      resultsEl.innerHTML = '<div class="map-search-empty">No buildings match — try a different term.</div>';
    } else {
      resultsEl.innerHTML = matches.map(key => {
        const d = buildingData[key];
        return `<div class="map-search-result-item" onclick="jumpToBuilding('${key}')"><span>${d.icon} ${d.name}</span><span class="tag">${d.tag.toUpperCase()}</span></div>`;
      }).join('');
    }
    resultsEl.classList.add('show');
  }

  function jumpToBuilding(key){
    const d = buildingData[key];
    panX = -(d.x - 400);
    panY = -(d.y - 200);
    applyPan();
    selectBuilding(key);
    document.querySelectorAll('.building[data-key]').forEach(pin => {
      pin.classList.toggle('highlighted', pin.dataset.key === key);
      pin.classList.remove('dimmed');
    });
    document.getElementById('mapSearchResults').classList.remove('show');
  }

  function jumpToFirstMatch(query){
    const trimmed = query.trim();
    if(!trimmed) return;
    const match = Object.keys(buildingData).find(key => matchesQuery(key, trimmed));
    if(match) jumpToBuilding(match);
  }

  document.addEventListener('click', (e) => {
    const wrap = document.querySelector('.map-search-wrap');
    if(wrap && !wrap.contains(e.target)) document.getElementById('mapSearchResults').classList.remove('show');
  });


  /* ---------- FEED ---------- */
  // actual social feed. Posts, likes, shares, comments whole thing runs off 1
  // `posts` array sitting in mem. which also exactly why refreshing page nukes it.
  // this is priority #1 once backend goes in
  let posts = [
    { id:1, tag:'Study Spot', author:'junior_jess', time:'12m ago', title:'Hidden gem in Cooper', body:'The map room on floor 2 of Thomas Cooper is basically empty even during finals week. Bring headphones anyway.', likes:34, comments:[
      { user:'night_owl', text:'can confirm, been going here all week' },
      { user:'carolina_eats', text:'wait which floor is the map room on' },
    ]},
    { id:2, tag:'Dining', author:'carolina_eats', time:'26m ago', title:'Skip the RH lines', body:'Einstein Bros in the Close-Hipp lobby has zero line before 10am and the same bagels.', likes:29, comments:[
      { user:'sophomore_sam', text:'game changer, thank you' },
    ]},
    { id:3, tag:'Tip', author:'sophomore_sam', time:'41m ago', title:'Parking near the Horseshoe', body:'Bull St garage is always emptier than the Blossom St deck and it is a 5 min walk to most classes.', likes:47, comments:[] },
    { id:4, tag:'Accessibility', author:'access_uofsc', time:'1h ago', title:'Elevator in Close-Hipp', body:'The east elevator has been down for two weeks, use the one by the courtyard entrance instead.', likes:19, comments:[
      { user:'junior_jess', text:'been like this since last semester unfortunately' },
    ]},
    { id:5, tag:'Study Spot', author:'night_owl', time:'2h ago', title:'Green Quad lounge', body:'24 hour lounge, way quieter than the library and the couches are actually comfortable.', likes:15, comments:[] },
    { id:6, tag:'Alert', author:'access_uofsc', time:'3h ago', title:'Construction near Greene St.', body:'Fencing is up outside the courtyard entrance through Friday — detour through the Russell House side.', likes:22, comments:[] },
  ];
  const tagColors = { 'Study Spot':'#0B0B0C', 'Dining':'#73000A', 'Accessibility':'#4A0007', 'Tip':'#73000A', 'Alert':'#73000A' };
  function hexToRgba(hex, alpha){
    const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
    return `rgba(${r},${g},${b},${alpha})`;
  }
  function tagPillStyle(tag){
    const c = tagColors[tag] || '#73000A';
    return `background:${hexToRgba(c, 0.14)}; color:${c};`;
  }
  const liked = {};
  const shared = {};
  let nextId = 7;

  const POSTS_PER_PAGE = 6;
  let currentPostPage = 0;

  function renderPosts(){
    const totalPages = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));
    if(currentPostPage >= totalPages) currentPostPage = totalPages - 1;
    if(currentPostPage < 0) currentPostPage = 0;
    const start = currentPostPage * POSTS_PER_PAGE;
    const pagePosts_ = posts.slice(start, start + POSTS_PER_PAGE);

    const grid = document.getElementById('postGrid');
    grid.innerHTML = pagePosts_.map((p, i) => `
      <div class="note">
        ${i % 3 === 1 ? '<div class="washi-corner" style="top:-8px; left:-14px; transform:rotate(-40deg);"></div>' : ''}
        <span class="note-tag" style="${tagPillStyle(p.tag)}">${p.tag.toUpperCase()}</span>
        ${p.author === 'you' ? `
          <div class="own-post-controls">
            <button onclick="startEditPost(${p.id})" aria-label="Edit post">✏️</button>
            <button onclick="deletePost(${p.id})" aria-label="Delete post">🗑️</button>
          </div>
        ` : ''}
        <div id="postView-${p.id}">
          <h3>${escapeHTML(p.title)}</h3>
          <p>${escapeHTML(p.body)}</p>
        </div>
        <div class="note-foot">
          <span>@${p.author} · ${p.time}${p.edited ? ' · <em>edited</em>' : ''}</span>
        </div>
        <div class="reaction-row" style="margin-top:10px;">
          <button class="react-btn ${liked[p.id] ? 'active' : ''}" onclick="toggleLike(${p.id})">👍 <span id="likecount-${p.id}">${p.likes}</span></button>
          <button class="share-btn ${shared[p.id] ? 'shared' : ''}" onclick="toggleShare(${p.id})">${shared[p.id] ? '✓ Shared' : '↗ Share'}</button>
        </div>
        <button class="comment-toggle" onclick="toggleComments(${p.id})">${p.comments.length} comments</button>
        <div class="comment-thread" id="thread-${p.id}">
          ${p.comments.map(c => `<div class="comment"><strong>@${c.user}:</strong> ${escapeHTML(c.text)}</div>`).join('')}
          <div class="comment-add">
            <input type="text" placeholder="Add a comment..." id="commentInput-${p.id}">
            <button onclick="addComment(${p.id})">Send</button>
          </div>
        </div>
      </div>
    `).join('');

    const leftArrow = document.getElementById('pageArrowLeft');
    const rightArrow = document.getElementById('pageArrowRight');
    if(leftArrow) leftArrow.disabled = currentPostPage === 0;
    if(rightArrow) rightArrow.disabled = currentPostPage >= totalPages - 1;

    const dots = document.getElementById('pageDots');
    if(dots){
      dots.innerHTML = Array.from({length: totalPages}).map((_, i) =>
        `<span class="${i === currentPostPage ? 'active' : ''}"></span>`
      ).join('');
    }
  }

  function pagePosts(direction){
    currentPostPage += direction;
    renderPosts();
  }

  function updateRefreshCountdown(){
    const now = new Date();
    const next = new Date();
    next.setHours(24, 0, 0, 0);
    const diff = next - now;
    const h = Math.floor(diff / (1000*60*60));
    const m = Math.floor((diff / (1000*60)) % 60);
    const el = document.getElementById('refreshCountdown');
    if(el) el.textContent = `next refresh in ${h}h ${m}m`;
  }
  updateRefreshCountdown();
  setInterval(updateRefreshCountdown, 60000);

  function toggleLike(id){
    const post = posts.find(p => p.id === id);
    if(liked[id]){ liked[id] = false; post.likes -= 1; }
    else { liked[id] = true; post.likes += 1; }
    renderPosts();
    renderProfileWall();
  }

  function toggleShare(id){
    shared[id] = !shared[id];
    renderPosts();
  }

  function renderProfileWall(){
    const mine = posts.filter(p => p.author === 'you');
    const wall = document.getElementById('profileWall');
    if(mine.length === 0){
      wall.innerHTML = '<div class="wall-empty">You have not pinned anything yet — posts you share to the Feed show up here.</div>';
      return;
    }
    wall.innerHTML = mine.map(p => `
      <div class="note" style="margin-bottom:14px;">
        <span class="note-tag" style="${tagPillStyle(p.tag)}">${p.tag.toUpperCase()}</span>
        <h3>${escapeHTML(p.title)}</h3>
        <p>${escapeHTML(p.body)}</p>
        <div class="note-foot"><span>${p.time}</span><span>👍 ${p.likes}</span></div>
      </div>
    `).join('');
  }

  function toggleComments(id){
    const thread = document.getElementById(`thread-${id}`);
    thread.classList.toggle('show');
  }

  function addComment(id){
    const input = document.getElementById(`commentInput-${id}`);
    const text = input.value.trim();
    if(!text) return;
    const post = posts.find(p => p.id === id);
    post.comments.push({ user:'you', text });
    renderPosts();
    document.getElementById(`thread-${id}`).classList.add('show');
  }

  function addPost(){
    const input = document.getElementById('postInput');
    const tag = document.getElementById('postTag').value;
    const text = input.value.trim();
    if(!text) return;
    if(isFlaggedText(text)){
      alert('That post was blocked by the content filter. Please rephrase — no slurs, hate speech, or inappropriate content.');
      return;
    }
    posts.unshift({ id: nextId++, tag, author:'you', time:'just now', title: text.length > 42 ? text.slice(0,42) + '…' : text, body: text, likes:0, comments:[] });
    input.value = '';
    currentPostPage = 0;
    renderPosts();
    renderProfileWall();
  }

  function startEditPost(id){
    const post = posts.find(p => p.id === id);
    if(!post) return;
    const container = document.getElementById(`postView-${id}`);
    container.innerHTML = `
      <textarea id="editBody-${id}" class="edit-post-textarea">${escapeHTML(post.body)}</textarea>
      <div class="edit-post-actions">
        <button class="save-btn" onclick="saveEditPost(${id})">Save</button>
        <button class="btn-ghost-small" onclick="renderPosts()">Cancel</button>
      </div>
    `;
  }

  function saveEditPost(id){
    const post = posts.find(p => p.id === id);
    const newBody = document.getElementById(`editBody-${id}`).value.trim();
    if(!newBody) return;
    if(isFlaggedText(newBody)){
      alert('That edit was blocked by the content filter. Please rephrase — no slurs, hate speech, or inappropriate content.');
      return;
    }
    post.body = newBody;
    post.title = newBody.length > 42 ? newBody.slice(0,42) + '…' : newBody;
    post.edited = true;
    renderPosts();
    renderProfileWall();
  }

  function deletePost(id){
    if(!confirm('Delete this post? This cannot be undone.')) return;
    posts = posts.filter(p => p.id !== id);
    renderPosts();
    renderProfileWall();
  }

  /* ---------- PEOPLE ---------- */
  // fake student directory + a friend request flow tht actually goes thru steps
  // (send -> pending -> they accept or decline) instead of jst instantly "friending" people,
  // which felt cheap/unrealistic lowkey.
  const people = [
    { id:1, name:'Jess Reyes', handle:'@junior_jess', meta:'Junior · Same dorm floor' },
    { id:2, name:'Maya Oduya', handle:'@carolina_eats', meta:'Sophomore · CS major' },
    { id:3, name:'Sam Patel', handle:'@sophomore_sam', meta:'Sophomore · Greene St.' },
    { id:4, name:'Tyler Park', handle:'@t_park', meta:'Senior · Accessibility advocate' },
    { id:5, name:'Jordan Reyes', handle:'@night_owl', meta:'Junior · 24hr lounge regular' },
    { id:6, name:'Ava Chen', handle:'@access_uofsc', meta:'Grad student · Close-Hipp' },
  ];
  const friended = {};
  const pending = {};

  function initials(name){ return name.split(' ').map(w => w[0]).join(''); }

  function renderPeople(){
    document.getElementById('peopleGrid').innerHTML = people.map(p => {
      let label = '+ Add Friend', cls = '';
      if(friended[p.id]){ label = '✓ Friends'; cls = 'added'; }
      else if(pending[p.id]){ label = '⏳ Request sent'; cls = 'pending'; }
      return `
      <div class="person-card">
        <div class="person-avatar">${initials(p.name)}</div>
        <h3>${p.name}</h3>
        <div class="person-meta">${p.handle} · ${p.meta}</div>
        <button class="friend-btn ${cls}" onclick="sendFriendRequest(${p.id})">${label}</button>
        <button class="report-link" onclick="openReportModal('${p.handle}')">Report user</button>
      </div>`;
    }).join('');
  }

  function sendFriendRequest(id){
    if(friended[id] || pending[id]) return;
    pending[id] = true;
    renderPeople();
  }

  let incomingRequests = [
    { id:101, name:'Devon Marsh', handle:'@d.marsh', meta:'Sophomore · Preston College' },
    { id:102, name:'Priya Nair', handle:'@p.nair', meta:'Junior · Close-Hipp lab' },
  ];

  function renderRequests(){
    const panel = document.getElementById('requestsPanel');
    if(incomingRequests.length === 0){ panel.innerHTML = ''; return; }
    panel.innerHTML = `
      <div class="requests-head">§ FRIEND REQUESTS (${incomingRequests.length})</div>
      ${incomingRequests.map(r => `
        <div class="request-row">
          <div class="request-left">
            <div class="request-avatar">${initials(r.name)}</div>
            <div>
              <div class="request-name">${r.name}</div>
              <div class="request-meta">${r.handle} · ${r.meta}</div>
            </div>
          </div>
          <div class="request-actions">
            <button class="accept-btn" onclick="respondRequest(${r.id}, true)">Accept</button>
            <button class="decline-btn" onclick="respondRequest(${r.id}, false)">Decline</button>
          </div>
        </div>
      `).join('')}
    `;
  }

  function respondRequest(id, accepted){
    incomingRequests = incomingRequests.filter(r => r.id !== id);
    if(accepted) updateFriendCount(1);
    renderRequests();
  }

  function updateFriendCount(delta){
    const el = document.getElementById('friendCount');
    el.textContent = parseInt(el.textContent) + delta;
  }

  /* ---------- STUDY / DINING GRIDS ---------- */
  // Study Spots/Dining are basically twins — same cards, same detail popup, I jst point
  // same rendering code at 2 diff. arrays of data instead of writing everything twice.
  const studySpots = [
    { id:'study1', name:'Thomas Cooper Library (T-Coop)', ref:'CC-STUDY-01', note:'The icon, the moment. 7 levels — silent carrels on 1 and 3, reservable group rooms below. Packed during exams.', stars:4, photoHues:['#0B0B0C','#4a4a4c'], comments:[
      { user:'junior_jess', text:'Map room on floor 2 is empty even during finals, bring headphones.' },
      { user:'night_owl', text:'4th floor after midnight is unreal quiet.' },
    ]},
    { id:'study2', name:'Green Quad Learning Center', ref:'CC-STUDY-02', note:'Comfy couches, rarely full.', stars:5, photoHues:['#4A0007','#8a3a44'], comments:[
      { user:'sophomore_sam', text:'Best couches on campus, no contest.' },
    ]},
    { id:'study3', name:'Academic Advising Center (Close-Hipp, 3rd Floor)', ref:'CC-STUDY-03', note:'Bright, modern, and loaded with outlets — plus a microwave for snacks. Convenient for Columbia Hall and Capstone residents.', stars:4, photoHues:['#0B0B0C','#4a4a4c'], comments:[] },
    { id:'study4', name:'Preston College lounge', ref:'CC-STUDY-04', note:'Small, but always quiet.', stars:3, photoHues:['#73000A','#a33a44'], comments:[] },
    { id:'study5', name:'TCL Level 5 — Grad Study Space', ref:'CC-STUDY-05', note:'Swipe access with your CarolinaCard. Reservable group rooms, quiet by design.', stars:5, photoHues:['#4A0007','#8a3a44'], comments:[
      { user:'access_uofsc', text:'Best floor in the whole building, nobody knows about it.' },
    ]},
    { id:'study6', name:'Moore School — Dominion Energy Study Commons & Patio', ref:'CC-STUDY-06', note:'Floor-to-ceiling windows and city views inside; outdoor patio tables if you want street noise instead.', stars:5, photoHues:['#0B0B0C','#4a4a4c'], comments:[] },
    { id:'study7', name:'Colloquium Café — Upstairs', ref:'CC-STUDY-07', note:'Starbucks and real study space on either side of the upstairs.', stars:4, photoHues:['#73000A','#a33a44'], comments:[] },
    { id:'study8', name:'Gambrell Hall — 3rd Floor Balcony', ref:'CC-STUDY-08', note:'Open-air concrete deck with Capstone views — great for groups, weather permitting.', stars:4, photoHues:['#4A0007','#8a3a44'], comments:[] },
    { id:'study9', name:'The Horseshoe', ref:'CC-STUDY-09', note:'The quintessential UofSC study spot — grab a blanket and claim some grass.', stars:5, photoHues:['#0B0B0C','#4a4a4c'], comments:[
      { user:'carolina_eats', text:'Bring a blanket, always someone with a dog out here too.' },
    ]},
    { id:'study10', name:'Gibbes Green', ref:'CC-STUDY-10', note:'A shaded, wooded oasis behind the historic buildings — centrally located, oak canopy overhead. Grab an acai bowl from Colloquium and make it a picnic.', stars:4, photoHues:['#73000A','#a33a44'], comments:[] },
    { id:'study11', name:'South Caroliniana Library', ref:'CC-STUDY-11', note:'Recently renovated, whisper-quiet, original 1844 desks. No food or drinks inside, but Cool Beans is a short walk away.', stars:5, photoHues:['#0B0B0C','#4a4a4c'], comments:[] },
    { id:'study12', name:'Swearingen Reading Room', ref:'CC-STUDY-12', note:'A strictly enforced silent reading room — good for locking in.', stars:4, photoHues:['#4A0007','#8a3a44'], comments:[] },
    { id:'study13', name:'Patio at Barnwell College', ref:'CC-STUDY-13', note:'A shady outdoor gem — same vibe as Gibbes Green but with real tables, big enough for the whole group.', stars:4, photoHues:['#73000A','#a33a44'], comments:[] },
    { id:'study14', name:'Russell House — 3rd Floor', ref:'CC-STUDY-14', note:'Removed from the chaos downstairs — cozy chairs and couches tucked into corners, still close to your favorite dining spot.', stars:5, photoHues:['#0B0B0C','#4a4a4c'], comments:[] },
    { id:'study15', name:'Music Library', ref:'CC-STUDY-15', note:'Inside the School of Music — underrated, ultra-quiet, almost never crowded.', stars:4, photoHues:['#4A0007','#8a3a44'], comments:[] },
    { id:'study16', name:'Law Library', ref:'CC-STUDY-16', note:'Massive and bright, on the northeast side of campus — built for long, uninterrupted reading sessions.', stars:5, photoHues:['#73000A','#a33a44'], comments:[] },
    { id:'study17', name:'McKissick Museum / Library', ref:'CC-STUDY-17', note:'Old-school desks tucked at the top of the Horseshoe — quiet and easy to overlook.', stars:5, photoHues:['#0B0B0C','#4a4a4c'], comments:[] },
    { id:'study18', name:'Science and Technology Building Lounges', ref:'CC-STUDY-18', note:'Near the Honors Residence Hall — four floors of sleek, modern indoor lounge space.', stars:4, photoHues:['#4A0007','#8a3a44'], comments:[] },
    { id:'study19', name:'Petigru (College of Arts & Sciences)', ref:'CC-STUDY-19', note:'Open classrooms and designated study rooms with plenty of whiteboard space.', stars:4, photoHues:['#73000A','#a33a44'], comments:[] },
    { id:'study20', name:'Gambrell Hall — Basement Computer Lab', ref:'CC-STUDY-20', note:'A quiet basement lab with scattered empty alcoves — different scene from the 3rd floor balcony.', stars:4, photoHues:['#0B0B0C','#4a4a4c'], comments:[] },
    { id:'study21', name:'School of Journalism Rooftop Patio', ref:'CC-STUDY-21', note:'High-altitude, modern seating with a sweeping view of the city streets below.', stars:5, photoHues:['#4A0007','#8a3a44'], comments:[] },
    { id:'study22', name:'Currell College Courtyard', ref:'CC-STUDY-22', note:'Shaded grassy courtyard with table setups — good tree spacing if you want to hang a hammock.', stars:4, photoHues:['#73000A','#a33a44'], comments:[] },
    { id:'study23', name:'Cool Beans Coffee', ref:'CC-STUDY-23', note:'Just off campus, right across from the Horseshoe — cozy, multi-level, the unofficial 24th study spot.', stars:5, photoHues:['#0B0B0C','#4a4a4c'], comments:[] },
  ];
  /* ---------- EVENTS ---------- */
  // Events + RSVP. sample events have made-up hosts baked into data, but if YOU
  // create event, it actually pulls ur real name/photo from Profile page small
  // detail, but it makes feature feel less fake once u use it urself.
  const events = [
    { id:'evt1', title:'CS Club Hackathon', tag:'Club', month:'AUG', day:'22', time:'6:00 PM', location:'Close-Hipp, Room 201', desc:'Overnight build event, teams of up to 4. Pizza and energy drinks provided. All majors welcome.', going:14, creator:{ name:'CS Club', handle:'@cs_club', avatar:'CC' } },
    { id:'evt2', title:'Gamecocks vs. Clemson — Watch Party', tag:'Athletics', month:'AUG', day:'28', time:'7:30 PM', location:'The Spur, Campus Village', desc:'Big screens, garnet face paint, free wings for the first 50 people.', going:62, creator:{ name:'The Spur', handle:'@thespur', avatar:'TS' } },
    { id:'evt3', title:'Preston College Floor Meeting', tag:'Dorm', month:'AUG', day:'19', time:'7:00 PM', location:'Preston College Lounge', desc:'Mandatory floor meeting — RA will cover quiet hours, safety walkthrough, and a floor social right after.', going:22, creator:{ name:'RA Maya', handle:'@ra_maya', avatar:'RM' } },
    { id:'evt4', title:'Involvement Fair', tag:'Campus-Wide', month:'AUG', day:'25', time:'11:00 AM', location:'Greene Street', desc:'200+ student orgs tabling. Free swag, free food trucks, sign up for whatever looks fun.', going:140, creator:{ name:'Student Life', handle:'@uofsc_life', avatar:'SL' } },
    { id:'evt5', title:'Accessibility Advocates — Info Session', tag:'Club', month:'AUG', day:'30', time:'5:30 PM', location:'Russell House, Room 315', desc:'Learn how to get involved improving campus accessibility. New members welcome, no experience needed.', going:8, creator:{ name:'Tyler Park', handle:'@t_park', avatar:'TP' } },
  ];
  const rsvpStatus = {};

  function renderEvents(){
    document.getElementById('eventsList').innerHTML = events.map(e => {
      const isGoing = !!rsvpStatus[e.id];
      const count = e.going + (isGoing ? 1 : 0);
      return `
      <div class="event-card">
        <div class="event-date-block"><div class="month">${e.month}</div><div class="day">${e.day}</div></div>
        <div class="event-body">
          <span class="event-tag" style="${tagPillStyle(e.tag === 'Athletics' ? 'Dining' : e.tag === 'Club' ? 'Study Spot' : e.tag === 'Dorm' ? 'Tip' : 'Accessibility')}">${e.tag.toUpperCase()}</span>
          <div class="event-title">${escapeHTML(e.title)}</div>
          <div class="event-meta">${e.time} · ${escapeHTML(e.location)}</div>
          <div class="event-desc">${escapeHTML(e.desc)}</div>
          <div class="event-creator">
            <span class="event-creator-avatar">${e.creator.avatarImg ? `<img src="${e.creator.avatarImg}" alt="${e.creator.name}">` : e.creator.avatar}</span>
            <span>Hosted by <strong>${e.creator.name}</strong> ${e.creator.handle}</span>
          </div>
          <div class="event-footer">
            <button class="rsvp-btn ${isGoing ? 'going' : ''}" onclick="toggleRsvp('${e.id}')">${isGoing ? "✓ You're going" : "I'm going"}</button>
            <span class="event-count">${count} going</span>
          </div>
        </div>
      </div>
    `;
    }).join('');
  }

  function toggleRsvp(id){
    rsvpStatus[id] = !rsvpStatus[id];
    renderEvents();
    renderMyEvents();
  }

  function renderMyEvents(){
    const el = document.getElementById('myEventsList');
    if(!el) return;
    const going = events.filter(e => rsvpStatus[e.id]);
    if(going.length === 0){
      el.innerHTML = '<div class="wall-empty">No RSVPs yet — head to the Events tab and find something to go to.</div>';
      return;
    }
    el.innerHTML = going.map(e => `
      <div class="note" style="margin-bottom:14px;">
        <span class="note-tag" style="${tagPillStyle(e.tag === 'Athletics' ? 'Dining' : e.tag === 'Club' ? 'Study Spot' : e.tag === 'Dorm' ? 'Tip' : 'Accessibility')}">${e.tag.toUpperCase()}</span>
        <h3>${escapeHTML(e.title)}</h3>
        <p>${e.month} ${e.day} · ${e.time} · ${escapeHTML(e.location)}</p>
      </div>
    `).join('');
  }

  function getCurrentUserInfo(){
    const name = document.getElementById('fieldName')?.value.trim() || 'Gamecock Student';
    const username = document.getElementById('fieldUsername')?.value.trim() || '@newtocampus';
    const initials = name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() || 'GS';
    const avatarImg = document.querySelector('#avatarBig img');
    return { name, handle: username, avatar: initials, avatarImg: avatarImg ? avatarImg.src : null };
  }

  let nextEventId = 6;
  function openCreateEventModal(){
    document.getElementById('newEventTitle').value = '';
    document.getElementById('newEventMonth').value = '';
    document.getElementById('newEventDay').value = '';
    document.getElementById('newEventTime').value = '';
    document.getElementById('newEventLocation').value = '';
    document.getElementById('newEventDesc').value = '';
    document.getElementById('createEventError').style.display = 'none';
    document.getElementById('createEventModalOverlay').classList.add('show');
  }
  function closeCreateEventModal(){
    document.getElementById('createEventModalOverlay').classList.remove('show');
  }
  function submitCreateEvent(){
    const title = document.getElementById('newEventTitle').value.trim();
    const month = document.getElementById('newEventMonth').value.trim().toUpperCase() || 'TBD';
    const day = document.getElementById('newEventDay').value.trim() || '—';
    const time = document.getElementById('newEventTime').value.trim() || 'TBD';
    const location = document.getElementById('newEventLocation').value.trim() || 'TBD';
    const tag = document.getElementById('newEventTag').value;
    const desc = document.getElementById('newEventDesc').value.trim();
    const errorEl = document.getElementById('createEventError');

    if(!title){
      errorEl.textContent = 'Give your event a title.';
      errorEl.style.display = 'block';
      return;
    }
    if(isFlaggedText(title) || isFlaggedText(desc)){
      errorEl.textContent = 'That title or description was blocked by the content filter.';
      errorEl.style.display = 'block';
      return;
    }

    const user = getCurrentUserInfo();
    events.unshift({
      id: 'evt' + (nextEventId++), title, tag, month, day, time, location, desc, going: 0,
      creator: { name: user.name, handle: user.handle, avatar: user.avatar, avatarImg: user.avatarImg },
    });
    closeCreateEventModal();
    renderEvents();
  }

  const diningSpots = [
    // Dining Halls
    { id:'dine1', name:"Fresh Greene's", ref:'CC-DINE-01', area:'Dining Halls', note:'All-you-care-to-eat, built around fresh, healthy, local ingredients.', stars:4, photoHues:['#73000A','#a33a44'], realPhoto:'./fresh-greenes.jpg', comments:[] },
    { id:'dine2', name:'Garnet Station', ref:'CC-DINE-02', area:'Dining Halls', note:'All-you-care-to-eat on the first floor of Russell House.', stars:4, photoHues:['#0B0B0C','#4a4a4c'], realPhotos:['./garnet-station-1.jpg','./garnet-station-2.jpg'], comments:[] },
    { id:'dine3', name:'Gibbes Court Bistro', ref:'CC-DINE-03', area:'Dining Halls', note:'All-you-care-to-eat — the grill is always running here.', stars:4, photoHues:['#4A0007','#8a3a44'], realPhotos:['./gibbes-1.jpg','./gibbes-2.jpg'], comments:[] },
    { id:'dine4', name:'Honeycomb Café', ref:'CC-DINE-04', area:'Dining Halls', note:'All-you-care-to-eat, focused on sustainably sourced food.', stars:4, photoHues:['#73000A','#a33a44'], realPhoto:'./honeycomb.jpg', comments:[] },
    { id:'dine5', name:'The Community Table', ref:'CC-DINE-05', area:'Dining Halls', note:'All-you-care-to-eat, leans into classic American comfort food.', stars:4, photoHues:['#0B0B0C','#4a4a4c'], realPhoto:'./community-table.jpg', comments:[] },
    { id:'dine6', name:'The Pavilion at Campus Village', ref:'CC-DINE-06', area:'Dining Halls', note:'All-you-care-to-eat hall in the newer Campus Village neighborhood.', stars:5, photoHues:['#4A0007','#8a3a44'], realPhotos:['./pavilion-1.jpg','./pavilion-2.jpg'], comments:[
      { user:'carolina_eats', text:'Newest hall on campus, way less crowded than Russell House.' },
    ]},
    // Russell House — 1st Floor
    { id:'dine7', name:'Chick-fil-A (Russell House)', ref:'CC-DINE-07', area:'Russell House · 1st Floor', note:'Chicken sandwich and waffle fries — expect a line at lunch.', stars:5, photoHues:['#73000A','#a33a44'], realPhoto:'./chickfila.jpg', comments:[] },
    { id:'dine24', name:'Panera Bread', ref:'CC-DINE-24', area:'Russell House · 1st Floor', note:'Sandwiches, salads, and soup — a reliable sit-down option.', stars:4, photoHues:['#0B0B0C','#4a4a4c'], realPhoto:'./panera.jpg', comments:[] },
    { id:'dine8', name:'Panda Express', ref:'CC-DINE-08', area:'Russell House · 1st Floor', note:'Fast-casual American Chinese, quick between classes.', stars:4, photoHues:['#0B0B0C','#4a4a4c'], realPhoto:'./panda-express.jpg', comments:[] },
    { id:'dine9', name:'Qdoba', ref:'CC-DINE-09', area:'Russell House · 1st Floor', note:'Build-your-own Mexican-inspired bowls and burritos.', stars:4, photoHues:['#4A0007','#8a3a44'], realPhoto:'./qdoba.jpg', comments:[] },
    { id:'dine10', name:'The Halal Shack', ref:'CC-DINE-10', area:'Russell House · 1st Floor', note:'Halal-certified Middle Eastern street food.', stars:4, photoHues:['#73000A','#a33a44'], realPhoto:'./halal-shack.jpg', comments:[] },
    { id:'dine26', name:'Cola City Yogurt', ref:'CC-DINE-26', area:'Russell House · 1st Floor', note:'Frozen yogurt and toppings — a sweet study break.', stars:4, photoHues:['#0B0B0C','#4a4a4c'], realPhoto:'./cola-city-yogurt.jpg', comments:[] },
    { id:'dine27', name:'Gamecock General (Russell House)', ref:'CC-DINE-27', area:'Russell House · 1st Floor', note:'Grab-and-go convenience items for busy students.', stars:4, photoHues:['#4A0007','#8a3a44'], realPhoto:'./gamecock-general-rh.jpg', comments:[] },
    // Russell House — 2nd Floor
    { id:'dine11', name:'Einstein Bros. Bagels', ref:'CC-DINE-11', area:'Russell House · 2nd Floor', note:'Russell House, 2nd floor, next to Gamecock Park. Best around 1pm — closes at 2pm and most students skip bagels that late.', stars:5, photoHues:['#73000A','#a33a44'], realPhotos:['./einstein-bros.jpg','./gamecock-park.jpg'], comments:[
      { user:'sophomore_sam', text:'Game changer for morning coffee runs.' },
      { user:'carolina_eats', text:'Confirmed — 1pm is basically empty, closes at 2 though so do not cut it close.' },
    ]},
    { id:'dine12', name:'Congaree Craft Pizza and Pasta', ref:'CC-DINE-12', area:'Russell House · 2nd Floor', note:'Made-to-order pizza and pasta, cooked fresh per order.', stars:5, photoHues:['#0B0B0C','#4a4a4c'], realPhoto:'./congaree-pizza.jpg', comments:[] },
    { id:'dine13', name:"Callie's Hot Little Biscuit", ref:'CC-DINE-13', area:'Russell House · 2nd Floor', note:'Handmade biscuits, biscuit sandwiches, and iced coffee — founded by USC alum Carrie Morey.', stars:5, photoHues:['#4A0007','#8a3a44'], realPhotos:['./callies-1.jpg','./callies-2.jpg'], hours:'Mon–Thu: 8am–6pm\nFri: 8am–3pm\nSat: Closed\nSun: 12pm–6pm', menu:[
      { item:'Fried Chicken Biscuit', price:'$13.95' },
      { item:'Bacon, Egg, Cheese Biscuit', price:'$8.95' },
      { item:'Pimento Cheese Biscuit', price:'$7.95' },
      { item:'Biscuits with Sausage Gravy', price:'$8.95' },
      { item:'Grit Biscuit Bowl', price:'$5.50' },
    ], comments:[
      { user:'junior_jess', text:'Get there early, the biscuits sell out some mornings.' },
    ]},
    { id:'dine14', name:'Union Grill', ref:'CC-DINE-14', area:'Russell House · 2nd Floor', note:'Burgers and all-day breakfast, classic American comfort food.', stars:4, photoHues:['#73000A','#a33a44'], realPhoto:'./union-grill.jpg', comments:[] },
    // Campus Village
    { id:'dine15', name:'The Spur', ref:'CC-DINE-15', area:'Campus Village', note:'On-campus spot built for watching Gamecock games with friends.', stars:4, photoHues:['#0B0B0C','#4a4a4c'], realPhoto:'./the-spur.jpg', comments:[] },
    { id:'dine16', name:'Starbucks (Campus Village)', ref:'CC-DINE-16', area:'Campus Village', note:'Full-service Starbucks, seasonal drinks included.', stars:4, photoHues:['#4A0007','#8a3a44'], realPhoto:'./starbucks-cv.jpg', comments:[] },
    { id:'dine30', name:'Gamecock General (Campus Village)', ref:'CC-DINE-30', area:'Campus Village', note:'Convenience items plus a late-night ghost kitchen.', stars:4, photoHues:['#0B0B0C','#4a4a4c'], realPhoto:'./gamecock-general-cv.jpg', comments:[] },
    { id:'dine25', name:'Blenz Smoothie Bowls', ref:'CC-DINE-25', area:'Russell House · 2nd Floor', note:'Acai and pitaya smoothie bowls, made to order.', stars:5, photoHues:['#0B0B0C','#4a4a4c'], realPhoto:'./blenz.jpg', comments:[] },
    { id:'dine28', name:'Food Lab', ref:'CC-DINE-28', area:'Russell House · 2nd Floor', note:'Rotating dining concepts, always something new to try.', stars:4, photoHues:['#4A0007','#8a3a44'], realPhoto:'./food-lab.jpg', comments:[] },
    { id:'dine29', name:'Crust & Leaf', ref:'CC-DINE-29', area:'Russell House · 2nd Floor', note:'Specialty sandwiches and salads, made fresh.', stars:4, photoHues:['#73000A','#a33a44'], realPhoto:'./crust-leaf.jpg', comments:[] },
    // East Campus
    { id:'dine17', name:"Groucho's Deli", ref:'CC-DINE-17', area:'East Campus', note:'Columbia sandwich staple, known for the 45 Sauce.', stars:5, photoHues:['#73000A','#a33a44'], hours:'Mon–Fri: 10:30am–8pm\nSat–Sun: 12pm–8pm', menu:[
      { item:'STP Dipper', price:'$10.19' },
      { item:'Bacon & Turkey Club', price:'$10.99' },
      { item:"Groucho's BLT", price:'$9.49' },
      { item:'Chicken Power Salad', price:'$10.99' },
      { item:'Turkey Sandwich', price:'$8.29' },
    ], comments:[] },
    { id:'dine31', name:'Colloquium Café', ref:'CC-DINE-31', area:'East Campus', note:'Cozy café with plenty of outdoor seating under the oaks.', stars:5, photoHues:['#0B0B0C','#4a4a4c'], realPhoto:'./colloquium-cafe.jpg', comments:[] },
    { id:'dine18', name:'Starbucks (Welsh Humanities)', ref:'CC-DINE-18', area:'East Campus', note:'Full-service Starbucks tucked into the humanities building.', stars:4, photoHues:['#0B0B0C','#4a4a4c'], realPhoto:'./starbucks-welsh.jpg', comments:[] },
    { id:'dine32', name:'Top of Carolina', ref:'CC-DINE-32', area:'East Campus', note:"Columbia's only rotating restaurant experience, at the Capstone.", stars:5, photoHues:['#4A0007','#8a3a44'], realPhoto:'./top-of-carolina.jpg', comments:[] },
    { id:'dine33', name:'Village Juice & Kitchen', ref:'CC-DINE-33', area:'East Campus', note:'Fresh bowls, salads, and smoothies near Close-Hipp.', stars:4, photoHues:['#73000A','#a33a44'], realPhoto:'./village-juice.jpg', comments:[] },
    // West Campus
    { id:'dine19', name:'Starbucks (Thomas Cooper Library)', ref:'CC-DINE-19', area:'West Campus', note:'The easiest caffeine stop for a late library session.', stars:4, photoHues:['#4A0007','#8a3a44'], realPhoto:'./starbucks-cooper.jpg', hours:'Mon–Thu: 7:30am–11pm\nFri: 7:30am–6pm\nSat: 11am–4pm\nSun: 11am–11pm', comments:[] },
    { id:'dine20', name:'Global Café', ref:'CC-DINE-20', area:'West Campus', note:'Internationally-inspired entrées alongside locally-sourced burgers.', stars:4, photoHues:['#73000A','#a33a44'], realPhoto:'./global-cafe.jpg', hours:'Mon–Thu: 7:30am–5pm\nFri: 7:30am–2:30pm\nSat–Sun: Closed', menu:[
      { item:'Local Grassfed Angus Cheeseburger', price:'$10.89' },
      { item:'Chicken Tinga Quesadilla', price:'$11.29' },
      { item:'Crispy Buffalo Chicken Sandwich', price:'$10.69' },
      { item:'Bacon & Egg Breakfast Burrito', price:'$5.69' },
      { item:'Allo Allo — Build Your Own Bowl', price:'$10.49' },
    ], comments:[] },
    // South Campus
    { id:'dine21', name:'Café Verde', ref:'CC-DINE-21', area:'South Campus', note:'Gourmet burgers, fries, and signature sandwiches.', stars:4, photoHues:['#0B0B0C','#4a4a4c'], realPhoto:'./cafe-verde.jpg', hours:'Mon–Thu: 11am–12am\nFri: Closed\nSat: 5pm–12am\nSun: 12pm–12am', menu:[
      { item:'Burger + Cheese Combo', price:'$8.99' },
      { item:'Burger + Bacon + Cheese Combo', price:'$9.59' },
      { item:'Grilled Chicken + Bacon Combo', price:'$9.59' },
      { item:'The Kitchen Sink (14")', price:'$12.79' },
      { item:'Sweet Potato Fries', price:'$2.39' },
    ], comments:[] },
    // North Campus
    { id:'dine41', name:'Chick-fil-A (Gateway 737)', ref:'CC-DINE-41', area:'West Campus', note:'Chicken sandwich and waffle fries, now at Gateway 737.', stars:5, photoHues:['#73000A','#a33a44'], realPhoto:'./chickfila-gateway.jpg', hours:'Mon–Fri: 8am–10pm\nSat: 8:30am–10pm\nSun: Closed', comments:[] },
    { id:'dine42', name:"Dunkin' Donuts", ref:'CC-DINE-42', area:'West Campus', note:'The national chain, tucked into the Science and Technology Building.', stars:4, photoHues:['#0B0B0C','#4a4a4c'], realPhoto:'./dunkin-donuts.jpg', comments:[] },
    { id:'dine36', name:'Gamecock General (Community Table)', ref:'CC-DINE-36', area:'West Campus', note:'Convenience store plus a late-night ghost kitchen — order the Ghost Kitchen menu via Grubhub.', stars:4, photoHues:['#4A0007','#8a3a44'], realPhoto:'./gamecock-general-ct.jpg', hours:'Gamecock General — Mon–Fri: 11am–12am, Sat: Closed, Sun: 11am–12am\nGhost Kitchen — Sun–Thu: 8pm–12am, Fri: 2:30pm–12am, Sat: Closed', menu:[
      { item:'Original Chicken Tenders (3pc) Combo', price:'$10.79' },
      { item:'Chipotle Honey Tenders (5pc) Combo', price:'$14.29' },
      { item:'Teriyaki Chicken Fried Rice Bowl', price:'$12.99' },
      { item:'Ginger & Chicken Potstickers (5)', price:'$6.99' },
    ], comments:[] },
    { id:'dine37', name:'Gamecock General (Park Place)', ref:'CC-DINE-37', area:'West Campus', note:'Convenience store for Park Place Apartments residents.', stars:4, photoHues:['#73000A','#a33a44'], hours:'Mon–Sun: 6pm–11pm', comments:[] },
    { id:'dine38', name:'The Golden Spur Grill', ref:'CC-DINE-38', area:'West Campus', note:'Brunch, lunch, and dinner across from Colonial Life Arena — reservations via their own site.', stars:4, photoHues:['#0B0B0C','#4a4a4c'], realPhoto:'./golden-spur-grill.jpg', hours:'Sun–Fri: 11am–8:30pm\nSat: Closed', comments:[] },
    { id:'dine39', name:'Gamecock General (Honors)', ref:'CC-DINE-39', area:'West Campus', note:'Convenience store in the Honors Residence Hall. Coming Fall 2026.', stars:0, photoHues:['#4A0007','#8a3a44'], comments:[] },
    { id:'dine40', name:'Gamecock General (Coker Life Sciences)', ref:'CC-DINE-40', area:'West Campus', note:'Snacks and grab-and-go meals for busy students.', stars:4, photoHues:['#73000A','#a33a44'], realPhoto:'./gamecock-general-coker.jpg', comments:[] },
    { id:'dine34', name:'The Wired Café', ref:'CC-DINE-34', area:'South Campus', note:'Coffee, sandwiches, salads, and grab-and-go, inside Swearingen Engineering Center.', stars:4, photoHues:['#0B0B0C','#4a4a4c'], realPhoto:'./wired-cafe.jpg', hours:'Mon–Thu: 8am–4:30pm\nFri: 8am–2:30pm\nSat–Sun: Closed', menu:[
      { item:'Bacon, Egg & Cheese Sandwich', price:'$6.49' },
      { item:'The Wyle E. Coyote (chicken, bacon)', price:'$9.29' },
      { item:'BBQ Chicken Flatbread', price:'$10.75' },
      { item:'Chicken Caesar Salad', price:'$10.75' },
    ], comments:[] },
    { id:'dine22', name:'Hampton St. Café', ref:'CC-DINE-22', area:'North Campus', note:'Coffee, baked goods, sandwiches, salads, and flatbreads.', stars:4, photoHues:['#4A0007','#8a3a44'], realPhoto:'./hampton-cafe.jpg', comments:[] },
    { id:'dine35', name:"Counselor's Café", ref:'CC-DINE-35', area:'North Campus', note:'Entrées and sides for a quick bite near the law school.', stars:4, photoHues:['#73000A','#a33a44'], comments:[] },
    // Food Trucks
    { id:'dine23', name:'Breakfast Jawn', ref:'CC-DINE-23', area:'Food Trucks', note:'Breakfast grill run by three USC students — a campus favorite.', stars:5, photoHues:['#73000A','#a33a44'], realPhoto:'./breakfast-jawn.jpg', comments:[
      { user:'night_owl', text:'Best breakfast sandwich on campus, hands down.' },
    ]},
  ];
  function starString(n){ return '★'.repeat(n) + '☆'.repeat(5-n); }

  /* ---------- SAVED SPOTS ---------- */
  // lil star/bookmark button so u can save spot 4 later updates ur Profile's
  // saved list/count on it in real time
  const savedSpots = {};
  function toggleSaveSpot(id, event){
    if(event) event.stopPropagation();
    savedSpots[id] = !savedSpots[id];
    renderStudyGrid();
    renderDiningGrid();
    updateSavedUI();
  }
  function updateSavedUI(){
    const ids = Object.keys(savedSpots).filter(id => savedSpots[id]);
    const countEl = document.getElementById('savedCount');
    if(countEl) countEl.textContent = ids.length;
    const listEl = document.getElementById('savedSpotsList');
    if(listEl){
      if(ids.length === 0){
        listEl.innerHTML = '<div class="wall-empty">No saved spots yet — tap the bookmark on any Study Spot or Dining card.</div>';
      } else {
        listEl.innerHTML = ids.map(id => {
          const spot = allSpots.find(s => s.id === id);
          return spot ? `<div class="comment" style="cursor:pointer;" onclick="openSpotDetail('${id}')"><strong>★ ${spot.name}</strong> — ${spot.note}</div>` : '';
        }).join('');
      }
    }
  }

  /* ---------- BUSY / QUIET INDICATOR ---------- */
  // full disclosure: this is NOT real foot-traffic data (I dont have sensors in Cooper
  // Library, sadly...sigh). Its jst guess based on time of day — dining spots read
  // busy during actual meal times, study spots read busy during actual finals-week hours.
  function computeBusyLevel(isDining){
    const hour = new Date().getHours();
    let level;
    if(isDining){
      if((hour >= 7 && hour < 9) || (hour >= 12 && hour < 13) || (hour >= 18 && hour < 20)) level = 'busy';
      else if((hour >= 9 && hour < 12) || (hour >= 13 && hour < 18) || (hour >= 20 && hour < 21)) level = 'moderate';
      else level = 'quiet';
    } else {
      if((hour >= 19 && hour < 23) || (hour >= 12 && hour < 14)) level = 'busy';
      else if((hour >= 9 && hour < 12) || (hour >= 14 && hour < 19)) level = 'moderate';
      else level = 'quiet';
    }
    const meta = {
      quiet: { label:'Quiet', fill:'33%' },
      moderate: { label:'Moderate', fill:'66%' },
      busy: { label:'Busy right now', fill:'100%' },
    };
    return { level, ...meta[level] };
  }

  function spotCardHtml(s, isDining){
    const saved = !!savedSpots[s.id];
    const busy = computeBusyLevel(isDining);
    return `
      <div class="card" onclick="openSpotDetail('${s.id}')">
        <div class="card-top">
          <span class="ref mono">REF/${s.ref}</span>
          <button class="save-btn-icon ${saved ? 'saved' : ''}" onclick="toggleSaveSpot('${s.id}', event)" title="Save this spot">${saved ? '★' : '☆'}</button>
        </div>
        <div class="card-body">
          <h3>${s.name}</h3><p>${s.note}</p><div class="stars">${starString(Math.round(s.stars))}</div>
          <div class="busy-row">
            <div class="busy-bar"><div class="busy-fill busy-${busy.level}" style="width:${busy.fill};"></div></div>
            <span class="busy-label">${busy.label}</span>
          </div>
          <div class="card-hint"><span>${s.comments.length} comments</span><span>View photos →</span></div>
        </div>
      </div>
    `;
  }

  function renderGrid(id, data){
    document.getElementById(id).innerHTML = data.map(s => spotCardHtml(s, id === 'diningGrid')).join('');
  }

  const DINING_PER_PAGE = 6;
  let currentDiningPage = 0;
  let diningSearchQuery = '';

  function renderDiningGrid(){
    const q = diningSearchQuery.trim().toLowerCase();
    const filtered = q
      ? diningSpots.filter(s => s.name.toLowerCase().includes(q) || s.note.toLowerCase().includes(q) || s.area.toLowerCase().includes(q))
      : diningSpots;

    const totalPages = Math.max(1, Math.ceil(filtered.length / DINING_PER_PAGE));
    if(currentDiningPage >= totalPages) currentDiningPage = totalPages - 1;
    if(currentDiningPage < 0) currentDiningPage = 0;
    const start = currentDiningPage * DINING_PER_PAGE;
    const pageItems = filtered.slice(start, start + DINING_PER_PAGE);

    const grid = document.getElementById('diningGrid');
    if(pageItems.length === 0){
      grid.innerHTML = '<div class="wall-empty">No dining spots match that search.</div>';
    } else {
      grid.innerHTML = pageItems.map(s => spotCardHtml(s, true)).join('');
    }

    const leftArrow = document.getElementById('diningArrowLeft');
    const rightArrow = document.getElementById('diningArrowRight');
    if(leftArrow) leftArrow.disabled = currentDiningPage === 0;
    if(rightArrow) rightArrow.disabled = currentDiningPage >= totalPages - 1;

    const dots = document.getElementById('diningPageDots');
    if(dots){
      dots.innerHTML = Array.from({length: totalPages}).map((_, i) =>
        `<span class="${i === currentDiningPage ? 'active' : ''}"></span>`
      ).join('');
    }
  }

  function pageDining(direction){
    currentDiningPage += direction;
    renderDiningGrid();
  }

  const STUDY_PER_PAGE = 6;
  let currentStudyPage = 0;
  let studySearchQuery = '';

  function renderStudyGrid(){
    const q = studySearchQuery.trim().toLowerCase();
    const filtered = q
      ? studySpots.filter(s => s.name.toLowerCase().includes(q) || s.note.toLowerCase().includes(q))
      : studySpots;

    const totalPages = Math.max(1, Math.ceil(filtered.length / STUDY_PER_PAGE));
    if(currentStudyPage >= totalPages) currentStudyPage = totalPages - 1;
    if(currentStudyPage < 0) currentStudyPage = 0;
    const start = currentStudyPage * STUDY_PER_PAGE;
    const pageItems = filtered.slice(start, start + STUDY_PER_PAGE);

    const grid = document.getElementById('studyGrid');
    if(pageItems.length === 0){
      grid.innerHTML = '<div class="wall-empty">No study spots match that search.</div>';
    } else {
      grid.innerHTML = pageItems.map(s => spotCardHtml(s, false)).join('');
    }

    const leftArrow = document.getElementById('studyArrowLeft');
    const rightArrow = document.getElementById('studyArrowRight');
    if(leftArrow) leftArrow.disabled = currentStudyPage === 0;
    if(rightArrow) rightArrow.disabled = currentStudyPage >= totalPages - 1;

    const dots = document.getElementById('studyPageDots');
    if(dots){
      dots.innerHTML = Array.from({length: totalPages}).map((_, i) =>
        `<span class="${i === currentStudyPage ? 'active' : ''}"></span>`
      ).join('');
    }
  }

  function pageStudy(direction){
    currentStudyPage += direction;
    renderStudyGrid();
  }

  function filterStudySpots(query){
    studySearchQuery = query;
    currentStudyPage = 0;
    renderStudyGrid();
  }

  function filterDiningSpots(query){
    diningSearchQuery = query;
    currentDiningPage = 0;
    renderDiningGrid();
  }

  /* ---------- SPOT DETAIL MODAL (photos, video, comments) ---------- */
  // ths is THE BIG 1 — popup tht opens when u click any Study Spot/Dining
  // card. Photos, hours, menu, comments, star rating, all of it lives here.
  const allSpots = [...studySpots, ...diningSpots];
  let activeSpot = null;

  function openSpotDetail(id){
    activeSpot = allSpots.find(s => s.id === id);
    renderSpotModal();
    document.getElementById('spotModalOverlay').classList.add('show');
  }
  function closeSpotDetail(){
    document.getElementById('spotModalOverlay').classList.remove('show');
  }

  function getSpotPhotos(s){
    if(!s.photos){
      s.photos = [];
      const reals = s.realPhotos || (s.realPhoto ? [s.realPhoto] : []);
      reals.forEach(src => s.photos.push({ type:'image', src }));
      (s.photoHues || []).forEach(hue => s.photos.push({ type:'hue', value:hue }));
    }
    if(!s.photoComments) s.photoComments = {};
    return s.photos;
  }

  function renderSpotModal(){
    const s = activeSpot;
    const photos = getSpotPhotos(s);
    const galleryItems = photos.map((p, i) => {
      if(p.type === 'image'){
        return `<div class="gallery-thumb" style="padding:0;" onclick="openPhotoLightbox(${i})" role="button" tabindex="0" aria-label="View photo ${i+1} of ${s.name}" onkeydown="if(event.key==='Enter')openPhotoLightbox(${i})"><img src="${p.src}" alt="${s.name}" style="width:100%;height:100%;object-fit:cover;"></div>`;
      }
      return `<div class="gallery-thumb" style="background:linear-gradient(135deg, ${p.value}, ${p.value}cc);" onclick="openPhotoLightbox(${i})" role="button" tabindex="0" aria-label="View photo ${i+1}" onkeydown="if(event.key==='Enter')openPhotoLightbox(${i})"><span class="gallery-label mono">Photo ${i+1}</span></div>`;
    }).join('');

    const ratingCount = s.ratingCount || 10;
    const userStarsGiven = userRatings[s.id] || 0;
    const isDiningSpot = diningSpots.includes(s);
    const busy = computeBusyLevel(isDiningSpot);
    const saved = !!savedSpots[s.id];

    document.getElementById('spotModalBody').innerHTML = `
      <div class="spot-modal-head">
        <div>
          <span class="ref mono" style="color:var(--gray);">REF/${s.ref}</span>
          <h2 style="font-size:22px;margin:4px 0 6px;">${s.name}</h2>
          <div class="stars">${starString(Math.round(s.stars))}</div>
          <div class="rate-row mono">
            ${[1,2,3,4,5].map(n => `<span class="rate-star ${n <= userStarsGiven ? 'active' : ''}" onclick="rateSpot('${s.id}', ${n})" role="button" tabindex="0" aria-label="Rate ${n} star${n > 1 ? 's' : ''}" onkeydown="if(event.key==='Enter')rateSpot('${s.id}', ${n})">★</span>`).join('')}
            <span class="rate-label">${userStarsGiven ? 'you rated this ' + userStarsGiven : 'rate this spot'}</span>
          </div>
          <div class="busy-row" style="margin-top:10px;max-width:220px;">
            <div class="busy-bar"><div class="busy-fill busy-${busy.level}" style="width:${busy.fill};"></div></div>
            <span class="busy-label">${busy.label}</span>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:10px;">
          <button class="modal-close" onclick="closeSpotDetail()" aria-label="Close">✕</button>
          <button class="save-btn-icon" style="position:static;background:${saved ? 'var(--garnet)' : 'var(--paper)'};color:${saved ? '#fff' : 'var(--garnet)'};" onclick="toggleSaveSpot('${s.id}', event); renderSpotModal();" title="Save this spot">${saved ? '★' : '☆'}</button>
        </div>
      </div>

      <div class="gallery-row" id="galleryRow">${galleryItems}</div>
      <div class="upload-row">
        <input type="file" id="spotPhotoInput" accept="image/*" style="display:none" onchange="handleSpotPhoto(event)">
        <button class="upload-btn" onclick="document.getElementById('spotPhotoInput').click()">+ Add your photo</button>
        <span class="mod-note mono">No inappropriate photos — violators will be reported and reviewed.</span>
      </div>

      ${s.hours ? `<div class="hours-block"><span class="requests-head" style="margin-bottom:6px;display:block;">§ HOURS</span><p class="mono" style="font-size:12.5px;color:var(--gray);white-space:pre-line;">${s.hours}</p></div>` : ''}

      ${s.menu ? `<div class="menu-block"><span class="requests-head" style="margin-bottom:8px;display:block;">§ MENU HIGHLIGHTS</span>
        <div class="menu-list">
          ${s.menu.map(item => `<div class="menu-item"><span>${item.item}</span><span class="menu-price mono">${item.price}</span></div>`).join('')}
        </div>
      </div>` : ''}

      <div class="video-placeholder">
        <div class="video-play">▶</div>
        <span class="mono" style="font-size:11.5px;color:var(--gray);">Video walkthrough — community uploads coming soon</span>
      </div>

      <div class="spot-comments">
        <div class="requests-head">§ COMMENTS (${s.comments.length})</div>
        <div id="spotCommentList">${renderSpotComments(s)}</div>
        <div class="comment-add" style="margin-top:10px;">
          <input type="text" id="spotCommentInput" placeholder="Leave a comment...">
          <input type="file" id="spotCommentPhotoInput" accept="image/*" style="display:none" onchange="handleCommentPhoto(event)">
          <button onclick="document.getElementById('spotCommentPhotoInput').click()" title="Attach photo">📎</button>
          <button onclick="addSpotComment()">Send</button>
        </div>
        <div id="commentPhotoPreview"></div>
      </div>
    `;
  }

  /* ---------- RATING ---------- */
  // my hacky-but-honest star rating math: I pretend evry spot already has ~10 ratings,
  // then blend ur new 1 into that average so # moves believable amount instead
  // of jumping wildly. Once theres a real database whole function goes away  u'd
  // jst average real rows in table
  const userRatings = {};
  function rateSpot(id, stars){
    const s = allSpots.find(sp => sp.id === id);
    const count = s.ratingCount || 10;
    const previousUserRating = userRatings[id];
    let totalPoints = s.stars * count;
    if(previousUserRating){
      totalPoints = totalPoints - previousUserRating + stars;
    } else {
      totalPoints = totalPoints + stars;
      s.ratingCount = count + 1;
    }
    s.stars = totalPoints / s.ratingCount;
    userRatings[id] = stars;
    renderSpotModal();
    renderStudyGrid();
    renderDiningGrid();
  }

  /* ---------- PHOTO LIGHTBOX ---------- */
  // click any photo, it opens fullsize w/ ITS OWN comment thread sep. from
  // spots general comments. Small thing, but I liked tht comment abt specific photo
  // doesnt get buried in general discussion
  let activePhotoIndex = null;
  function openPhotoLightbox(index){
    activePhotoIndex = index;
    renderPhotoLightbox();
    document.getElementById('photoLightboxOverlay').classList.add('show');
  }
  function closePhotoLightbox(){
    document.getElementById('photoLightboxOverlay').classList.remove('show');
  }
  function renderPhotoLightbox(){
    const s = activeSpot;
    const photos = getSpotPhotos(s);
    const p = photos[activePhotoIndex];
    const photoHtml = p.type === 'image'
      ? `<img src="${p.src}" alt="${s.name}" style="width:100%;border-radius:8px;">`
      : `<div style="width:100%;aspect-ratio:4/3;background:linear-gradient(135deg, ${p.value}, ${p.value}cc);border-radius:8px;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.85);font-family:'IBM Plex Mono',monospace;">Photo ${activePhotoIndex + 1}</div>`;
    const photoComments = s.photoComments[activePhotoIndex] || [];
    document.getElementById('photoLightboxBody').innerHTML = `
      <div class="spot-modal-head">
        <span class="ref mono" style="color:var(--gray);">${s.name} — Photo ${activePhotoIndex + 1}</span>
        <button class="modal-close" onclick="closePhotoLightbox()" aria-label="Close">✕</button>
      </div>
      ${photoHtml}
      <div class="spot-comments" style="margin-top:16px;">
        <div class="requests-head">§ COMMENTS ON THIS PHOTO (${photoComments.length})</div>
        <div id="photoCommentList">${renderPhotoComments(photoComments)}</div>
        <div class="comment-add" style="margin-top:10px;">
          <input type="text" id="photoCommentInput" placeholder="Comment on this photo...">
          <button onclick="addPhotoComment()">Send</button>
        </div>
      </div>
    `;
  }
  function renderPhotoComments(list){
    if(list.length === 0) return '<div class="wall-empty" style="margin-top:0;">No comments on this photo yet.</div>';
    return list.map(c => `
      <div class="comment">
        <strong>@${c.user}:</strong> ${escapeHTML(c.text)}
        <button class="report-link" onclick="openReportModal('@${c.user}')">Report</button>
      </div>
    `).join('');
  }
  function addPhotoComment(){
    const input = document.getElementById('photoCommentInput');
    const text = input.value.trim();
    if(!text) return;
    if(isFlaggedText(text)){
      alert('That comment was blocked by the content filter. Please rephrase — no slurs, hate speech, or inappropriate content.');
      return;
    }
    const s = activeSpot;
    if(!s.photoComments[activePhotoIndex]) s.photoComments[activePhotoIndex] = [];
    s.photoComments[activePhotoIndex].push({ user:'you', text });
    input.value = '';
    document.getElementById('photoCommentList').innerHTML = renderPhotoComments(s.photoComments[activePhotoIndex]);
  }

  function renderSpotComments(s){
    if(s.comments.length === 0) return '<div class="wall-empty" style="margin-top:0;">No comments yet — be the first.</div>';
    return s.comments.map(c => `
      <div class="comment">
        <strong>@${c.user}:</strong> ${escapeHTML(c.text)}
        ${c.photo ? `<div class="comment-photo"><img src="${c.photo}" alt="attached photo"></div>` : ''}
        <button class="report-link" onclick="openReportModal('@${c.user}')">Report</button>
      </div>
    `).join('');
  }

  let pendingCommentPhoto = null;
  function handleCommentPhoto(e){
    const file = e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      pendingCommentPhoto = ev.target.result;
      document.getElementById('commentPhotoPreview').innerHTML = `<div class="mono" style="font-size:11px;color:#4A0007;margin-top:6px;">✓ Photo attached — will post with your comment</div>`;
    };
    reader.readAsDataURL(file);
  }

  function addSpotComment(){
    const input = document.getElementById('spotCommentInput');
    const text = input.value.trim();
    if(!text) return;
    if(isFlaggedText(text)){
      alert('That comment was blocked by the content filter. Please rephrase — no slurs, hate speech, or inappropriate content.');
      return;
    }
    activeSpot.comments.push({ user:'you', text, photo: pendingCommentPhoto });
    pendingCommentPhoto = null;
    input.value = '';
    document.getElementById('commentPhotoPreview').innerHTML = '';
    document.getElementById('spotCommentList').innerHTML = renderSpotComments(activeSpot);
  }

  function handleSpotPhoto(e){
    const file = e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      getSpotPhotos(activeSpot).push({ type:'image', src: ev.target.result });
      renderSpotModal();
    };
    reader.readAsDataURL(file);
  }

  /* ---------- REPORT SYSTEM ---------- */
  // 1 report modal, reused literally everywhere (comments, users, photos) instead of
  // building sep. 1 4 each. jst pass in what ur reporting/it handles
  // rest. Ties into whole strike-ladder system on Guidelines page.
  let reportTarget = '';
  let reportScreenshot = null;
  function openReportModal(target){
    reportTarget = target;
    reportScreenshot = null;
    document.getElementById('reportTargetName').textContent = target;
    document.getElementById('reportReason').value = '';
    document.getElementById('reportScreenshotPreview').innerHTML = '';
    document.getElementById('reportConfirm').classList.remove('show');
    document.getElementById('reportModalOverlay').classList.add('show');
  }
  function closeReportModal(){
    document.getElementById('reportModalOverlay').classList.remove('show');
  }
  function handleReportScreenshot(e){
    const file = e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      reportScreenshot = ev.target.result;
      document.getElementById('reportScreenshotPreview').innerHTML = `<img src="${ev.target.result}" alt="screenshot" style="max-width:100%;border:1px solid var(--line);margin-top:8px;">`;
    };
    reader.readAsDataURL(file);
  }
  function submitReport(){
    const reason = document.getElementById('reportReason').value.trim();
    if(!reason){ return; }
    document.getElementById('reportConfirm').classList.add('show');
    setTimeout(closeReportModal, 1800);
  }



  /* ---------- PROFILE ---------- */
  // profile page — edit ur name/bio/photo, & further down, everything uve done on
  // app (saved spots, RSVP'd events, your posts) pulled into 1 spot instead of making
  // ppl hunt across 5 different tabs 2 see their stuff
  function handlePhoto(e){
    const file = e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      document.getElementById('avatarBig').innerHTML = `<img src="${ev.target.result}" alt="Profile photo">`;
    };
    reader.readAsDataURL(file);
  }
  function saveProfile(){
    const note = document.getElementById('saveNote');
    note.classList.add('show');
    setTimeout(() => note.classList.remove('show'), 2500);
  }

  /* ---------- GROUPS (GroupMe-style) ---------- */
  // this is my "why use GroupMe when it could jst be built in" pitch, essentially. Groups
  // live as object keyed via ID (not array) purely so I can grab specific groups
  // messages instantly instead of looping thru 2 find it
  const groups = {
    preston3: { name:'Preston 3rd Floor', meta:'42 members · Dorm', messages:[
      { user:'RA Maya', text:'Floor meeting moved to 7pm tonight in the lounge!' },
      { user:'devon', text:'is pizza still happening' },
      { user:'RA Maya', text:'yes, dominos is ordered' },
    ]},
    csclub: { name:'CS Club', meta:'118 members · Club', messages:[
      { user:'president_j', text:'Hackathon signups close Friday, link in bio' },
      { user:'you', text:'is it teams of 4 or open?' },
      { user:'president_j', text:'up to 4, solo is fine too' },
    ]},
    ravolunteer: { name:'RA Team — Greene St.', meta:'9 members · Staff', messages:[
      { user:'coordinator', text:'Duty schedule for next week is posted' },
      { user:'you', text:'got it, thanks' },
    ]},
    csce240: { name:'CSCE 240 Study Group', meta:'15 members · Class', messages:[
      { user:'jordan', text:'anyone understand recursion problem 3' },
      { user:'you', text:'i can walk through it tonight around 8' },
    ]},
  };
  let activeGroup = 'preston3';

  function renderGroupList(){
    document.getElementById('groupList').innerHTML = Object.entries(groups).map(([key, g]) => `
      <div class="group-item ${key === activeGroup ? 'active' : ''}" onclick="selectGroup('${key}')">
        <div class="group-name">${escapeHTML(g.name)}</div>
        <div class="group-meta">${escapeHTML(g.meta)}</div>
      </div>
    `).join('');
  }

  function selectGroup(key){
    activeGroup = key;
    renderGroupList();
    renderGroupChat();
  }

  function renderGroupChat(){
    const g = groups[activeGroup];
    document.getElementById('groupChat').innerHTML = `
      <div class="chat-header"><span class="live-dot"></span>${escapeHTML(g.name)}</div>
      <div class="chat-messages" id="chatMessages">
        ${g.messages.map(m => `
          <div class="chat-msg ${m.user === 'you' ? 'me' : ''}">
            ${m.user !== 'you' ? `<div class="chat-sender">${m.user}</div>` : ''}
            <div class="chat-bubble">${escapeHTML(m.text)}</div>
          </div>
        `).join('')}
      </div>
      <div class="chat-input-row">
        <input type="text" id="groupChatInput" placeholder="Message ${escapeHTML(g.name)}...">
        <button onclick="sendGroupMessage()">Send</button>
      </div>
    `;
    const box = document.getElementById('chatMessages');
    box.scrollTop = box.scrollHeight;
  }

  function sendGroupMessage(){
    const input = document.getElementById('groupChatInput');
    const text = input.value.trim();
    if(!text) return;
    if(isFlaggedText(text)){
      alert('That message was blocked by the content filter. Please rephrase — no slurs, hate speech, or inappropriate content.');
      return;
    }
    groups[activeGroup].messages.push({ user:'you', text });
    input.value = '';
    renderGroupChat();
  }

  function openCreateGroupModal(){
    document.getElementById('newGroupName').value = '';
    document.getElementById('newGroupDesc').value = '';
    document.getElementById('createGroupError').style.display = 'none';
    document.getElementById('createGroupModalOverlay').classList.add('show');
  }
  function closeCreateGroupModal(){
    document.getElementById('createGroupModalOverlay').classList.remove('show');
  }
  function submitCreateGroup(){
    const name = document.getElementById('newGroupName').value.trim();
    const type = document.getElementById('newGroupType').value;
    const desc = document.getElementById('newGroupDesc').value.trim();
    const errorEl = document.getElementById('createGroupError');

    if(!name){
      errorEl.textContent = 'Give your group a name.';
      errorEl.style.display = 'block';
      return;
    }
    if(isFlaggedText(name) || isFlaggedText(desc)){
      errorEl.textContent = 'That name or description was blocked by the content filter. No slurs, hate speech, or inappropriate content in group names.';
      errorEl.style.display = 'block';
      return;
    }

    const key = 'g' + Date.now();
    groups[key] = {
      name: name,
      meta: `1 member · ${type}`,
      messages: desc ? [{ user:'you', text: desc }] : [],
    };
    closeCreateGroupModal();
    selectGroup(key);
  }

  /* ---------- TRUST & SAFETY DEMO ----------
     real talk: this is a DEMO; not real moderation. its jst a JS array
     sitting in file anyone can open/read (or copy the list from and
     dodge). a real version needs to run server-side using actual
     moderation service not word list I typed by hand--hand-maintained
     lists get stale fast/people get around them in abt 5 mins.
     I did however put REAL slurs in here (racial, homophobic/transphobic, etc.)
     plus some normalization to catch spacing/leetspeak tricks, cuz a
     filter demo tht only blocks fake placeholder words doesnt prove
     anything works. */
  const flaggedTerms = [
    'nigger','nigga','chink','gook','spic','wetback','beaner','coon','kike',
    'towelhead','raghead','faggot','fag','tranny','dyke','retard','slut','whore',
    'sex','nsfw','nude','porn',
  ];

  function normalizeForFilter(raw){
    return raw
      .toLowerCase()
      .replace(/[0@]/g, 'o')
      .replace(/[1!|]/g, 'i')
      .replace(/[3€]/g, 'e')
      .replace(/[4]/g, 'a')
      .replace(/[5$]/g, 's')
      .replace(/[7]/g, 't')
      .replace(/[^a-z]/g, '')
      .replace(/(.)\1{2,}/g, '$1');
  }

  function isFlaggedText(raw){
    if(!raw) return false;
    const normalized = normalizeForFilter(raw);
    return flaggedTerms.some(w => normalized.includes(w));
  }

  function testFlag(){
    const input = document.getElementById('demoFlagInput');
    const raw = input.value.trim();
    const result = document.getElementById('flagResult');
    if(!raw){ return; }
    const normalized = normalizeForFilter(raw);
    const hit = flaggedTerms.some(w => normalized.includes(w));
    if(hit){
      result.innerHTML = `<div class="flag-result-box flagged">⚠ This would be flagged and removed. This is warning 1 of 3 before a 6-hour suspension.</div>`;
    } else {
      result.innerHTML = `<div class="flag-result-box clean">✓ Clean — this would post normally.</div>`;
    }
  }


  /* ---------- MESSAGES (DMs) ---------- */
  // same idea as Groups but 4 1:1 DMs instead of group chats--Copy-pasted a lot of
  // logic honestly, jst swapped "group" 4 "contact"
  const dms = {
    jess: { name:'Jess Reyes', handle:'@junior_jess', online:true, messages:[
      { user:'jess', text:'hey are you going to the CS club meeting thursday?' },
      { user:'you', text:'yeah planning on it, you?' },
      { user:'jess', text:'same, see you there' },
    ]},
    sam: { name:'Sam Patel', handle:'@sophomore_sam', online:false, messages:[
      { user:'sam', text:'thanks for the parking tip, saved me 15 minutes' },
    ]},
    maya: { name:'Maya Oduya', handle:'@carolina_eats', online:true, messages:[
      { user:'you', text:'is the grain bowl at green quad still good' },
      { user:'maya', text:'yes still solid, get there before noon though' },
    ]},
  };
  let activeDm = 'jess';

  function renderDmList(){
    document.getElementById('dmList').innerHTML = Object.entries(dms).map(([key, d]) => `
      <div class="group-item ${key === activeDm ? 'active' : ''}" onclick="selectDm('${key}')">
        <div class="group-name">${d.name} ${d.online ? '<span class="online-dot"></span>' : ''}</div>
        <div class="group-meta">${d.handle}</div>
      </div>
    `).join('');
  }

  function selectDm(key){
    activeDm = key;
    renderDmList();
    renderDmChat();
  }

  function renderDmChat(){
    const d = dms[activeDm];
    document.getElementById('dmChat').innerHTML = `
      <div class="chat-header">${d.name} ${d.online ? '<span class="online-dot"></span><span class="mono" style="font-size:10.5px;color:var(--gray);font-weight:400;">online</span>' : ''}</div>
      <div class="chat-messages" id="dmMessages">
        ${d.messages.map(m => `
          <div class="chat-msg ${m.user === 'you' ? 'me' : ''}">
            ${m.user !== 'you' ? `<div class="chat-sender">${d.name}</div>` : ''}
            <div class="chat-bubble">${escapeHTML(m.text)}</div>
          </div>
        `).join('')}
      </div>
      <div class="chat-input-row">
        <input type="text" id="dmInput" placeholder="Message ${d.name}...">
        <button onclick="sendDm()">Send</button>
      </div>
    `;
    const box = document.getElementById('dmMessages');
    box.scrollTop = box.scrollHeight;
  }

  function sendDm(){
    const input = document.getElementById('dmInput');
    const text = input.value.trim();
    if(!text) return;
    if(isFlaggedText(text)){
      alert('That message was blocked by the content filter. Please rephrase — no slurs, hate speech, or inappropriate content.');
      return;
    }
    dms[activeDm].messages.push({ user:'you', text });
    input.value = '';
    renderDmChat();
  }

  renderGroupList();
  renderGroupChat();
  renderDmList();
  renderDmChat();

  renderPosts();
  renderEvents();
  renderMyEvents();
  renderStudyGrid();
  renderDiningGrid();
  renderPeople();
  renderRequests();
  renderProfileWall();
  updateSavedUI();

  function setMapView(view){
    const illustrated = document.getElementById('illustratedMap');
    const satellite = document.getElementById('satelliteMap');
    const btnI = document.getElementById('btnIllustrated');
    const btnS = document.getElementById('btnSatellite');
    if(view === 'illustrated'){
      illustrated.style.display = 'block'; satellite.style.display = 'none';
      btnI.classList.add('active'); btnS.classList.remove('active');
    } else {
      illustrated.style.display = 'none'; satellite.style.display = 'block';
      btnS.classList.add('active'); btnI.classList.remove('active');
    }
  }

  /* ---------- INTRO SPLASH ---------- */
  // merely 4 vibes; fake terminal boot-up animation before u see actual app
  // does absolutely nothing functional, just thought it was fun way 2 open given whole
  // comp-sci-meets-legal-brief aesthetic I was going 4
  (function(){
    const intro = document.getElementById('intro');
    const log = document.getElementById('bootLog');
    const reveal = document.getElementById('brandReveal');
    const lines = [
      '$ connecting to campus network',
      '$ loading map, feed, people ... <span class="ok">ok</span>',
      '$ syncing student data ... <span class="ok">ok</span>',
    ];
    let delay = 150;
    lines.forEach((text, i) => {
      setTimeout(() => {
        const d = document.createElement('div');
        d.innerHTML = text;
        log.appendChild(d);
      }, delay + i * 420);
    });
    setTimeout(() => { reveal.classList.add('show'); }, delay + lines.length * 420 + 200);

    function finishIntro(){
      intro.classList.add('hide');
      document.body.classList.remove('intro-active');
    }
    const autoTimer = setTimeout(finishIntro, delay + lines.length * 420 + 1900);
    intro.addEventListener('click', () => { clearTimeout(autoTimer); finishIntro(); });
  })();

  function updateProgress(){
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    const bar = document.getElementById('progressBar');
    if(bar) bar.style.width = (isNaN(scrolled) ? 0 : scrolled) + '%';
  }
  window.addEventListener('scroll', updateProgress);
  updateProgress();

  /* ---------- press Escape to close whatever modal is open ----------
     small thing but it bugged me that keyboard-only users had no way to
     back out of a modal without a mouse. this fixes that for all of them
     at once instead of adding it to every single modal individually. */
  document.addEventListener('keydown', (e) => {
    if(e.key !== 'Escape') return;
    document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
  });

  /* ---------- DARK MODE ---------- */
  // the overall whole payoff of using CSS variables 4 LITERALLY EVERY color in file: dark mode
  // is jst redefining those variables under 1 .dark-mode class instead of writing a whole
  // 2nd stylesheet. Past-me being lazy w/ variables saved present-me a lot of pain here lol
  function toggleDarkMode(){
    document.body.classList.toggle('dark-mode');
    const btn = document.getElementById('darkModeBtn');
    btn.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
  }

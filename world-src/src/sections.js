// Portfolio content + where each display sits in the world, grouped into 3 worlds.
// Positions are [x, z] on the ground plane.

export const WORLDS = {
  cyber: { color: 0x2f6bff, name: '🛡 Cybersecurity', center: [-70, -46] },
  cine:  { color: 0xe8903a, name: '🎬 Cinematic',     center: [74, -52] },
  drone: { color: 0x37c88a, name: '🚁 Drones & Beyond', center: [62, 44] },
};

export const SECTIONS = {
  intro: { t: 'About Roman', tag: 'Who I am', color: '#19b6c9', world: null, pos: [0, 48], html:
    '<p>I\'m <b>Yogendra (Roman) Khadka</b> — I just finished a <b>B.S. in Computer Science &amp; Information Security</b> at CUNY John Jay (Dec 2026), heading into security operations: triaging alerts, reading logs, analyzing phishing, and writing up what happened in plain language.</p>'+
    '<p>I hold CompTIA Security+, the Google Cybersecurity Certificate and the AMD ROCm Certified Associate credential, and I run a home SOC lab. Away from the terminal I\'m a filmmaker and an FPV drone pilot — so this site is split into three worlds.</p>'+
    '<div class="tags"><span class="t">SOC ops</span><span class="t">GRC / NIST</span><span class="t">Digital forensics</span><span class="t">Filmmaking</span><span class="t">FPV</span></div>' },

  cyber_dss: { t: 'DSS Internship', tag: 'Cybersecurity · Experience', color: '#2f6bff', world: 'cyber', pos: [-58, -36], html:
    '<div class="item2"><b>Cybersecurity &amp; GRC Analyst Intern</b><span class="s">NYC Dept. of Social Services · Jun–Aug 2025</span></div>'+
    '<p>Worked across a 15,000+ employee agency on governance, risk &amp; compliance and security operations:</p>'+
    '<div class="item2"><b>SIEM &amp; monitoring</b><span class="s">Triaged Splunk dashboards and analyzed security- and training-related data (simulated data shown in-world).</span></div>'+
    '<div class="item2"><b>GRC &amp; compliance</b><span class="s">NIST CSF / 800-53 assessments, control tracking, employee security-training analytics.</span></div>'+
    '<div class="item2"><b>Awareness training</b><span class="s">Orientation, phishing &amp; repeat-clicker training, smishing and suspicious-message reporting.</span></div>'+
    '<div class="item2"><b>AI knowledge management</b><span class="s">Integrated an internal LLM (AnythingLLM) into GRC workflows; tracked work in Azure DevOps.</span></div>'+
    '<h3>Earlier roles</h3>'+
    '<div class="item2"><b>Student IT Technician</b><span class="s">Norwich University ITS · 2022 — cut incidents ~30% across 500+ endpoints.</span></div>'+
    '<div class="item2"><b>UI Designer</b><span class="s">Vine Software Innovation · Nepal · 2020 — websites, apps, logos (Figma, Illustrator, Photoshop).</span></div>' },

  cyber_lab: { t: 'Home SOC Lab', tag: 'Cybersecurity · Lab', color: '#2f6bff', world: 'cyber', pos: [-88, -40], html:
    '<p>A self-built detection playground on my own hardware.</p>'+
    '<div class="item2"><b>Server &amp; virtualization</b><span class="s">Ubuntu home server, VirtualBox VMs, personal storage &amp; media streaming.</span></div>'+
    '<div class="item2"><b>Honeypot &amp; monitoring</b><span class="s">Cowrie SSH honeypot, Pi-hole, ntopng, Grafana — live attacker data for detection practice.</span></div>'+
    '<div class="item2"><b>Practice</b><span class="s">Mapping activity to MITRE ATT&amp;CK and tuning alerts on real traffic.</span></div>'+
    '<div class="tags"><span class="t">Linux</span><span class="t">Cowrie</span><span class="t">Grafana</span><span class="t">MITRE ATT&amp;CK</span></div>' },

  cyber_projects: { t: 'Security Projects', tag: 'Cybersecurity · Builds', color: '#2f6bff', world: 'cyber', pos: [-58, -62], html:
    '<div class="item2"><b><a href="https://github.com/Romankdk/secure-share" target="_blank" rel="noopener">secure-share ↗</a></b> <span class="state on">Finished</span><span class="s">End-to-end encrypted, self-destructing file sharing — AES-256-GCM in the browser; server stores only ciphertext.</span></div>'+
    '<div class="item2"><b><a href="https://github.com/Romankdk/home-soc-lab" target="_blank" rel="noopener">home-soc-lab ↗</a></b><span class="s">Infra &amp; configs behind the SOC lab.</span></div>'+
    '<div class="item2"><b><a href="https://github.com/Romankdk/logwatch" target="_blank" rel="noopener">logwatch ↗</a></b><span class="s">Log-based intrusion detector: brute-force, break-ins, web attacks, port scans.</span></div>'+
    '<div class="item2"><b><a href="https://github.com/Romankdk/port-scanner" target="_blank" rel="noopener">port-scanner ↗</a></b><span class="s">Network scanner — services, TLS checks, change tracking, HTML reports.</span></div>'+
    '<div class="item2"><b><a href="https://github.com/Romankdk/phishing-email-analyzer" target="_blank" rel="noopener">phishing-email-analyzer ↗</a></b><span class="s">Scores emails for phishing risk: spoofed senders, lookalike domains, bad URLs.</span></div>'+
    '<p style="margin-top:12px"><a href="https://github.com/Romankdk" target="_blank" rel="noopener">More on GitHub →</a></p>' },

  cyber_certs: { t: 'Certifications', tag: 'Cybersecurity · Credentials', color: '#2f6bff', world: 'cyber', pos: [-92, -58], html:
    '<div class="item2"><b>CompTIA Security+</b> <span class="state on">Earned</span></div>'+
    '<div class="item2"><b>Google Cybersecurity Professional Certificate</b> <span class="state on">Earned</span></div>'+
    '<div class="item2"><b>AMD ROCm Certified Associate</b> <span class="state on">Earned</span><span class="s">AMD · Credly</span></div>'+
    '<div class="item2"><b>Cisco Introduction to Cybersecurity</b> <span class="state on">Earned</span></div>'+
    '<div class="item2"><b>Cisco Ethical Hacker</b> <span class="state ip">In progress</span></div>'+
    '<h3>LinkedIn Learning</h3><p style="font-size:.86rem">Cybersecurity Foundations · Cybersecurity at Work · Advanced Intrusion Detection for SOC Analysts · Ethical Hacking: Wireless Networks · OT Cybersecurity Essentials · Practical GitHub Actions</p>'+
    '<p><a href="/index.html#certifications">See the full certificate gallery →</a></p>' },

  cine_work: { t: 'Filmmaking', tag: 'Cinematic · Craft', color: '#e8903a', world: 'cine', pos: [64, -42], html:
    '<p>I shoot and edit — cinematography, lighting and shot planning. I like building a look on a set: motivated practical lights, controlled contrast, and a camera move that earns its place.</p>'+
    '<div class="item2"><b>What I do</b><span class="s">Short films, music-video sets, photography, shot/story planning.</span></div>'+
    '<div class="item2"><b>Tools</b><span class="s">Camera + interchangeable lenses, gimbals, light stands &amp; softboxes; dedicated editing workspace.</span></div>'+
    '<div class="note">Reel and stills go here — send me the links or files and I\'ll wire them in.</div>' },

  cine_gallery: { t: 'Showreel & Stills', tag: 'Cinematic · Gallery', color: '#e8903a', world: 'cine', pos: [86, -60], html:
    '<p>A gallery of film stills and photography lives on the screen in this world.</p>'+
    '<div class="note">Placeholder — add image files and video links (YouTube/Vimeo) and this becomes a real gallery, without baking every clip into the 3D scene.</div>'+
    '<div class="tags"><span class="t">Photography</span><span class="t">Film stills</span><span class="t">Music video</span></div>' },

  drone_build: { t: 'FPV Drones', tag: 'Drones · Build', color: '#37c88a', world: 'drone', pos: [54, 36], html:
    '<p>I fly and build FPV drones — custom frames, motors, props, and the goggles-and-controller setup.</p>'+
    '<div class="item2"><b>Workbench</b><span class="s">Frames, motors, props, tools; batteries, chargers and storage.</span></div>'+
    '<div class="item2"><b>Flying</b><span class="s">FPV piloting and freestyle / exploration.</span></div>'+
    '<div class="note">Build specs and flight footage go here — send me the details and links and I\'ll add them (I won\'t make up specs).</div>' },

  drone_tech: { t: 'Tech & Beyond', tag: 'Drones · Lab', color: '#37c88a', world: 'drone', pos: [84, 52], html:
    '<p>The rest of the workshop: a tinkering corner for personal tech projects and experiments.</p>'+
    '<div class="item2"><b>Home lab &amp; tech</b><span class="s">Hardware, networking and automation experiments (ties into the SOC lab).</span></div>'+
    '<div class="item2"><b>Other interests</b><span class="s">A small collection of creative side-projects.</span></div>' },

  contact: { t: 'Contact', tag: 'Reach me', color: '#5390d9', world: null, pos: [-54, 52], html:
    '<p>Open to entry-level SOC / security analyst roles. Email is fastest.</p>'+
    '<div class="item2"><b><a href="mailto:khadkaroman200@gmail.com">khadkaroman200@gmail.com</a></b><span class="s">Email</span></div>'+
    '<div class="item2"><b><a href="https://www.linkedin.com/in/roman-khadka1/" target="_blank" rel="noopener">linkedin.com/in/roman-khadka1</a></b><span class="s">LinkedIn</span></div>'+
    '<div class="item2"><b><a href="https://github.com/Romankdk" target="_blank" rel="noopener">github.com/Romankdk</a></b><span class="s">GitHub</span></div>'+
    '<div class="item2"><b><a href="/Yogendra_Khadka_Resume.pdf" target="_blank" rel="noopener">Résumé (PDF)</a></b><span class="s">One page</span></div>' },
};

export const ZONE_ORDER = ['intro','cyber_dss','cyber_lab','cyber_projects','cyber_certs','cine_work','cine_gallery','drone_build','drone_tech','contact'];

// Drop a real model at world-src/static/drone.glb, run `npm run compress`, then
// set droneGLB:true to swap it in for the procedural FPV quad.
export const ASSETS = { droneGLB: false };

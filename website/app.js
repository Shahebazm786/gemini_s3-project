const $ = (id) => document.getElementById(id);

/* 1. OSI & TCP/IP DATA */
const osiLayers = [
  {
    num: 7,
    name: "Application Layer",
    tcpip: "TCP/IP: Application",
    pdu: "Data",
    header: "HTTP / DNS / SMTP Payload Headers",
    devices: "Proxy, WAF, API Gateway, End Host",
    protocols: "HTTP/3, HTTPS, DNS, DHCP, SSH, SMTP, IMAP, FTP, SNMP",
    summary: "Provides network interfaces directly to end-user software applications, handling service discovery, formatting, and application-level requests."
  },
  {
    num: 6,
    name: "Presentation Layer",
    tcpip: "TCP/IP: Application",
    pdu: "Data",
    header: "TLS Record Header / Content-Encoding",
    devices: "TLS Terminating Load Balancer, End Host",
    protocols: "TLS 1.3 / SSL, UTF-8, ASCII, JSON, JPEG, GZIP, MIME",
    summary: "Translates, serializes, compresses, and encrypts data between application syntax and network-ready byte streams."
  },
  {
    num: 5,
    name: "Session Layer",
    tcpip: "TCP/IP: Application",
    pdu: "Data",
    header: "Session ID / RPC Tokens",
    devices: "Session-aware Firewall, Gateway",
    protocols: "NetBIOS, RPC, PPTP, SOCKS, TLS Session Tickets",
    summary: "Establishes, checkpoints, synchronizes, and gracefully terminates logical dialogs between communicating applications."
  },
  {
    num: 4,
    name: "Transport Layer",
    tcpip: "TCP/IP: Transport",
    pdu: "Segment / Datagram",
    header: "Src Port (16b) + Dst Port (16b) + Seq/Ack/Flags",
    devices: "L4 Load Balancer, Stateful Firewall",
    protocols: "TCP (reliable, ordered), UDP (low-latency), QUIC, SCTP",
    summary: "Provides end-to-end process multiplexing via port numbers, segmentation, flow control (sliding window), and congestion control."
  },
  {
    num: 3,
    name: "Network Layer",
    tcpip: "TCP/IP: Internet",
    pdu: "Packet",
    header: "Src IP + Dst IP + TTL + Protocol + DSCP",
    devices: "Router, L3 Switch, VPN Concentrator",
    protocols: "IPv4, IPv6, ICMP, OSPF, BGP, EIGRP, IPSec, ARP (helper)",
    summary: "Handles logical addressing and best-path packet routing across interconnected autonomous networks."
  },
  {
    num: 2,
    name: "Data Link Layer",
    tcpip: "TCP/IP: Network Access",
    pdu: "Frame",
    header: "Dst MAC + Src MAC + 802.1Q VLAN + FCS (CRC-32)",
    devices: "Managed Switch, Wireless AP, Bridge, NIC",
    protocols: "Ethernet (802.3), Wi-Fi (802.11), VLAN (802.1Q), STP, LACP, PPP",
    summary: "Controls node-to-node frame delivery across a single physical link using hardware MAC addresses and error detection."
  },
  {
    num: 1,
    name: "Physical Layer",
    tcpip: "TCP/IP: Network Access",
    pdu: "Bits",
    header: "Preamble + Start Frame Delimiter (Signals)",
    devices: "Cat6a/Fiber Cabling, SFP Transceiver, Hub, Repeater",
    protocols: "1000BASE-T, 10GBASE-SR Fiber, Wi-Fi RF, DSL, RS-232",
    summary: "Transmits raw binary bits as electrical voltages, optical light pulses, or radio frequency waves over physical media."
  }
];

function renderOsi(selectedNum = 7) {
  const stack = $("osi-stack");
  stack.innerHTML = osiLayers.map((layer) => `
    <button type="button" class="osi-row ${layer.num === selectedNum ? "active" : ""}" data-layer="${layer.num}">
      <span class="osi-num">L${layer.num}</span>
      <div>
        <div class="osi-name">${layer.name}</div>
        <div class="osi-tcpip">${layer.tcpip}</div>
      </div>
      <span class="osi-tcpip">${layer.protocols.split(",")[0]}</span>
      <span class="osi-pdu">${layer.pdu}</span>
    </button>
  `).join("");

  const current = osiLayers.find((l) => l.num === selectedNum) || osiLayers[0];
  $("osi-detail").innerHTML = `
    <div class="card-heading"><span>LAYER ${current.num} INSPECTION</span><span class="badge-blue">PDU: ${current.pdu.toUpperCase()}</span></div>
    <h3>L${current.num} · ${current.name}</h3>
    <p class="detail-desc">${current.summary}</p>
    <div class="kv-list">
      <div class="kv-item"><span>TCP/IP EQUIVALENT</span><b>${current.tcpip}</b></div>
      <div class="kv-item"><span>ENCAPSULATION HEADER / TRAILER</span><b>${current.header}</b></div>
      <div class="kv-item"><span>CORE PROTOCOLS</span><b>${current.protocols}</b></div>
      <div class="kv-item"><span>KEY NETWORK HARDWARE</span><b>${current.devices}</b></div>
    </div>
  `;

  stack.querySelectorAll(".osi-row").forEach((btn) => {
    btn.addEventListener("click", () => renderOsi(Number(btn.dataset.layer)));
  });
}

/* 2. DNS INTERACTIVE STEP FILTER */
const dnsCaptions = {
  all: "<strong>Full Resolution Path:</strong> ① Client queries Recursive Resolver → ②–③ Resolver queries Root Server for <code>.com</code> TLD → ④–⑤ Resolver queries <code>.com</code> TLD for Authoritative NS → ⑥–⑦ Authoritative NS returns <code>A/AAAA</code> IP record → ⑧ Resolver caches record for <code>TTL</code> seconds and returns IP to client.",
  "1": "<strong>Step 1 &amp; 8 (Stub &amp; Recursive Resolver):</strong> Browser checks local cache and OS <code>hosts</code> file. On a cache miss, it sends a recursive query over UDP/53 (or DoH/DoT) to the configured Recursive Resolver.",
  "3": "<strong>Step 2 &amp; 3 (Root Name Server):</strong> The Recursive Resolver queries one of the 13 Anycast Root clusters (<code>a.root-servers.net</code> – <code>m.root-servers.net</code>), which responds with a referral to the <code>.com</code> TLD name servers.",
  "5": "<strong>Step 4 &amp; 5 (TLD Name Server):</strong> The resolver asks the <code>.com</code> registry server for the domain, receiving the authoritative NS records (e.g. <code>ns-102.awsdns.com</code>).",
  "7": "<strong>Step 6 &amp; 7 (Authoritative Name Server):</strong> The authoritative server holds the actual zone file and returns the <code>A</code>/<code>AAAA</code> IP address with a Time-To-Live (TTL)."
};

document.querySelectorAll("#dns-step-controls .pill-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#dns-step-controls .pill-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const step = btn.dataset.dnsStep;
    $("dns-caption").innerHTML = dnsCaptions[step] || dnsCaptions.all;

    document.querySelectorAll("#dns-svg .dns-flow").forEach((g) => {
      g.style.opacity = step === "all" || g.dataset.group === step ? "1" : "0.18";
    });
  });
});

/* 3. IPv4 CIDR SUBNET CALCULATOR */
function populatePrefixSelect() {
  const select = $("cidr-prefix");
  for (let p = 8; p <= 32; p++) {
    const opt = document.createElement("option");
    opt.value = String(p);
    opt.textContent = `/${p}`;
    if (p === 24) opt.selected = true;
    select.appendChild(opt);
  }
}

function ipToInt(ipStr) {
  const parts = ipStr.trim().split(".");
  if (parts.length !== 4) return null;
  let num = 0;
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    num = (num << 8) | n;
  }
  return num >>> 0;
}

function intToIp(num) {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255
  ].join(".");
}

function updateCidr() {
  const ipVal = $("cidr-ip").value;
  const prefix = Number($("cidr-prefix").value);
  const ipInt = ipToInt(ipVal);

  if (ipInt === null) {
    $("cidr-error").textContent = "Enter a valid IPv4 address (four octets from 0 to 255).";
    return;
  }
  $("cidr-error").textContent = "";

  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  const wildcard = (~mask) >>> 0;
  const network = (ipInt & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const totalHosts = Math.pow(2, 32 - prefix);
  const usableHosts = prefix === 32 ? 1 : prefix === 31 ? 2 : Math.max(0, totalHosts - 2);
  const firstUsable = prefix >= 31 ? network : (network + 1) >>> 0;
  const lastUsable = prefix >= 31 ? broadcast : (broadcast - 1) >>> 0;

  const cells = [
    ["NETWORK ADDRESS", `${intToIp(network)}/${prefix}`],
    ["SUBNET MASK", intToIp(mask)],
    ["BROADCAST ADDRESS", intToIp(broadcast)],
    ["WILDCARD MASK", intToIp(wildcard)],
    ["FIRST USABLE HOST", intToIp(firstUsable)],
    ["LAST USABLE HOST", intToIp(lastUsable)],
    ["USABLE HOSTS", usableHosts.toLocaleString()],
    ["TOTAL IPs IN BLOCK", totalHosts.toLocaleString()]
  ];

  $("cidr-results").innerHTML = cells.map(([label, val]) => `
    <div class="cidr-cell"><span>${label}</span><b>${val}</b></div>
  `).join("");

  const netPct = (prefix / 32) * 100;
  $("bit-bar").innerHTML = `
    <div class="bit-net" style="width:${netPct}%" title="${prefix} Network Bits"></div>
    <div class="bit-host" style="width:${100 - netPct}%" title="${32 - prefix} Host Bits"></div>
  `;
}

/* 4. NETWORK TOPOLOGIES */
const topologies = {
  "spine-leaf": {
    title: "Spine-Leaf (Clos Data Center Fabric)",
    badge: "MODERN CLOUD / DC",
    summary: "Every Leaf switch connects to every Spine switch in a non-blocking bipartite mesh, guaranteeing predictable 2-hop east-west latency and ECMP load balancing.",
    pros: "Deterministic low latency, horizontal scalability, zero STP blocked links",
    cons: "High cable & transceiver count as spine count grows",
    useCase: "AWS/Cloud data centers, Kubernetes clusters, AI GPU fabrics",
    svg: `
      <rect x="115" y="34" width="110" height="44" rx="10" fill="#17243a"/>
      <text x="170" y="61" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">Spine 1</text>
      <rect x="315" y="34" width="110" height="44" rx="10" fill="#17243a"/>
      <text x="370" y="61" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">Spine 2</text>

      <line x1="170" y1="78" x2="90" y2="175" stroke="#477de2" stroke-width="2"/>
      <line x1="170" y1="78" x2="210" y2="175" stroke="#477de2" stroke-width="2"/>
      <line x1="170" y1="78" x2="330" y2="175" stroke="#477de2" stroke-width="2"/>
      <line x1="170" y1="78" x2="450" y2="175" stroke="#477de2" stroke-width="2"/>

      <line x1="370" y1="78" x2="90" y2="175" stroke="#22a978" stroke-width="2"/>
      <line x1="370" y1="78" x2="210" y2="175" stroke="#22a978" stroke-width="2"/>
      <line x1="370" y1="78" x2="330" y2="175" stroke="#22a978" stroke-width="2"/>
      <line x1="370" y1="78" x2="450" y2="175" stroke="#22a978" stroke-width="2"/>

      <rect x="45" y="175" width="90" height="42" rx="9" fill="#eef4ff" stroke="#477de2" stroke-width="1.8"/>
      <text x="90" y="200" text-anchor="middle" fill="#17243a" font-size="11" font-weight="700">Leaf 1</text>
      <rect x="165" y="175" width="90" height="42" rx="9" fill="#eef4ff" stroke="#477de2" stroke-width="1.8"/>
      <text x="210" y="200" text-anchor="middle" fill="#17243a" font-size="11" font-weight="700">Leaf 2</text>
      <rect x="285" y="175" width="90" height="42" rx="9" fill="#eef4ff" stroke="#477de2" stroke-width="1.8"/>
      <text x="330" y="200" text-anchor="middle" fill="#17243a" font-size="11" font-weight="700">Leaf 3</text>
      <rect x="405" y="175" width="90" height="42" rx="9" fill="#eef4ff" stroke="#477de2" stroke-width="1.8"/>
      <text x="450" y="200" text-anchor="middle" fill="#17243a" font-size="11" font-weight="700">Leaf 4</text>

      <text x="270" y="265" text-anchor="middle" fill="#64748b" font-size="11">Every Leaf ↔ Every Spine (ECMP L3 Routing · No Leaf-to-Leaf Links)</text>
    `
  },
  star: {
    title: "Star (Hub-and-Spoke) Topology",
    badge: "ENTERPRISE ACCESS LAN",
    summary: "All end hosts connect via dedicated point-to-point links to a central switch or hub. Failure of one spoke cable isolates only that single device.",
    pros: "Easy to troubleshoot, add/remove nodes without disruption, isolated link faults",
    cons: "Central switch is a single point of failure unless stacked/redundant",
    useCase: "Office LANs, campus floor switches, home Wi-Fi routers",
    svg: `
      <line x1="270" y1="155" x2="270" y2="48" stroke="#477de2" stroke-width="2.2"/>
      <line x1="270" y1="155" x2="410" y2="95" stroke="#477de2" stroke-width="2.2"/>
      <line x1="270" y1="155" x2="410" y2="220" stroke="#477de2" stroke-width="2.2"/>
      <line x1="270" y1="155" x2="270" y2="262" stroke="#477de2" stroke-width="2.2"/>
      <line x1="270" y1="155" x2="130" y2="220" stroke="#477de2" stroke-width="2.2"/>
      <line x1="270" y1="155" x2="130" y2="95" stroke="#477de2" stroke-width="2.2"/>

      <circle cx="270" cy="155" r="42" fill="#17243a"/>
      <text x="270" y="152" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">Central</text>
      <text x="270" y="167" text-anchor="middle" fill="#93c5fd" font-size="10">Switch</text>

      <circle cx="270" cy="48" r="24" fill="#eef4ff" stroke="#477de2" stroke-width="2"/><text x="270" y="52" text-anchor="middle" font-size="10" font-weight="700">PC 1</text>
      <circle cx="410" cy="95" r="24" fill="#eef4ff" stroke="#477de2" stroke-width="2"/><text x="410" y="99" text-anchor="middle" font-size="10" font-weight="700">PC 2</text>
      <circle cx="410" cy="220" r="24" fill="#eef4ff" stroke="#477de2" stroke-width="2"/><text x="410" y="224" text-anchor="middle" font-size="10" font-weight="700">PC 3</text>
      <circle cx="270" cy="262" r="24" fill="#eef4ff" stroke="#477de2" stroke-width="2"/><text x="270" y="266" text-anchor="middle" font-size="10" font-weight="700">PC 4</text>
      <circle cx="130" cy="220" r="24" fill="#eef4ff" stroke="#477de2" stroke-width="2"/><text x="130" y="224" text-anchor="middle" font-size="10" font-weight="700">PC 5</text>
      <circle cx="130" cy="95" r="24" fill="#eef4ff" stroke="#477de2" stroke-width="2"/><text x="130" y="99" text-anchor="middle" font-size="10" font-weight="700">PC 6</text>
    `
  },
  mesh: {
    title: "Full Mesh Topology",
    badge: "HIGH AVAILABILITY",
    summary: "Every node maintains a direct link to every other node: n(n − 1) / 2 total links. Provides maximum fault tolerance and automatic rerouting.",
    pros: "Zero single point of failure, dedicated bandwidth, instant failover",
    cons: "O(n²) link complexity makes large physical meshes expensive",
    useCase: "WAN core backbones, SD-WAN site-to-site VPNs, BGP peering",
    svg: `
      <g stroke="#22a978" stroke-width="1.8">
        <line x1="270" y1="45" x2="415" y2="120"/><line x1="270" y1="45" x2="365" y2="255"/>
        <line x1="270" y1="45" x2="175" y2="255"/><line x1="270" y1="45" x2="125" y2="120"/>
        <line x1="415" y1="120" x2="365" y2="255"/><line x1="415" y1="120" x2="175" y2="255"/>
        <line x1="415" y1="120" x2="125" y2="120"/><line x1="365" y1="255" x2="175" y2="255"/>
        <line x1="365" y1="255" x2="125" y2="120"/><line x1="175" y1="255" x2="125" y2="120"/>
      </g>
      <circle cx="270" cy="45" r="26" fill="#17243a"/><text x="270" y="49" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">Core A</text>
      <circle cx="415" cy="120" r="26" fill="#17243a"/><text x="415" y="124" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">Core B</text>
      <circle cx="365" cy="255" r="26" fill="#17243a"/><text x="365" y="259" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">Core C</text>
      <circle cx="175" cy="255" r="26" fill="#17243a"/><text x="175" y="259" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">Core D</text>
      <circle cx="125" cy="120" r="26" fill="#17243a"/><text x="125" y="124" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">Core E</text>
      <text x="270" y="298" text-anchor="middle" fill="#64748b" font-size="11">5 Nodes = 5(5−1)/2 = 10 Bidirectional Links</text>
    `
  },
  ring: {
    title: "Ring / Dual-Ring Topology",
    badge: "METRO FIBER / SONET",
    summary: "Each node connects to exactly two neighbors forming a closed loop. Dual counter-rotating rings (SONET/SDH, RPR) self-heal on fiber cuts.",
    pros: "Deterministic traversal, dual-ring self-healing protection (<50 ms)",
    cons: "Single-ring break disrupts loop; adding nodes briefly breaks ring",
    useCase: "ISP metro fiber rings, industrial automation (MRP/DLR)",
    svg: `
      <circle cx="270" cy="155" r="95" fill="none" stroke="#7c5ce6" stroke-width="3"/>
      <circle cx="270" cy="155" r="83" fill="none" stroke="#c4b5fd" stroke-width="1.5" stroke-dasharray="5,4"/>
      <circle cx="270" cy="60" r="24" fill="#f5f3ff" stroke="#7c5ce6" stroke-width="2"/><text x="270" y="64" text-anchor="middle" font-size="10" font-weight="700">Node 1</text>
      <circle cx="365" cy="155" r="24" fill="#f5f3ff" stroke="#7c5ce6" stroke-width="2"/><text x="365" y="159" text-anchor="middle" font-size="10" font-weight="700">Node 2</text>
      <circle cx="270" cy="250" r="24" fill="#f5f3ff" stroke="#7c5ce6" stroke-width="2"/><text x="270" y="254" text-anchor="middle" font-size="10" font-weight="700">Node 3</text>
      <circle cx="175" cy="155" r="24" fill="#f5f3ff" stroke="#7c5ce6" stroke-width="2"/><text x="175" y="159" text-anchor="middle" font-size="10" font-weight="700">Node 4</text>
      <text x="270" y="159" text-anchor="middle" fill="#5b21b6" font-size="11" font-weight="700">Dual Ring</text>
    `
  },
  bus: {
    title: "Bus Topology",
    badge: "LEGACY SHARED MEDIUM",
    summary: "All stations share a single half-duplex backbone cable terminated at both ends with impedance-matching resistors to prevent signal reflection.",
    pros: "Minimal cabling for tiny temporary segments",
    cons: "Single collision domain, backbone break downs entire network",
    useCase: "Legacy 10BASE2 coaxial Ethernet, CAN bus in vehicles",
    svg: `
      <rect x="48" y="143" width="18" height="24" rx="4" fill="#e59a24"/>
      <rect x="474" y="143" width="18" height="24" rx="4" fill="#e59a24"/>
      <line x1="66" y1="155" x2="474" y2="155" stroke="#17243a" stroke-width="4"/>

      <line x1="135" y1="155" x2="135" y2="95" stroke="#477de2" stroke-width="2"/>
      <rect x="100" y="58" width="70" height="36" rx="8" fill="#eef4ff" stroke="#477de2" stroke-width="1.8"/>
      <text x="135" y="80" text-anchor="middle" font-size="10" font-weight="700">Host A</text>

      <line x1="270" y1="155" x2="270" y2="215" stroke="#477de2" stroke-width="2"/>
      <rect x="235" y="215" width="70" height="36" rx="8" fill="#eef4ff" stroke="#477de2" stroke-width="1.8"/>
      <text x="270" y="237" text-anchor="middle" font-size="10" font-weight="700">Host B</text>

      <line x1="405" y1="155" x2="405" y2="95" stroke="#477de2" stroke-width="2"/>
      <rect x="370" y="58" width="70" height="36" rx="8" fill="#eef4ff" stroke="#477de2" stroke-width="1.8"/>
      <text x="405" y="80" text-anchor="middle" font-size="10" font-weight="700">Host C</text>

      <text x="270" y="285" text-anchor="middle" fill="#64748b" font-size="11">50Ω Terminators at Both Ends · Shared Collision Domain</text>
    `
  },
  hybrid: {
    title: "Hybrid / 3-Tier Enterprise Campus",
    badge: "CORE · DISTRIBUTION · ACCESS",
    summary: "Combines redundant mesh/ring Core and Distribution layers with Star-connected Access switches for scalable VLAN segmentation and QoS.",
    pros: "Hierarchical fault isolation, modular expansion, policy enforcement",
    cons: "Higher design and configuration complexity",
    useCase: "Universities, corporate headquarters, hospital campuses",
    svg: `
      <rect x="150" y="28" width="95" height="38" rx="9" fill="#17243a"/><text x="197" y="51" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">Core Rtr 1</text>
      <rect x="295" y="28" width="95" height="38" rx="9" fill="#17243a"/><text x="342" y="51" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">Core Rtr 2</text>
      <line x1="245" y1="47" x2="295" y2="47" stroke="#e59a24" stroke-width="2.5"/>

      <rect x="115" y="122" width="105" height="38" rx="9" fill="#eef4ff" stroke="#477de2" stroke-width="1.8"/><text x="167" y="145" text-anchor="middle" font-size="10" font-weight="700">Dist Switch A</text>
      <rect x="320" y="122" width="105" height="38" rx="9" fill="#eef4ff" stroke="#477de2" stroke-width="1.8"/><text x="372" y="145" text-anchor="middle" font-size="10" font-weight="700">Dist Switch B</text>

      <line x1="197" y1="66" x2="167" y2="122" stroke="#477de2" stroke-width="1.8"/>
      <line x1="197" y1="66" x2="372" y2="122" stroke="#477de2" stroke-width="1.8"/>
      <line x1="342" y1="66" x2="167" y2="122" stroke="#477de2" stroke-width="1.8"/>
      <line x1="342" y1="66" x2="372" y2="122" stroke="#477de2" stroke-width="1.8"/>

      <rect x="65" y="220" width="95" height="36" rx="8" fill="#f0fdf8" stroke="#22a978" stroke-width="1.6"/><text x="112" y="242" text-anchor="middle" font-size="10" font-weight="700">Access SW 1</text>
      <rect x="222" y="220" width="95" height="36" rx="8" fill="#f0fdf8" stroke="#22a978" stroke-width="1.6"/><text x="270" y="242" text-anchor="middle" font-size="10" font-weight="700">Access SW 2</text>
      <rect x="380" y="220" width="95" height="36" rx="8" fill="#f0fdf8" stroke="#22a978" stroke-width="1.6"/><text x="427" y="242" text-anchor="middle" font-size="10" font-weight="700">Access SW 3</text>

      <line x1="167" y1="160" x2="112" y2="220" stroke="#22a978" stroke-width="1.6"/>
      <line x1="167" y1="160" x2="270" y2="220" stroke="#22a978" stroke-width="1.6"/>
      <line x1="372" y1="160" x2="270" y2="220" stroke="#22a978" stroke-width="1.6"/>
      <line x1="372" y1="160" x2="427" y2="220" stroke="#22a978" stroke-width="1.6"/>
    `
  }
};

function renderTopology(key = "spine-leaf") {
  const t = topologies[key] || topologies["spine-leaf"];
  $("topo-svg").innerHTML = t.svg;
  $("topo-detail").innerHTML = `
    <div class="card-heading"><span>TOPOLOGY BLUEPRINT</span><span class="badge-green">${t.badge}</span></div>
    <h3>${t.title}</h3>
    <p class="detail-desc">${t.summary}</p>
    <div class="kv-list">
      <div class="kv-item"><span>STRENGTHS</span><b>${t.pros}</b></div>
      <div class="kv-item"><span>TRADE-OFFS</span><b>${t.cons}</b></div>
      <div class="kv-item"><span>TYPICAL DEPLOYMENTS</span><b>${t.useCase}</b></div>
    </div>
  `;
}

document.querySelectorAll("#topo-controls .pill-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#topo-controls .pill-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderTopology(btn.dataset.topo);
  });
});

/* 5. PORTS & PROTOCOLS TABLE */
const portsData = [
  ["20 / 21", "TCP", "FTP", "L7 Application", "Unencrypted file transfer; replace with SFTP (22)"],
  ["22", "TCP", "SSH / SFTP", "L7 Application", "Encrypted remote shell, SCP & SFTP file transfer"],
  ["23", "TCP", "Telnet", "L7 Application", "Cleartext terminal (insecure legacy protocol)"],
  ["25 / 587", "TCP", "SMTP", "L7 Application", "Email relay (25) & authenticated submission (587)"],
  ["53", "UDP / TCP", "DNS", "L7 Application", "Domain resolution (UDP <=512B; TCP zone transfer/DNSSEC)"],
  ["67 / 68", "UDP", "DHCP", "L7 Application", "Dynamic IP lease assignment via DORA broadcast"],
  ["80", "TCP", "HTTP", "L7 Application", "Unencrypted web traffic (S3 website endpoint uses HTTP 80)"],
  ["123", "UDP", "NTP", "L7 Application", "Network clock synchronization (critical for TLS & logs)"],
  ["161 / 162", "UDP", "SNMP", "L7 Application", "Network device monitoring & traps (use SNMPv3)"],
  ["179", "TCP", "BGP", "L4/L7 Control", "Inter-AS Internet path-vector routing protocol"],
  ["443", "TCP / UDP", "HTTPS / QUIC", "L6/L7 Secure", "TLS-encrypted web & HTTP/3 over UDP"],
  ["445", "TCP", "SMB", "L7 Application", "Windows file sharing; block at WAN perimeter"],
  ["500 / 4500", "UDP", "IKEv2 / IPSec", "L3 Security", "Site-to-site & remote-access VPN tunnel negotiation"],
  ["3389", "TCP / UDP", "RDP", "L7 Application", "Remote Desktop; restrict behind VPN or bastion"],
  ["51820", "UDP", "WireGuard", "L3 Security", "Modern high-speed kernel-space cryptographic VPN"]
];

function renderPorts(query = "") {
  const q = query.trim().toLowerCase();
  const filtered = portsData.filter((row) => row.some((cell) => cell.toLowerCase().includes(q)));
  $("ports-tbody").innerHTML = filtered.length
    ? filtered.map(([port, proto, name, layer, desc]) => `
        <tr>
          <td><code>${port}</code></td>
          <td><b>${proto}</b></td>
          <td><b>${name}</b></td>
          <td>${layer}</td>
          <td>${desc}</td>
        </tr>
      `).join("")
    : `<tr><td colspan="5">No matching ports or protocols found.</td></tr>`;
}

$("port-search").addEventListener("input", (e) => renderPorts(e.target.value));
$("cidr-ip").addEventListener("input", updateCidr);
$("cidr-prefix").addEventListener("change", updateCidr);

/* INITIALIZE */
renderOsi(7);
populatePrefixSelect();
updateCidr();
renderTopology("spine-leaf");
renderPorts();

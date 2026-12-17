export function renderInfoView(container) {
  if (!container) return;

  container.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>About, Methodology, CITES Guide &amp; Primary Data Sources</h2>
        <p class="muted">Connecting planetary ecology, political economy, and orthotropic wood physics across Macro, Micro, and Synthesis lenses</p>
      </div>
    </div>

    <div class="info-grid">
      <article class="ledger-card">
        <div class="card-kicker">1. Systems Architecture &amp; Climate Anatomy Model</div>
        <div class="info-list">
          <div class="flag-item ok">
            <strong>Macro &rarr; Micro &rarr; Synthesis:</strong>
            Models each guitar build simultaneously at planetary scale (geodesic freight carbon, CITES regulations, human/governance risk) and material scale (orthotropic wave velocity, radiation ratio, and plate graduation).
          </div>
          <div class="flag-item warn">
            <strong>Climate Drift Vectors (Conifers vs. Hardwoods):</strong>
            Warmer springs widen conifer earlywood rings, lowering latewood fraction and shifting soundboards toward lower density and lower sound speed (&minus;&rho;, &minus;c). Conversely, heat and drought stress narrow hardwood growth rings and vessel lumens, increasing density while slightly lowering sound speed (+&rho;, &minus;c).
          </div>
          <div class="flag-item ok">
            <strong>300-Year Luthiery Valuation Model:</strong>
            Decomposes instrument prices across 8 global traditions (Njarka, Kora, Sarangi, Oud, Shamisen, Factory Guitar, Bench Guitar, Concert Violin) into raw materials, direct bench hours, and historical prestige markup.
          </div>
        </div>
      </article>

      <article class="ledger-card">
        <div class="card-kicker">2. CITES Rules &amp; Orthotropic Equations</div>
        <div class="info-list">
          <div class="flag-item risk">
            <strong>Appendix I Ban (e.g., Dalbergia nigra):</strong>
            Commercial international trade prohibited; border crossings require pre-1992 CITES Pre-Convention certificates.
          </div>
          <div class="flag-item warn">
            <strong>Appendix II &amp; Annotation #15 Exemption:</strong>
            Raw lumber/billets require CITES export permits, while finished musical instruments containing &le;10 kg of Appendix II <em>Dalbergia</em> or <em>Guibourtia</em> are exempt for travel and commercial shipment. Undocumented genus-level billets default to precautionary scrutiny.
          </div>
          <div class="spec-row"><span>Sound Speed &amp; Radiation Ratio</span><strong>c = &radic;(E<sub>L</sub>/&rho;) &bull; R = c/&rho;</strong></div>
          <div class="spec-row"><span>Equal-Stiffness vs. Equal-Freq</span><strong>h &prop; E<sup>&minus;1/3</sup> vs. h &prop; c<sup>&minus;1</sup></strong></div>
          <div class="spec-row"><span>Freight &amp; Biogenic Carbon</span><strong>Sea 0.016 / Air 0.602 kg CO<sub>2</sub>e/t-km</strong></div>
        </div>
      </article>

      <article class="ledger-card">
        <div class="card-kicker">3. Primary Scientific &amp; Institutional Sources</div>
        <ul class="source-list">
          <li><strong>Botanical Occurrences:</strong> Global Biodiversity Information Facility (GBIF) Occurrence REST API (georeferenced herbarium &amp; field coordinates).</li>
          <li><strong>Mechanical Wood Constants:</strong> USDA Forest Products Laboratory <em>Wood Handbook</em> (Tables 5-3a, 5-3b, 5-4b); Wegst (2006) <em>Wood for Sound</em>, American Journal of Botany; CIRAD <em>Tropix 7</em>.</li>
          <li><strong>Trade &amp; Macro Economics:</strong> UN Comtrade Database (HS 9202 String Musical Instruments); World Bank Open Data API (<code>SP.POP.TOTL</code>, <code>NY.GDP.PCAP.CD</code>); NAMM Global Reports.</li>
          <li><strong>Governance &amp; Forest Loss:</strong> CITES Species+ &amp; 2024 Rosewood Report; UNODC <em>World Wildlife Crime Report</em>; Chatham House Forest Governance; Global Forest Watch.</li>
          <li><strong>Cartography:</strong> Esri World Imagery &amp; World Topographic Map XYZ tile services; Natural Earth coastline geometry.</li>
        </ul>
      </article>
    </div>
  `;
}

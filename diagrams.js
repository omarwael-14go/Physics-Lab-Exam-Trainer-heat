/**
 * Custom responsive SVG apparatus & schematic diagrams for all 10 Heat & Properties of Matter experiments,
 * matching the lab manual PDFs and supporting both Light and Dark themes.
 */

function wrapDiagramSvg(viewBox, inner, label) {
  return `
    <svg class="exp-diagram-svg" dir="ltr" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">
      <defs>
        <marker id="diagArrow" markerWidth="7" markerHeight="7" refX="5.5" refY="3" orient="auto">
          <path d="M0,0 L0,6 L6.5,3 z" fill="var(--diag-ray)" />
        </marker>
        <marker id="diagDim" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L0,6 L5.5,3 z" fill="var(--diag-muted)" />
        </marker>
      </defs>
      ${inner}
    </svg>
  `;
}

const DIAGRAMS = {
  // H1: Searle's Apparatus (Thermal Conductivity)
  H1: (lang) =>
    wrapDiagramSvg(
      '0 0 460 225',
      `
      <!-- Steam Chamber on left -->
      <rect x="35" y="65" width="75" height="95" rx="6" fill="var(--diag-fill)" stroke="var(--diag-ink)" stroke-width="2" />
      <text x="72" y="108" text-anchor="middle" font-size="11" font-weight="700" fill="var(--diag-accent)">${lang === 'ar' ? 'غرفة بخار' : 'Steam'}</text>
      <text x="72" y="124" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--diag-accent)">Chamber</text>
      <line x1="72" y1="35" x2="72" y2="63" stroke="var(--diag-ray)" stroke-width="2" marker-end="url(#diagArrow)" />
      <line x1="72" y1="160" x2="72" y2="190" stroke="var(--diag-muted)" stroke-width="1.8" marker-end="url(#diagDim)" />

      <!-- Copper Cylindrical Bar -->
      <rect x="110" y="95" width="230" height="35" fill="var(--diag-fill)" stroke="var(--diag-primary)" stroke-width="2.5" />
      <text x="225" y="117" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--diag-primary)">H →  Copper Bar (A = πr²)</text>

      <!-- Thermometers T1 and T2 on bar -->
      <line x1="150" y1="45" x2="150" y2="95" stroke="var(--diag-ink)" stroke-width="2.2" />
      <circle cx="150" cy="100" r="4" fill="var(--diag-accent)" />
      <text x="150" y="37" text-anchor="middle" font-size="12" font-weight="800" fill="var(--diag-accent)">T₁</text>

      <line x1="255" y1="45" x2="255" y2="95" stroke="var(--diag-ink)" stroke-width="2.2" />
      <circle cx="255" cy="100" r="4" fill="var(--diag-primary)" />
      <text x="255" y="37" text-anchor="middle" font-size="12" font-weight="800" fill="var(--diag-primary)">T₂</text>

      <!-- Distance d between T1 and T2 -->
      <line x1="154" y1="75" x2="251" y2="75" stroke="var(--diag-muted)" stroke-width="1.5" stroke-dasharray="4 3" />
      <text x="202" y="69" text-anchor="middle" font-size="12" font-weight="700" fill="var(--diag-ink)">d</text>

      <!-- Cooling Water Spiral around right end + T3 (out), T4 (in) -->
      <path d="M295,90 C302,85 302,140 309,135 C316,130 316,85 323,90 C330,95 330,140 337,135" fill="none" stroke="var(--diag-ink)" stroke-width="2.2" />
      <line x1="300" y1="45" x2="300" y2="90" stroke="var(--diag-ink)" stroke-width="1.8" />
      <text x="300" y="37" text-anchor="middle" font-size="12" font-weight="800" fill="var(--diag-accent)">T₃</text>
      <line x1="350" y1="45" x2="350" y2="90" stroke="var(--diag-ink)" stroke-width="1.8" />
      <text x="350" y="37" text-anchor="middle" font-size="12" font-weight="800" fill="var(--diag-primary)">T₄</text>

      <!-- Water flow arrows -->
      <line x1="415" y1="112" x2="355" y2="112" stroke="var(--diag-ray)" stroke-width="2" marker-end="url(#diagArrow)" />
      <text x="392" y="103" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--diag-muted)">Water In</text>
      <line x1="295" y1="138" x2="295" y2="180" stroke="var(--diag-ray)" stroke-width="2" marker-end="url(#diagArrow)" />
      <rect x="265" y="184" width="60" height="28" rx="4" fill="var(--diag-fill)" stroke="var(--diag-ink)" stroke-width="1.8" />
      <text x="295" y="202" text-anchor="middle" font-size="11" font-weight="700" fill="var(--diag-ink)">m (gm)</text>
      `,
      "Searle's Thermal Conductivity Apparatus"
    ),

  // H4: Specific Heat of a Solid (Calorimeter)
  H4: (lang) =>
    wrapDiagramSvg(
      '0 0 460 220',
      `
      <!-- Left: Water bath heating solid m1 at T -->
      <rect x="45" y="70" width="120" height="105" rx="6" fill="var(--diag-fill)" stroke="var(--diag-ink)" stroke-width="2" />
      <line x1="45" y1="100" x2="165" y2="100" stroke="var(--diag-primary)" stroke-width="1.8" stroke-dasharray="4 3" />
      <rect x="85" y="125" width="40" height="32" rx="4" fill="var(--diag-accent)" opacity="0.85" />
      <text x="105" y="145" text-anchor="middle" font-size="11" font-weight="800" fill="white">m₁, s₁</text>
      <text x="105" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="var(--diag-accent)">T = 80–100 °C</text>
      <text x="105" y="195" text-anchor="middle" font-size="11" font-weight="700" fill="var(--diag-muted)">${lang === 'ar' ? 'تسخين الجسم الصلب' : 'Heated Solid'}</text>

      <!-- Transfer arrow -->
      <path d="M175,115 Q225,65 275,110" fill="none" stroke="var(--diag-ray)" stroke-width="2.2" marker-end="url(#diagArrow)" />
      <text x="225" y="75" text-anchor="middle" font-size="11" font-weight="700" fill="var(--diag-ray)">${lang === 'ar' ? 'نقل للمسعر' : 'Drop into'}</text>

      <!-- Right: Calorimeter m, s + Water M, s2 at T1 -> T2 -->
      <rect x="285" y="65" width="130" height="115" rx="8" fill="none" stroke="var(--diag-muted)" stroke-width="2" stroke-dasharray="4 3" />
      <rect x="300" y="80" width="100" height="90" rx="5" fill="var(--diag-fill)" stroke="var(--diag-ink)" stroke-width="2.2" />
      <line x1="300" y1="110" x2="400" y2="110" stroke="var(--diag-primary)" stroke-width="2" />
      <rect x="332" y="132" width="36" height="28" rx="4" fill="var(--diag-accent)" opacity="0.85" />
      <text x="350" y="150" text-anchor="middle" font-size="10.5" font-weight="800" fill="white">m₁</text>
      <!-- Thermometer -->
      <line x1="382" y1="35" x2="382" y2="140" stroke="var(--diag-ink)" stroke-width="2.2" />
      <circle cx="382" cy="143" r="4.5" fill="var(--diag-accent)" />
      <text x="382" y="27" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--diag-ink)">T₁ → T₂</text>
      <text x="350" y="198" text-anchor="middle" font-size="11" font-weight="700" fill="var(--diag-primary)">${lang === 'ar' ? 'مسعر (m,s) + ماء (M,s₂)' : 'Calorimeter (m,s) + Water (M,s₂)'}</text>
      `,
      'Calorimetry Specific Heat Diagram'
    ),

  // H5: Melting Point of Wax (Cooling Curve)
  H5: (lang) =>
    wrapDiagramSvg(
      '0 0 460 220',
      `
      <!-- Left: Test tube with wax & thermometer -->
      <rect x="55" y="55" width="36" height="120" rx="18" fill="var(--diag-fill)" stroke="var(--diag-ink)" stroke-width="2.2" />
      <rect x="57" y="110" width="32" height="63" rx="14" fill="var(--diag-accent)" opacity="0.35" />
      <line x1="73" y1="30" x2="73" y2="145" stroke="var(--diag-ink)" stroke-width="2.2" />
      <circle cx="73" cy="148" r="4.5" fill="var(--diag-accent)" />
      <text x="73" y="195" text-anchor="middle" font-size="11" font-weight="700" fill="var(--diag-muted)">${lang === 'ar' ? 'شمع + ترمومتر' : 'Wax + Thermometer'}</text>

      <!-- Right: Cooling Curve T vs t -->
      <line x1="165" y1="180" x2="425" y2="180" stroke="var(--diag-ink)" stroke-width="2" />
      <line x1="165" y1="180" x2="165" y2="30" stroke="var(--diag-ink)" stroke-width="2" />
      <text x="155" y="34" text-anchor="end" font-size="12" font-weight="800" fill="var(--diag-ink)">T (°C)</text>
      <text x="425" y="198" text-anchor="end" font-size="12" font-weight="800" fill="var(--diag-ink)">t (min)</text>

      <!-- Curve: Liquid cooling -> Plateau -> Solid cooling -->
      <path d="M175,45 Q210,105 245,112 L335,112 L410,152" fill="none" stroke="var(--diag-primary)" stroke-width="3" stroke-linecap="round" />
      <!-- Dashed extension to Y-axis for M.P. -->
      <line x1="165" y1="112" x2="245" y2="112" stroke="var(--diag-accent)" stroke-width="1.8" stroke-dasharray="4 3" />
      <circle cx="165" cy="112" r="4" fill="var(--diag-accent)" />
      <text x="157" y="116" text-anchor="end" font-size="11.5" font-weight="800" fill="var(--diag-accent)">M.P.</text>
      <text x="290" y="102" text-anchor="middle" font-size="11" font-weight="700" fill="var(--diag-accent)">${lang === 'ar' ? 'ثبات (تحول طوري)' : 'Phase Change Plateau'}</text>
      `,
      'Cooling Curve of Wax Diagram'
    ),

  // H7: Boyle's Law Apparatus + Graph
  H7: (lang) =>
    wrapDiagramSvg(
      '0 0 460 220',
      `
      <!-- Boyle's U-tube: Closed tube A on left, Open tube B on right -->
      <path d="M75,45 L75,175 Q75,195 95,195 L135,195 Q155,195 155,175 L155,45" fill="none" stroke="var(--diag-ink)" stroke-width="2.5" />
      <!-- Closed top on A -->
      <line x1="70" y1="45" x2="88" y2="45" stroke="var(--diag-ink)" stroke-width="3" />
      <!-- Second walls to form tubes -->
      <path d="M88,45 L88,172 Q88,182 98,182 L132,182 Q142,182 142,172 L142,45" fill="none" stroke="var(--diag-ink)" stroke-width="2" />

      <!-- Mercury column -->
      <path d="M76,125 L87,125 L87,172 Q87,183 98,183 L132,183 Q143,183 143,172 L143,75 L154,75 L154,175 Q154,194 135,194 L95,194 Q76,194 76,175 Z" fill="var(--diag-muted)" opacity="0.55" />

      <!-- Air column length l -->
      <line x1="60" y1="45" x2="60" y2="125" stroke="var(--diag-primary)" stroke-width="1.8" stroke-dasharray="3 2" />
      <text x="50" y="88" text-anchor="end" font-size="13" font-weight="800" fill="var(--diag-primary)">ℓ</text>
      <text x="81" y="36" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--diag-ink)">A</text>
      <text x="148" y="36" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--diag-ink)">B</text>

      <!-- Difference h -->
      <line x1="88" y1="125" x2="178" y2="125" stroke="var(--diag-accent)" stroke-width="1.4" stroke-dasharray="3 2" />
      <line x1="154" y1="75" x2="178" y2="75" stroke="var(--diag-accent)" stroke-width="1.4" stroke-dasharray="3 2" />
      <line x1="172" y1="75" x2="172" y2="125" stroke="var(--diag-accent)" stroke-width="2" />
      <text x="183" y="104" font-size="13" font-weight="800" fill="var(--diag-accent)">h</text>

      <!-- Right: Graph h vs 1/l with negative intercept -Pa -->
      <line x1="255" y1="115" x2="430" y2="115" stroke="var(--diag-ink)" stroke-width="2" />
      <line x1="255" y1="25" x2="255" y2="195" stroke="var(--diag-ink)" stroke-width="2" />
      <text x="262" y="32" font-size="11.5" font-weight="800" fill="var(--diag-ink)">h (cm)</text>
      <text x="428" y="132" text-anchor="end" font-size="11.5" font-weight="800" fill="var(--diag-ink)">1/ℓ (cm⁻¹)</text>
      <line x1="255" y1="175" x2="405" y2="45" stroke="var(--diag-primary)" stroke-width="2.6" />
      <circle cx="255" cy="175" r="4" fill="var(--diag-accent)" />
      <text x="247" y="179" text-anchor="end" font-size="11.5" font-weight="800" fill="var(--diag-accent)">−Pₐ</text>
      <text x="345" y="198" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--diag-muted)">${lang === 'ar' ? 'تقاطع Y السالب = −Pₐ' : 'Neg Y-intercept = −Pₐ'}</text>
      `,
      "Boyle's Law Apparatus and Graph"
    ),

  // P2: Simple Pendulum
  P2: (lang) =>
    wrapDiagramSvg(
      '0 0 460 220',
      `
      <!-- Support -->
      <line x1="70" y1="30" x2="180" y2="30" stroke="var(--diag-ink)" stroke-width="3.5" />
      <!-- Vertical equilibrium -->
      <line x1="125" y1="30" x2="125" y2="175" stroke="var(--diag-muted)" stroke-width="1.5" stroke-dasharray="4 3" />
      <circle cx="125" cy="175" r="13" fill="var(--diag-fill)" stroke="var(--diag-muted)" stroke-width="1.8" stroke-dasharray="3 2" />
      <!-- Displaced pendulum -->
      <line x1="125" y1="30" x2="175" y2="165" stroke="var(--diag-primary)" stroke-width="2.2" />
      <circle cx="175" cy="165" r="14" fill="var(--diag-accent)" stroke="var(--diag-ink)" stroke-width="2" />
      <text x="163" y="98" font-size="13" font-weight="800" fill="var(--diag-primary)">ℓ</text>
      <text x="136" y="72" font-size="12" font-weight="700" fill="var(--diag-ink)">θ</text>
      <text x="125" y="208" text-anchor="middle" font-size="11" font-weight="700" fill="var(--diag-muted)">${lang === 'ar' ? 'بندول بسيط (20 ذبذبة)' : 'Simple Pendulum (20 osc.)'}</text>

      <!-- Right: T^2 vs l graph -->
      <line x1="255" y1="180" x2="425" y2="180" stroke="var(--diag-ink)" stroke-width="2" />
      <line x1="255" y1="180" x2="255" y2="30" stroke="var(--diag-ink)" stroke-width="2" />
      <line x1="255" y1="180" x2="410" y2="50" stroke="var(--diag-primary)" stroke-width="2.8" />
      <text x="247" y="38" text-anchor="end" font-size="12" font-weight="800" fill="var(--diag-ink)">T² (s²)</text>
      <text x="425" y="198" text-anchor="end" font-size="12" font-weight="800" fill="var(--diag-ink)">ℓ (m)</text>
      <text x="345" y="95" font-size="12" font-weight="800" fill="var(--diag-accent)">Slope = 4π²/g</text>
      `,
      'Simple Pendulum Apparatus and Graph'
    ),

  // P5: Surface Tension (Capillary Tube)
  P5: (lang) =>
    wrapDiagramSvg(
      '0 0 460 220',
      `
      <!-- Beaker -->
      <polyline points="120,75 120,190 300,190 300,75" fill="none" stroke="var(--diag-ink)" stroke-width="2.5" />
      <!-- Liquid level in beaker -->
      <line x1="120" y1="145" x2="300" y2="145" stroke="var(--diag-primary)" stroke-width="2" />
      <rect x="122" y="146" width="176" height="42" fill="var(--diag-primary)" opacity="0.18" />

      <!-- Capillary tube -->
      <rect x="200" y="30" width="20" height="145" fill="var(--diag-fill)" stroke="var(--diag-ink)" stroke-width="2" />
      <!-- Liquid rise inside capillary -->
      <rect x="202" y="65" width="16" height="108" fill="var(--diag-primary)" opacity="0.45" />
      <path d="M202,65 Q210,72 218,65" fill="none" stroke="var(--diag-accent)" stroke-width="2.2" />

      <!-- Height h dimension -->
      <line x1="220" y1="65" x2="265" y2="65" stroke="var(--diag-accent)" stroke-width="1.4" stroke-dasharray="3 2" />
      <line x1="220" y1="145" x2="265" y2="145" stroke="var(--diag-accent)" stroke-width="1.4" stroke-dasharray="3 2" />
      <line x1="255" y1="65" x2="255" y2="145" stroke="var(--diag-accent)" stroke-width="2" />
      <text x="266" y="110" font-size="13" font-weight="800" fill="var(--diag-accent)">h</text>

      <!-- Radius r and theta labels -->
      <text x="210" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--diag-ink)">2r (r = ${lang === 'ar' ? 'نصف القطر' : 'radius'})</text>
      <text x="360" y="115" text-anchor="middle" font-size="12" font-weight="800" fill="var(--diag-primary)">γ = ρghr / (2 cos θ)</text>
      `,
      'Capillary Rise Surface Tension Diagram'
    ),

  // P6: Drop Weight Method
  P6: (lang) =>
    wrapDiagramSvg(
      '0 0 460 220',
      `
      <!-- Stand -->
      <line x1="110" y1="25" x2="110" y2="195" stroke="var(--diag-ink)" stroke-width="3" />
      <line x1="75" y1="195" x2="195" y2="195" stroke="var(--diag-ink)" stroke-width="3" />
      <line x1="110" y1="60" x2="180" y2="60" stroke="var(--diag-ink)" stroke-width="2.5" />

      <!-- Burette -->
      <rect x="172" y="25" width="16" height="90" fill="var(--diag-fill)" stroke="var(--diag-ink)" stroke-width="2" />
      <rect x="174" y="45" width="12" height="68" fill="var(--diag-primary)" opacity="0.35" />
      <polygon points="175,115 185,115 181,130 179,130" fill="var(--diag-ink)" />
      <!-- Falling drop -->
      <path d="M180,136 Q186,144 180,150 Q174,144 180,136 Z" fill="var(--diag-accent)" />

      <!-- Weighted beaker -->
      <polyline points="155,155 155,190 205,190 205,155" fill="none" stroke="var(--diag-ink)" stroke-width="2.2" />
      <text x="235" y="177" font-size="11" font-weight="700" fill="var(--diag-muted)">${lang === 'ar' ? 'كأس موزونة' : 'Weighed Beaker'}</text>

      <!-- Formula box on right -->
      <rect x="270" y="65" width="165" height="80" rx="8" fill="var(--diag-fill)" stroke="var(--diag-primary)" stroke-width="1.8" />
      <text x="352" y="92" text-anchor="middle" font-size="12" font-weight="800" fill="var(--diag-primary)">m₁ = M_liq / N₁</text>
      <text x="352" y="114" text-anchor="middle" font-size="12" font-weight="800" fill="var(--diag-ink)">m₂ = M_water / N₂</text>
      <text x="352" y="135" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--diag-accent)">γ₁ = (m₁ / m₂) · γ₂</text>
      `,
      'Drop Weight Surface Tension Diagram'
    ),

  // P7: Stokes' Law Viscosity
  P7: (lang) =>
    wrapDiagramSvg(
      '0 0 460 220',
      `
      <!-- Cylinder full of glycerin -->
      <rect x="105" y="25" width="70" height="175" rx="6" fill="var(--diag-fill)" stroke="var(--diag-ink)" stroke-width="2.2" />
      <rect x="107" y="38" width="66" height="160" fill="var(--diag-primary)" opacity="0.18" />

      <!-- Mark A and Mark B -->
      <line x1="95" y1="65" x2="185" y2="65" stroke="var(--diag-accent)" stroke-width="2" stroke-dasharray="4 3" />
      <text x="88" y="69" text-anchor="end" font-size="12.5" font-weight="800" fill="var(--diag-accent)">A</text>
      <line x1="95" y1="165" x2="185" y2="165" stroke="var(--diag-accent)" stroke-width="2" stroke-dasharray="4 3" />
      <text x="88" y="169" text-anchor="end" font-size="12.5" font-weight="800" fill="var(--diag-accent)">B</text>

      <!-- Distance d -->
      <line x1="198" y1="65" x2="198" y2="165" stroke="var(--diag-muted)" stroke-width="1.8" />
      <text x="208" y="120" font-size="13" font-weight="800" fill="var(--diag-ink)">d</text>

      <!-- Falling sphere + forces -->
      <circle cx="140" cy="115" r="10" fill="var(--diag-accent)" stroke="var(--diag-ink)" stroke-width="1.8" />
      <line x1="140" y1="125" x2="140" y2="152" stroke="var(--diag-ray)" stroke-width="2" marker-end="url(#diagArrow)" />
      <line x1="134" y1="105" x2="134" y2="80" stroke="var(--diag-primary)" stroke-width="1.8" marker-end="url(#diagArrow)" />
      <line x1="146" y1="105" x2="146" y2="80" stroke="var(--diag-muted)" stroke-width="1.8" marker-end="url(#diagArrow)" />

      <!-- Force balance label -->
      <text x="330" y="85" text-anchor="middle" font-size="12" font-weight="800" fill="var(--diag-ink)">F_g = F_b + F_d</text>
      <text x="330" y="110" text-anchor="middle" font-size="12" font-weight="700" fill="var(--diag-primary)">v_T = d / t</text>
      <text x="330" y="135" text-anchor="middle" font-size="12" font-weight="800" fill="var(--diag-accent)">η = 2r²(ρ_s − σ)g / (9v_T)</text>
      <text x="330" y="160" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--diag-muted)">${lang === 'ar' ? 'تحويل مهم: r (mm → m)' : 'Trap: r (mm → m)'}</text>
      `,
      "Stokes' Law Viscosity Diagram"
    ),

  // P8: Poiseuille's Method
  P8: (lang) =>
    wrapDiagramSvg(
      '0 0 460 220',
      `
      <!-- Constant pressure tank -->
      <rect x="335" y="45" width="85" height="80" fill="var(--diag-fill)" stroke="var(--diag-ink)" stroke-width="2.2" />
      <line x1="335" y1="70" x2="420" y2="70" stroke="var(--diag-primary)" stroke-width="2" />
      <rect x="337" y="71" width="81" height="52" fill="var(--diag-primary)" opacity="0.22" />
      <text x="377" y="37" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--diag-ink)">${lang === 'ar' ? 'خزان ضغط ثابت' : 'Constant Head Tank'}</text>

      <!-- Horizontal capillary tube of length L -->
      <line x1="120" y1="150" x2="365" y2="150" stroke="var(--diag-ink)" stroke-width="2.2" />
      <line x1="120" y1="158" x2="365" y2="158" stroke="var(--diag-ink)" stroke-width="2.2" />
      <line x1="365" y1="125" x2="365" y2="158" stroke="var(--diag-ink)" stroke-width="2.2" />

      <!-- Two manometer tubes with height difference h -->
      <rect x="160" y="75" width="8" height="75" fill="var(--diag-fill)" stroke="var(--diag-ink)" stroke-width="1.6" />
      <rect x="285" y="55" width="8" height="95" fill="var(--diag-fill)" stroke="var(--diag-ink)" stroke-width="1.6" />
      <line x1="168" y1="100" x2="293" y2="100" stroke="var(--diag-accent)" stroke-width="1.4" stroke-dasharray="3 2" />
      <line x1="285" y1="70" x2="310" y2="70" stroke="var(--diag-accent)" stroke-width="1.4" stroke-dasharray="3 2" />
      <line x1="305" y1="70" x2="305" y2="100" stroke="var(--diag-accent)" stroke-width="2" />
      <text x="313" y="90" font-size="12" font-weight="800" fill="var(--diag-accent)">h</text>

      <!-- Length L -->
      <line x1="164" y1="175" x2="289" y2="175" stroke="var(--diag-muted)" stroke-width="1.6" stroke-dasharray="4 3" />
      <text x="226" y="191" text-anchor="middle" font-size="12" font-weight="800" fill="var(--diag-primary)">L (r)</text>

      <!-- Beaker collecting V at left -->
      <polyline points="45,155 45,198 100,198 100,155" fill="none" stroke="var(--diag-ink)" stroke-width="2.2" />
      <path d="M120,154 Q95,154 85,175" fill="none" stroke="var(--diag-primary)" stroke-width="2" stroke-dasharray="3 2" />
      <text x="72" y="185" text-anchor="middle" font-size="11" font-weight="700" fill="var(--diag-primary)">V (cm³)</text>
      `,
      "Poiseuille's Viscosity Apparatus Diagram"
    ),

  // P9: Venturi Meter (Bernoulli)
  P9: (lang) =>
    wrapDiagramSvg(
      '0 0 460 220',
      `
      <!-- Venturi tube: wide (A1) -> narrow throat (A2) -> wide -->
      <path d="M55,85 L155,85 L195,108 L265,108 L305,85 L395,85" fill="none" stroke="var(--diag-ink)" stroke-width="2.5" />
      <path d="M55,155 L155,155 L195,132 L265,132 L305,155 L395,155" fill="none" stroke="var(--diag-ink)" stroke-width="2.5" />

      <!-- Flow arrows -->
      <line x1="75" y1="120" x2="135" y2="120" stroke="var(--diag-ray)" stroke-width="2.2" marker-end="url(#diagArrow)" />
      <text x="105" y="112" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--diag-primary)">v₁, A₁</text>
      <line x1="205" y1="120" x2="255" y2="120" stroke="var(--diag-ray)" stroke-width="2.2" marker-end="url(#diagArrow)" />
      <text x="230" y="148" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--diag-accent)">v₂, A₂</text>

      <!-- Manometer tubes at P1 and P2 showing height difference h -->
      <rect x="115" y="25" width="10" height="60" fill="var(--diag-fill)" stroke="var(--diag-ink)" stroke-width="1.8" />
      <rect x="225" y="45" width="10" height="63" fill="var(--diag-fill)" stroke="var(--diag-ink)" stroke-width="1.8" />
      <line x1="125" y1="40" x2="255" y2="40" stroke="var(--diag-accent)" stroke-width="1.4" stroke-dasharray="3 2" />
      <line x1="235" y1="72" x2="255" y2="72" stroke="var(--diag-accent)" stroke-width="1.4" stroke-dasharray="3 2" />
      <line x1="250" y1="40" x2="250" y2="72" stroke="var(--diag-accent)" stroke-width="2" />
      <text x="260" y="60" font-size="12.5" font-weight="800" fill="var(--diag-accent)">h</text>

      <!-- Bottom summary -->
      <text x="230" y="185" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--diag-ink)">v₁ = √[ 2hg / ((A₁/A₂)² − 1) ]</text>
      <text x="230" y="205" text-anchor="middle" font-size="11" font-weight="700" fill="var(--diag-muted)">Q_theo = A₁v₁  |  Q_act = V/t</text>
      `,
      'Venturi Meter Bernoulli Diagram'
    )
};

export function renderExperimentDiagram(expId, lang) {
  const fn = DIAGRAMS[expId];
  return fn ? fn(lang) : '';
}

window.AQUARIUM_STATIONS = [
  {
    id: 1,
    title: "צפו בסרטון וגלו את סוד השושנון",
    subtitle: "שונית האלמוגים",
    videoId: "6L0zIddx_MM",
    svg: `
      <svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#074b75"/>
            <stop offset="100%" stop-color="#02192e"/>
          </linearGradient>
        </defs>
        <rect width="360" height="150" fill="url(#bg1)"/>
        <g stroke="#ff85b3" stroke-width="5" stroke-linecap="round">
          <path d="M85 145 Q75 110 68 92"><animate attributeName="d" values="M85 145 Q75 110 68 92;M85 145 Q88 110 92 92;M85 145 Q75 110 68 92" dur="2.6s" repeatCount="indefinite"/></path>
          <path d="M98 145 Q96 105 95 85"><animate attributeName="d" values="M98 145 Q96 105 95 85;M98 145 Q108 105 112 86;M98 145 Q96 105 95 85" dur="2.3s" repeatCount="indefinite"/></path>
          <path d="M112 145 Q118 108 126 90"><animate attributeName="d" values="M112 145 Q118 108 126 90;M112 145 Q105 108 102 90;M112 145 Q118 108 126 90" dur="2.9s" repeatCount="indefinite"/></path>
        </g>
        <ellipse cx="98" cy="145" rx="34" ry="12" fill="#9d174d"/>
        <g>
          <animateTransform attributeName="transform" type="translate" values="0,0; 18,-6; 0,0" dur="3.4s" repeatCount="indefinite"/>
          <ellipse cx="205" cy="68" rx="22" ry="12" fill="#ff6b00"/>
          <polygon points="225,68 238,59 238,77" fill="#ff6b00"/>
          <rect x="197" y="57" width="5" height="22" rx="2" fill="#ffffff"/>
          <rect x="211" y="58" width="4" height="20" rx="2" fill="#ffffff"/>
          <circle cx="191" cy="65" r="2.2" fill="#0b1320"/>
        </g>
        <g>
          <animateTransform attributeName="transform" type="translate" values="0,0; -14,5; 0,0" dur="4s" repeatCount="indefinite"/>
          <ellipse cx="268" cy="96" rx="17" ry="9" fill="#ff7b00"/>
          <polygon points="283,96 294,89 294,103" fill="#ff7b00"/>
          <rect x="262" y="88" width="4" height="16" rx="2" fill="#ffffff"/>
          <circle cx="257" cy="94" r="1.8" fill="#0b1320"/>
        </g>
      </svg>
    `,
    tasks: [
      {
        type: "choice",
        question: "מה הסיבה להתנהגות של דגי השושנון (נמו)?",
        options: [
          "מכיוון שהמים קרים מדי עבורם",
          "מכיוון שהם מחפשים מזון בקרקעית",
          "מכיוון שאין להם שושנה",
          "מכיוון שהם מפחדים מכרישים"
        ],
        correctIndex: 2
      },
      {
        type: "photo",
        prompt: "צלמו את דגי השושנון"
      }
    ]
  },
  {
    id: 2,
    title: "התצוגה המרכזית",
    subtitle: "ענקי הים הפתוח",
    videoId: "HByYRMDAYbo",
    svg: `
      <svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
        <rect width="360" height="150" fill="#032645"/>
        <g>
          <animateTransform attributeName="transform" type="translate" values="-60,0; 390,0" dur="9s" repeatCount="indefinite"/>
          <path d="M10 48 Q45 32 82 48 Q45 62 10 48 Z" fill="#64748b"/>
          <polygon points="44,38 56,22 60,40" fill="#475569"/>
          <polygon points="10,48 -6,36 -2,48 -6,60" fill="#475569"/>
        </g>
        <g>
          <animateTransform attributeName="transform" type="translate" values="360,0; -80,0" dur="11s" repeatCount="indefinite"/>
          <polygon points="0,104 34,92 66,104 34,114" fill="#334155"/>
          <line x1="66" y1="104" x2="108" y2="108" stroke="#475569" stroke-width="2.5"/>
        </g>
        <g fill="#38bdf8" opacity="0.85">
          <animateTransform attributeName="transform" type="translate" values="0,0; 30,-4; 0,0" dur="4.5s" repeatCount="indefinite"/>
          <ellipse cx="140" cy="76" rx="11" ry="5"/>
          <ellipse cx="168" cy="82" rx="9" ry="4"/>
          <ellipse cx="195" cy="72" rx="10" ry="5"/>
        </g>
      </svg>
    `,
    tasks: [
      {
        type: "photo",
        prompt: "צלמו את התצוגה הגדולה ביותר באקווריום!"
      }
    ]
  },
  {
    id: 3,
    title: "תצפית כרישים",
    subtitle: "פעילות לילית",
    videoId: "AyYFR_G7tpM",
    svg: `
      <svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
        <rect width="360" height="150" fill="#020b18"/>
        <circle cx="305" cy="28" r="14" fill="#bae6fd" opacity="0.18"/>
        <g>
          <animateTransform attributeName="transform" type="translate" values="370,0; -110,0" dur="8s" repeatCount="indefinite"/>
          <path d="M0 78 Q42 56 96 78 Q42 96 0 78 Z" fill="#334155"/>
          <polygon points="42,64 56,42 62,66" fill="#1e293b"/>
          <polygon points="96,78 116,62 110,78 116,94" fill="#1e293b"/>
          <circle cx="22" cy="74" r="2.2" fill="#e2e8f0"/>
        </g>
      </svg>
    `,
    tasks: [
      {
        type: "timer_open",
        seconds: 180,
        question: "הכרישים פעילים יותר או פחות בלילה?",
        mode: "includes",
        keyword: "יותר",
        wrongMessage: "הסתכלו שוב בתצוגה! נסו שוב!"
      }
    ]
  },
  {
    id: 4,
    title: "מים מתוקים",
    subtitle: "נחלים ואגם",
    videoId: "gN1O02P8J7Y",
    svg: `
      <svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
        <rect width="360" height="150" fill="#063442"/>
        <rect y="128" width="360" height="22" fill="#2c241b"/>
        <g>
          <animateTransform attributeName="transform" type="translate" values="0,0; 24,0; 0,0" dur="4s" repeatCount="indefinite"/>
          <ellipse cx="120" cy="58" rx="22" ry="11" fill="#64748b"/>
          <polygon points="142,58 156,49 156,67" fill="#475569"/>
        </g>
        <g>
          <animateTransform attributeName="transform" type="translate" values="0,0; -22,0; 0,0" dur="5.2s" repeatCount="indefinite"/>
          <ellipse cx="235" cy="112" rx="32" ry="11" fill="#4b5563"/>
          <polygon points="267,112 288,103 284,112 288,121" fill="#374151"/>
          <path d="M204 112 Q184 106 172 116" stroke="#cbd5e1" stroke-width="2" fill="none"/>
          <path d="M204 115 Q186 122 175 129" stroke="#cbd5e1" stroke-width="2" fill="none"/>
        </g>
      </svg>
    `,
    tasks: [
      {
        type: "photo",
        prompt: "צלמו את אקווריום המים המתוקים"
      },
      {
        type: "open",
        question: "איזו תצוגה זו?",
        accepted: ["כנרת", "כינרת", "הכנרת", "הכינרת", "ים הכנרת", "ים הכינרת"],
        wrongMessage: "נסו שוב! רמז: אגם המים המתוקים בצפון."
      }
    ]
  },
  {
    id: 5,
    title: "מנוחת הדגים",
    subtitle: "לילה באקווריום",
    videoId: "9AMba-oe_KI",
    svg: `
      <svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
        <rect width="360" height="150" fill="#030d1c"/>
        <ellipse cx="115" cy="96" rx="20" ry="10" fill="#3b5b7a"/>
        <ellipse cx="225" cy="108" rx="18" ry="9" fill="#4c6b8a"/>
        <text x="115" y="72" fill="#93c5fd" font-size="14" font-weight="bold">ZZZ
          <animate attributeName="y" values="76;56;76" dur="3s" repeatCount="indefinite"/>
        </text>
        <text x="225" y="84" fill="#93c5fd" font-size="13" font-weight="bold">ZZZ
          <animate attributeName="y" values="88;66;88" dur="3.6s" repeatCount="indefinite"/>
        </text>
      </svg>
    `,
    tasks: [
      {
        type: "video",
        prompt: "צלמו או העלו סרטון באורך של לפחות 20 שניות",
        minDuration: 20
      }
    ]
  },
  {
    id: 6,
    title: "תצוגת 5 הכרישים",
    subtitle: "שחור-סנפירים וזנבתן מנומר",
    videoId: "I5dj-ZEdEh0",
    continueButtonText: "מעבר לתצוגה עם 5 כרישים 🦈",
    svg: `
      <svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
        <rect width="360" height="150" fill="#04243e"/>
        <!-- 3 כרישי שחור-סנפירים -->
        <g>
          <animateTransform attributeName="transform" type="translate" values="-40,0; 370,0" dur="8.5s" repeatCount="indefinite"/>
          <path d="M0 32 Q24 22 48 32 Q24 41 0 32 Z" fill="#94a3b8"/>
          <polygon points="21,25 28,12 31,26" fill="#64748b"/>
          <polygon points="25,17 28,12 30,18" fill="#020617"/>
          <polygon points="0,32 -10,23 -7,32 -10,41" fill="#020617"/>
        </g>
        <g>
          <animateTransform attributeName="transform" type="translate" values="360,0; -60,0" dur="9.4s" repeatCount="indefinite"/>
          <path d="M0 60 Q22 50 44 60 Q22 69 0 60 Z" fill="#94a3b8"/>
          <polygon points="18,53 24,41 27,54" fill="#64748b"/>
          <polygon points="22,45 24,41 26,46" fill="#020617"/>
          <polygon points="44,60 54,52 51,60 54,68" fill="#020617"/>
        </g>
        <g>
          <animateTransform attributeName="transform" type="translate" values="60,0; 390,0" dur="10.2s" repeatCount="indefinite"/>
          <path d="M0 84 Q20 75 42 84 Q20 92 0 84 Z" fill="#94a3b8"/>
          <polygon points="18,77 24,66 27,78" fill="#64748b"/>
          <polygon points="22,70 24,66 26,71" fill="#020617"/>
          <polygon points="0,84 -9,76 -6,84 -9,92" fill="#020617"/>
        </g>
        <!-- 2 כרישי זנבתן מנומר עם זנב ארוך -->
        <g>
          <animateTransform attributeName="transform" type="translate" values="0,0; 26,0; 0,0" dur="5.6s" repeatCount="indefinite"/>
          <ellipse cx="115" cy="116" rx="28" ry="8" fill="#d6b47c"/>
          <path d="M143 116 Q175 112 204 118" stroke="#d6b47c" stroke-width="4" fill="none" stroke-linecap="round"/>
          <circle cx="105" cy="114" r="1.8" fill="#451a03"/>
          <circle cx="116" cy="118" r="1.8" fill="#451a03"/>
          <circle cx="127" cy="114" r="1.8" fill="#451a03"/>
          <circle cx="155" cy="115" r="1.5" fill="#451a03"/>
        </g>
        <g>
          <animateTransform attributeName="transform" type="translate" values="0,0; -22,0; 0,0" dur="6.2s" repeatCount="indefinite"/>
          <ellipse cx="245" cy="132" rx="26" ry="7.5" fill="#c9a26b"/>
          <path d="M271 132 Q302 128 330 134" stroke="#c9a26b" stroke-width="3.8" fill="none" stroke-linecap="round"/>
          <circle cx="235" cy="130" r="1.7" fill="#451a03"/>
          <circle cx="246" cy="134" r="1.7" fill="#451a03"/>
          <circle cx="256" cy="130" r="1.7" fill="#451a03"/>
          <circle cx="284" cy="131" r="1.5" fill="#451a03"/>
        </g>
      </svg>
    `,
    tasks: [
      {
        type: "photo",
        prompt: "צלמו את אקווריום הכרישים"
      },
      {
        type: "open",
        question: "שאלת אימות מיקום - הסתכלו סביבכם - מרכז רבייה של איזה בעל חיים נמצא קרוב אליכם?",
        accepted: ["מדוזה", "מדוזות", "המדוזות", "של מדוזות", "של מדוזה"],
        wrongMessage: "נסו שוב! חפשו שוב סביבכם!"
      }
    ]
  },
  {
    id: 7,
    title: "מסתור בשונית",
    subtitle: "חפשו את הדגים המסתתרים",
    videoId: "iazqz5Bta6A",
    svg: `
      <svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
        <rect width="360" height="150" fill="#042947"/>
        <g>
          <animateTransform attributeName="transform" type="translate" values="175,86; 110,60; 175,86" dur="4s" repeatCount="indefinite"/>
          <ellipse cx="0" cy="0" rx="12" ry="6" fill="#facc15"/>
        </g>
        <g>
          <animateTransform attributeName="transform" type="translate" values="185,90; 255,66; 185,90" dur="4.6s" repeatCount="indefinite"/>
          <ellipse cx="0" cy="0" rx="11" ry="5.5" fill="#fb7185"/>
        </g>
        <g>
          <animateTransform attributeName="transform" type="translate" values="180,96; 180,46; 180,96" dur="3.8s" repeatCount="indefinite"/>
          <ellipse cx="0" cy="0" rx="10" ry="5" fill="#22d3ee"/>
        </g>
        <!-- אלמוג מרכזי -->
        <path d="M135 150 L145 102 L162 82 L170 108 L184 74 L196 106 L214 84 L224 150 Z" fill="#be185d"/>
      </svg>
    `,
    tasks: [
      {
        type: "timer_open",
        seconds: 30,
        question: "כמה דגים מצאתם?",
        mode: "number_or_word",
        wrongMessage: "הזינו מספר (בספרות או במילים בעברית)."
      }
    ]
  },
  {
    id: 8,
    title: "שונית האלמוגים החשוכה",
    subtitle: "צבעי הלילה של השונית",
    videoId: "u6GG8VP50qg",
    svg: `
      <svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
        <rect width="360" height="150" fill="#030712"/>
        <path d="M40 150 Q55 102 72 150" fill="#1e293b"/>
        <path d="M110 150 Q135 86 165 150" fill="#172554"/>
        <path d="M195 150 Q222 92 252 150" fill="#1e1b4b"/>
        <path d="M275 150 Q300 104 326 150" fill="#0f172a"/>
      </svg>
    `,
    tasks: [
      {
        type: "photo",
        prompt: "צלמו את אקווריום האלמוגים"
      },
      {
        type: "choice",
        question: "מי מהבאים הוא בעל חיים?",
        options: ["חסה", "מספריים", "אלמוג", "משרוקית"],
        correctIndex: 2
      }
    ]
  },
  {
    id: 9,
    title: "סיום המירוץ",
    subtitle: "הרגע הגדול",
    videoId: "MIkgEBRPDRU",
    isFinalVideo: true,
    svg: "",
    tasks: []
  }
];

window.UV_CORAL_SVG = `
  <svg id="uv-scene-svg" viewBox="0 0 360 175" xmlns="http://www.w3.org/2000/svg" style="cursor: crosshair; touch-action: none;">
    <defs>
      <radialGradient id="uv-beam-grad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#c084fc" stop-opacity="0.72"/>
        <stop offset="55%" stop-color="#9333ea" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="#581c87" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="uv-spotlight-clip">
        <circle id="uv-clip-circle" cx="180" cy="112" r="56"/>
      </clipPath>
    </defs>

    <!-- שונית חשוכה לפני הארה -->
    <rect width="360" height="175" fill="#04050f"/>
    <g fill="#182032">
      <path d="M24 175 L38 118 L52 94 L64 124 L76 102 L92 175 Z"/>
      <path d="M132 175 Q148 92 178 88 Q208 92 224 175 Z"/>
      <path d="M258 175 L270 112 L286 84 L300 116 L318 96 L336 175 Z"/>
    </g>

    <!-- שכבת ניאון שנחשפת רק בתוך אלומת פנס ה-UV -->
    <g clip-path="url(#uv-spotlight-clip)">
      <path d="M24 175 L38 118 L52 94 L64 124 L76 102 L92 175 Z" fill="#2dd4bf"/>
      <path d="M132 175 Q148 92 178 88 Q208 92 224 175 Z" fill="#f472b6"/>
      <path d="M258 175 L270 112 L286 84 L300 116 L318 96 L336 175 Z" fill="#4ade80"/>
    </g>

    <!-- אלומת פנס UV סגולה -->
    <circle id="uv-beam-circle" cx="180" cy="112" r="64" fill="url(#uv-beam-grad)"/>
  </svg>
`;

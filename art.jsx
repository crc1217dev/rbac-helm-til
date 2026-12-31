import { For } from "solid-js";
export default function Art() {
  return (
    <svg class="art" viewBox="0 0 560 260" aria-hidden="true">
      <defs>
        <linearGradient id="pad" x2="0" y2="1">
          <stop stop-color="#34405a" />
          <stop offset="1" stop-color="#121926" />
        </linearGradient>
        <linearGradient id="hot" x2=".6" y2="1">
          <stop stop-color="#ffce84" />
          <stop offset=".4" stop-color="#ff8140" />
          <stop offset="1" stop-color="#ed4817" />
        </linearGradient>
        <linearGradient id="ice" x2=".25" y2="1">
          <stop stop-color="#b1e3ff" />
          <stop offset=".55" stop-color="#589eff" />
          <stop offset="1" stop-color="#3563ff" />
        </linearGradient>
        <path
          id="plate"
          d="M-87 -5 L-10 -43 Q0 -48 10 -43 L87 -5 Q97 0 87 5 L10 43 Q0 48 -10 43 L-87 5 Q-97 0 -87 -5Z"
        />
        <path
          id="shield"
          d="M0 -68 Q26 -48 56 -45 V-6 Q56 43 0 71 Q-56 43 -56 -6 V-45 Q-26 -48 0 -68Z"
        />
        <g id="wheel" fill="none" stroke-width="11">
          <circle r="48" />
          <For each={[0, 45, 90, 135]}>
            {(a) => (
              <path
                transform={"rotate(" + a + ")"}
                d="M0 -66 L.01 66"
                stroke-linecap="round"
              />
            )}
          </For>
          <circle r="14" fill="#152849" stroke-width="9" />
        </g>
      </defs>
      <g fill="none" stroke="#4b5973" stroke-width="1">
        <path
          d="M0 178l107 -53 -90 -45 M50 250l141 -69 141 69 212 -106 M120 16l218 107 180 -90 M500 208L119 22 M490 239L46 22 M390 0L60 162 M172 260L554 73"
          opacity=".4"
        />
        <path
          d="M5 214L94 170H192L300 117H451L550 68 M42 60L302 190H472L538 223"
          stroke-dasharray="4 5"
        />
        <path d="M65 119L203 188H292L402 133H475L539 101" stroke="#8294bd" />
        <For
          each={[
            [94, 170],
            [302, 190],
            [475, 133],
            [107, 125],
            [451, 117],
            [292, 188],
            [203, 188],
          ]}
        >
          {(p) => <circle cx={p[0]} cy={p[1]} r="3" fill="#91adcc" />}
        </For>
      </g>
      <For each={[0, 1]}>
        {(i) => (
          <g transform={i ? "translate(380 151)" : "translate(174 181)"}>
            <For each={[18, 10, 0]}>
              {(y) => (
                <use
                  href="#plate"
                  y={y}
                  fill="url(#pad)"
                  stroke={y === 10 ? (i ? "#509aff" : "#ff7537") : "#52627b"}
                  stroke-width={y === 10 ? 3 : 1.2}
                />
              )}
            </For>
            <use
              href="#plate"
              transform="scale(.78)"
              fill={i ? "#307aff33" : "#ff712033"}
              stroke={i ? "#558fff" : "#fc8949"}
            />
          </g>
        )}
      </For>
      <g class="float">
        <g
          transform="translate(174 110) skewY(12) scale(.91 1)"
          stroke-linejoin="round"
        >
          <use
            href="#shield"
            x="10"
            y="-5"
            fill="#a93810"
            stroke="#ff9350"
            stroke-width="3"
          />
          <use
            href="#shield"
            fill="url(#hot)"
            stroke="#ffc888"
            stroke-width="3"
          />
          <use
            href="#shield"
            transform="scale(.86)"
            fill="#f05616"
            stroke="#ffab62"
            stroke-width="2"
          />
          <path d="M0 -57Q21 -41 47 -38V-5Q47 36 0 60Z" fill="#ff8139" />
          <path
            d="M-13 -4v-12a13 13 0 1 1 26 0v12"
            fill="none"
            stroke="#fff4dd"
            stroke-width="8"
          />
          <rect x="-22" y="-7" width="44" height="34" rx="6" fill="#fff4dd" />
          <path
            d="M0 7v7"
            stroke="#ec591e"
            stroke-width="6"
            stroke-linecap="round"
          />
        </g>
      </g>
      <g class="float delay">
        <g transform="translate(380 89) skewY(-12) scale(.92 1)">
          <use href="#wheel" x="-8" y="-3" stroke="#234cb1" />
          <use href="#wheel" x="-2" y="-1" stroke="#a4ceff" />
          <use href="#wheel" stroke="url(#ice)" />
          <circle r="5" fill="#82caff" />
        </g>
      </g>
    </svg>
  );
}

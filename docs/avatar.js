// Draws the avatar wearing any look from the wardrobe.
// Every item is a separate layer, so new combinations need no new drawing.
// To add an item: give it the item_id from wardrobe.csv, a kind, and its shapes.
const base = {
  back: '<ellipse cx="102" cy="415" rx="48" ry="5" fill="#2B1520" opacity=".16"/><path d="M100 22C76 20 72 44 74 62C75 80 62 92 66 118C74 126 86 120 90 108L110 108C114 122 128 126 134 116C138 92 125 80 126 62C128 42 124 22 100 22Z" fill="#3E1F18"/>',
  legs: '<path d="M78 180C76 220 81 255 84 288C82 320 86 350 89 398h8C99 350 101 320 98 288C102 250 101 220 101 184zM122 180C126 220 121 255 118 288C122 320 121 350 120 398h-8C108 350 104 320 104 288C100 250 99 220 99 184z" fill="#E8B496"/>',
  arms: '<path d="M74 98C66 114 58 128 55 142C62 152 70 158 80 163" fill="none" stroke="#E8B496" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M126 98C133 116 137 136 139 156C140 170 141 184 143 198" fill="none" stroke="#E8B496" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
  shoulders: '<path d="M88 82C80 88 74 90 70 95L82 124H118L130 95C126 90 120 88 112 82Q100 96 88 82Z" fill="#E8B496"/>',
  neck: '<path d="M92 64h16v16c5 7 12 9 18 11l-26 16-26-16c6-2 13-4 18-11z" fill="#E8B496"/>',
  hands: '<path d="M78 162L83 164" fill="none" stroke="#E8B496" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M143 198L144 206" fill="none" stroke="#E8B496" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>',
  face: '<path d="M92 72c5 6 11 6 16 1v6c-5 5-11 5-16 1z" fill="#D4957A"/><path d="M83 46C83 30 90 25 100 25S117 30 117 46C117 60 108 73 100 73S83 60 83 46Z" fill="#E8B496"/><path d="M88 45q4-3 8-.5M104 44.500q4-2.500 8 .5" fill="none" stroke="#3E1F18" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M88.500 50q3.700-3.600 7.600 0q-3.700 2.600-7.600 0zM104 50q3.700-3.600 7.600 0q-3.700 2.600-7.600 0z" fill="#FFFFFF"/><circle cx="92.500" cy="49.700" r="1.900" fill="#3A2018"/><circle cx="107.700" cy="49.700" r="1.900" fill="#3A2018"/><path d="M87 50.500q5-5 9.500-1M113 50.500q-5-5-9.500-1" fill="none" stroke="#2A1512" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M99.500 52l-1.200 5.500 2.400.4" fill="none" stroke="#D4957A" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M94.500 62.500q3-2.200 5.500-1q2.500-1.200 5.500 1q-5.500 5.500-11 0z" fill="#B3263E"/><path d="M87 57q3 0 4 3-3 1-4-3zM113 57q-3 0-4 3 3 1 4-3z" fill="#DE9A86"/><path d="M106 24C120 24 126 36 124 56C126 74 134 84 131 104C124 106 121 92 120 78C119 62 118 46 106 33C98 42 88 44 83 52C81 66 82 78 76 92C72 102 66 100 68 90C72 78 74 70 74 56C73 34 86 20 106 24Z" fill="#5A3024"/><path d="M106 33C115 42 121 58 122 78M80 50C79 64 78 76 73 88" fill="none" stroke="#7A4735" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="82" cy="62" r="2.300" fill="#D9B26A"/><circle cx="118" cy="62" r="2.300" fill="#D9B26A"/>',
};

const items = {
  W01: {
    kind: 'outer',
    back: '<path d="M72 94C64 190 62 270 56 344H144C138 270 136 190 128 94Z" fill="#A2744A"/>',
    front: '<path d="M88 80C80 87 72 89 67 95C68 150 62 250 54 346L84 350C88 270 90 190 91 150C92 120 92 100 88 80Z" fill="#C4935F"/><path d="M112 80C120 87 128 89 133 95C132 150 138 250 146 346L116 350C112 270 110 190 109 150C108 120 108 100 112 80Z" fill="#C4935F"/><path d="M88 79L76 92L82 108L78 112L91 150C93 122 93 98 88 79ZM112 79L124 92L118 108L122 112L109 150C107 122 107 98 112 79Z" fill="#A2744A"/><path d="M66 206l14 2M134 206l-14 2" fill="none" stroke="#A2744A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="86" cy="172" r="2" fill="#A2744A"/><circle cx="86" cy="192" r="2" fill="#A2744A"/>',
    sleeves: '<path d="M74 98C66 114 58 128 55 142C62 152 70 158 80 163" fill="none" stroke="#C4935F" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M126 98C133 116 137 136 139 156C140 170 141 184 143 198" fill="none" stroke="#C4935F" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>',
    lapels: '<path d="M88 79L76 92L82 108L78 112L91 150C93 122 93 98 88 79ZM112 79L124 92L118 108L122 112L109 150C107 122 107 98 112 79Z" fill="#A2744A"/>',
  },
  W02: {
    kind: 'outer',
    back: '<path d="M72 94C70 150 69 180 68 206H132C131 180 130 150 128 94Z" fill="#453B45"/>',
    front: '<path d="M88 80C80 87 72 89 67 95C69 130 73 165 67 210L93 213C92 185 91 170 91 150C92 120 92 100 88 80Z" fill="#2A232A"/><path d="M112 80C120 87 128 89 133 95C131 130 127 165 133 210L107 213C108 185 109 170 109 150C108 120 108 100 112 80Z" fill="#2A232A"/><path d="M88 79L76 92L82 108L78 112L91 150C93 122 93 98 88 79ZM112 79L124 92L118 108L122 112L109 150C107 122 107 98 112 79Z" fill="#453B45"/><path d="M72 186l14 2M128 186l-14 2" fill="none" stroke="#453B45" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="87" cy="164" r="2" fill="#D9B26A"/>',
    sleeves: '<path d="M74 98C66 114 58 128 55 142C62 152 70 158 80 163" fill="none" stroke="#2A232A" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="M126 98C133 116 137 136 139 156C140 170 141 184 143 198" fill="none" stroke="#2A232A" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>',
    lapels: '<path d="M88 79L76 92L82 108L78 112L91 150C93 122 93 98 88 79ZM112 79L124 92L118 108L122 112L109 150C107 122 107 98 112 79Z" fill="#453B45"/>',
  },
  W03: {
    kind: 'top',
    body: '<path d="M90 82C82 88 74 90 69 95C70 112 77 126 81 140L80 156H120L119 140C123 126 130 112 131 95C126 90 118 88 110 82Q100 92 90 82Z" fill="#211A20"/><path d="M80 104Q86 120 85 136M120 104Q114 120 115 136" fill="none" stroke="#4B4049" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
    sleeves: '<path d="M74 98C66 114 58 128 55 142C62 152 70 158 80 163" fill="none" stroke="#211A20" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M126 98C133 116 137 136 139 156C140 170 141 184 143 198" fill="none" stroke="#211A20" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>',
    collar: '<path d="M91 84C85 88 80 89 76 91L100 110L124 91C120 89 115 88 109 84Z" fill="#211A20"/><path d="M90 72Q100 79 110 72L112 88Q100 98 88 88Z" fill="#211A20"/><path d="M91 79Q100 86 109 79" fill="none" stroke="#4B4049" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  W04: {
    kind: 'top',
    body: '<path d="M90 82C82 88 74 90 69 95C70 112 77 126 81 140L80 156H120L119 140C123 126 130 112 131 95C126 90 118 88 110 82Q100 92 90 82Z" fill="#F4E9DA"/><path d="M80 104Q86 120 85 136M120 104Q114 120 115 136" fill="none" stroke="#D8C6AF" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
    sleeves: '<path d="M74 98C66 114 58 128 55 142C62 152 70 158 80 163" fill="none" stroke="#F4E9DA" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M126 98C133 116 137 136 139 156C140 170 141 184 143 198" fill="none" stroke="#F4E9DA" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>',
    collar: '<path d="M91 84C85 88 80 89 76 91L100 110L124 91C120 89 115 88 109 84Z" fill="#F4E9DA"/><path d="M90 72Q100 79 110 72L112 88Q100 98 88 88Z" fill="#F4E9DA"/><path d="M91 79Q100 86 109 79" fill="none" stroke="#D8C6AF" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  W05: {
    kind: 'top',
    body: '<path d="M90 82C82 88 74 90 69 95C70 112 77 126 81 140L80 156H120L119 140C123 126 130 112 131 95C126 90 118 88 110 82Q100 92 90 82Z" fill="#F8F0E4"/><path d="M80 104Q86 120 85 136M120 104Q114 120 115 136" fill="none" stroke="#D8C6AF" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
    sleeves: '<path d="M74 98C66 114 58 128 55 142C62 152 70 158 80 163" fill="none" stroke="#F8F0E4" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M126 98C133 116 137 136 139 156C140 170 141 184 143 198" fill="none" stroke="#F8F0E4" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  W06: {
    kind: 'top',
    body: '<path d="M90 82C82 88 74 90 69 95C70 112 77 126 81 140L80 156H120L119 140C123 126 130 112 131 95C126 90 118 88 110 82Q100 92 90 82Z" fill="#FFFDFA"/><path d="M80 104Q86 120 85 136M120 104Q114 120 115 136" fill="none" stroke="#DCD3CB" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
    sleeves: '<path d="M74 98C68 110 63 119 60 128" fill="none" stroke="#FFFDFA" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="M126 98C130 109 133 119 135 129" fill="none" stroke="#FFFDFA" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  W07: {
    kind: 'top',
    open: '<path d="M88 80C80 87 72 89 67 95C69 130 73 165 67 206L89 209C89 185 89 170 88 150C89 120 91 100 88 80Z" fill="#A9C6DC"/><path d="M112 80C120 87 128 89 133 95C131 130 127 165 133 206L111 209C111 185 111 170 112 150C111 120 109 100 112 80Z" fill="#A9C6DC"/><path d="M88 79L77 91L84 104L90 92ZM112 79L123 91L116 104L110 92Z" fill="#83A6C1"/><path d="M89 100C90 140 89 175 89 207M111 100C110 140 111 175 111 207" fill="none" stroke="#83A6C1" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M74 98C68 110 63 119 60 128" fill="none" stroke="#A9C6DC" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="M126 98C130 109 133 119 135 129" fill="none" stroke="#A9C6DC" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>',
    body: '<path d="M90 82C82 88 74 90 69 95C70 112 77 126 81 140L80 156H120L119 140C123 126 130 112 131 95C126 90 118 88 110 82Q100 92 90 82Z" fill="#A9C6DC"/><path d="M80 104Q86 120 85 136M120 104Q114 120 115 136" fill="none" stroke="#83A6C1" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
    sleeves: '<path d="M74 98C68 110 63 119 60 128" fill="none" stroke="#A9C6DC" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="M126 98C130 109 133 119 135 129" fill="none" stroke="#A9C6DC" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  W08: {
    kind: 'bottom',
    wide: true,
    draw: '<path d="M81 152H119C126 172 127 205 123 240C121 275 124 335 136 404H105C105 340 103 270 100 222C97 270 95 340 95 404H64C76 335 79 275 77 240C73 205 74 172 81 152Z" fill="#3F5C86"/><path d="M85 215C87 280 82 350 78 398M115 215C113 280 118 350 122 398" fill="none" stroke="#2C4163" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M81 160H119M100 160V184M84 166q3 9-7 13M116 166q-3 9 7 13" fill="none" stroke="#2C4163" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="80" y="151" width="40" height="7" rx="1" fill="#3A211B"/><rect x="96" y="150.500" width="8" height="8" rx="1.500" fill="none" stroke="#D9B26A" stroke-width="1.800"/>',
  },
  W09: {
    kind: 'bottom',
    slim: true,
    draw: '<path d="M81 152H119C126 172 126 205 122 240C122 290 122 340 121 380H110C104 340 103 280 100 222C97 280 98 340 99 380H88C82 340 78 290 78 240C74 205 74 172 81 152Z" fill="#3F5C86"/><path d="M85 210C86 260 89 320 92 376M115 210C114 260 115 320 116 376" fill="none" stroke="#2C4163" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M81 160H119M100 160V184M84 166q3 9-7 13M116 166q-3 9 7 13" fill="none" stroke="#2C4163" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="80" y="151" width="40" height="7" rx="1" fill="#3A211B"/><rect x="96" y="150.500" width="8" height="8" rx="1.500" fill="none" stroke="#D9B26A" stroke-width="1.800"/>',
    tucked: '<path d="M81 152H119C126 172 126 205 122 240C121 268 120 285 119 298H103C102 280 102 262 100 222C98 262 98 280 97 298H83C81 285 80 268 78 240C74 205 74 172 81 152Z" fill="#3F5C86"/><path d="M85 210C86 240 87 270 87 292M115 210C114 240 113 270 113 292" fill="none" stroke="#2C4163" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M81 160H119M100 160V184M84 166q3 9-7 13M116 166q-3 9 7 13" fill="none" stroke="#2C4163" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="80" y="151" width="40" height="7" rx="1" fill="#3A211B"/><rect x="96" y="150.500" width="8" height="8" rx="1.500" fill="none" stroke="#D9B26A" stroke-width="1.800"/>',
  },
  W10: {
    kind: 'bottom',
    wide: true,
    draw: '<path d="M81 152H119C126 172 127 205 123 240C121 275 124 335 136 404H105C105 340 103 270 100 222C97 270 95 340 95 404H64C76 335 79 275 77 240C73 205 74 172 81 152Z" fill="#211A20"/><path d="M85 215C87 280 82 350 78 398M115 215C113 280 118 350 122 398" fill="none" stroke="#4B4049" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M81 160H119M100 160V184M84 166q3 9-7 13M116 166q-3 9 7 13" fill="none" stroke="#4B4049" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="80" y="151" width="40" height="7" rx="1" fill="#3A211B"/><rect x="96" y="150.500" width="8" height="8" rx="1.500" fill="none" stroke="#D9B26A" stroke-width="1.800"/>',
  },
  W11: {
    kind: 'bottom',
    wide: true,
    draw: '<path d="M81 152H119C126 172 127 205 123 240C121 275 124 335 136 404H105C105 340 103 270 100 222C97 270 95 340 95 404H64C76 335 79 275 77 240C73 205 74 172 81 152Z" fill="#E3D3B6"/><path d="M85 215C87 280 82 350 78 398M115 215C113 280 118 350 122 398" fill="none" stroke="#C4B08C" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M81 160H119M100 160V184M84 166q3 9-7 13M116 166q-3 9 7 13" fill="none" stroke="#C4B08C" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="80" y="151" width="40" height="7" rx="1" fill="#3A211B"/><rect x="96" y="150.500" width="8" height="8" rx="1.500" fill="none" stroke="#D9B26A" stroke-width="1.800"/>',
  },
  W12: {
    kind: 'bottom',
    draw: '<path d="M81 150H119C132 190 140 250 146 312Q100 326 54 312C60 250 68 190 81 150Z" fill="#3E5145"/><path d="M88 160C80 210 74 260 70 314M96 160C92 215 90 265 90 318M106 160C110 215 112 265 114 318M113 160C122 210 128 260 132 313" fill="none" stroke="#2B3A31" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  W13: {
    kind: 'dress',
    draw: '<path d="M80 146H120C129 176 130 230 134 306Q100 316 66 306C70 230 71 176 80 146Z" fill="#7A1F36"/><path d="M88 190C84 230 82 270 80 306M112 190C116 230 118 270 120 306M100 200V310" fill="none" stroke="#561225" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
    body: '<path d="M90 82C82 88 74 90 69 95C70 112 77 126 81 140L80 156H120L119 140C123 126 130 112 131 95C126 90 118 88 110 82Q100 92 90 82Z" fill="#7A1F36"/><path d="M80 104Q86 120 85 136M120 104Q114 120 115 136" fill="none" stroke="#561225" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
    sleeves: '<path d="M74 98C66 114 58 128 55 142C62 152 70 158 80 163" fill="none" stroke="#7A1F36" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M126 98C133 116 137 136 139 156C140 170 141 184 143 198" fill="none" stroke="#7A1F36" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>',
    belt: '<rect x="79" y="147" width="42" height="8" rx="1.500" fill="#3F2118"/><rect x="95" y="145.500" width="10" height="11" rx="2" fill="none" stroke="#D9B26A" stroke-width="2"/>',
  },
  W14: {
    kind: 'dress',
    draw: '<path d="M84 96C88 104 94 108 100 110C106 108 112 104 116 96L120 118C120 130 118 140 118 150C128 180 128 210 128 240C132 290 138 340 142 384L118 390C120 335 116 280 106 222C106 290 100 340 98 390Q78 392 66 384C72 330 74 280 74 240C73 210 73 180 82 150C82 140 80 130 80 118Z" fill="#211A20"/><path d="M84 97L88 82M116 97L112 82" fill="none" stroke="#211A20" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M92 130C88 170 86 250 80 380M108 128C104 150 98 170 90 184" fill="none" stroke="#4B4049" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M82 150Q100 156 118 150" fill="none" stroke="#D9B26A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  W15: {
    kind: 'dress',
    draw: '<path d="M84 96C88 104 94 108 100 110C106 108 112 104 116 96L120 118L119 150C132 190 140 240 144 296Q100 312 56 296C60 240 68 190 81 150L80 118Z" fill="#BC5B3C"/><path d="M84 97L88 82M116 97L112 82" fill="none" stroke="#BC5B3C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M88 162C80 210 74 250 71 298M100 160V300M112 162C120 210 126 250 129 298" fill="none" stroke="#96432A" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M81 150Q100 156 119 150" fill="none" stroke="#F0D9B8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  W16: {
    kind: 'dress',
    draw: '<path d="M84 96C88 104 94 108 100 110C106 108 112 104 116 96L120 118L119 150C132 190 140 240 144 296Q100 312 56 296C60 240 68 190 81 150L80 118Z" fill="#FFFDFA"/><path d="M84 97L88 82M116 97L112 82" fill="none" stroke="#FFFDFA" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M88 162C80 210 74 250 71 298M100 160V300M112 162C120 210 126 250 129 298" fill="none" stroke="#DCD3CB" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M81 150Q100 156 119 150" fill="none" stroke="#D9B26A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  W17: {
    kind: 'shoes',
    draw: '<path d="M97 393L88 396C83 403 76 409 73 413H84C89 411 94 405 96 402L97 414h1.8z" fill="#211A20"/><path d="M97 388h-8" fill="none" stroke="#211A20" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M112 393L121 396C126 403 133 409 136 413H125C120 411 115 405 113 402L112 414h-1.8z" fill="#211A20"/><path d="M112 388h8" fill="none" stroke="#211A20" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    foot: '<path d="M97 393L88 396C83 403 76 409 73 413H84C89 411 94 405 96 402L97 414h1.8z" fill="#211A20"/><path d="M112 393L121 396C126 403 133 409 136 413H125C120 411 115 405 113 402L112 414h-1.8z" fill="#211A20"/>',
  },
  W18: {
    kind: 'shoes',
    tall: true,
    draw: '<path d="M81 292H100C101 322 99 360 98.5 388L98.5 396H87.5V388C87 360 80 322 81 292z" fill="#5B3224"/><path d="M98.5 388H87.5C84 401 75 407 72 413H85C89 411 92 407 95.0 404L95.5 414h3.5z" fill="#5B3224"/><path d="M82 296H99" fill="none" stroke="#3F2118" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M91 314C90 340 92 370 92 384" fill="none" stroke="#3F2118" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M102 292H121C122 322 122 360 121.5 388L121.5 396H110.5V388C110 360 101 322 102 292z" fill="#5B3224"/><path d="M110.5 388H121.5C125 401 134 407 137 413H124C120 411 117 407 114.0 404L113.5 414h-3.5z" fill="#5B3224"/><path d="M103 296H120" fill="none" stroke="#3F2118" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M118 314C119 340 117 370 117 384" fill="none" stroke="#3F2118" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
    foot: '<path d="M98.5 388H87.5C84 401 75 407 72 413H85C89 411 92 407 95.0 404L95.5 414h3.5z" fill="#5B3224"/><path d="M110.5 388H121.5C125 401 134 407 137 413H124C120 411 117 407 114.0 404L113.5 414h-3.5z" fill="#5B3224"/>',
  },
  W19: {
    kind: 'shoes',
    tall: true,
    draw: '<path d="M81 292H100C101 322 99 360 98.5 388L98.5 396H87.5V388C87 360 80 322 81 292z" fill="#211A20"/><path d="M98.5 388H87.5C84 401 75 407 72 413H85C89 411 92 411 90.5 410L91 414h8z" fill="#211A20"/><path d="M82 296H99" fill="none" stroke="#4B4049" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M91 314C90 340 92 370 92 384" fill="none" stroke="#4B4049" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M102 292H121C122 322 122 360 121.5 388L121.5 396H110.5V388C110 360 101 322 102 292z" fill="#211A20"/><path d="M110.5 388H121.5C125 401 134 407 137 413H124C120 411 117 411 118.5 410L118 414h-8z" fill="#211A20"/><path d="M103 296H120" fill="none" stroke="#4B4049" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M118 314C119 340 117 370 117 384" fill="none" stroke="#4B4049" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
    foot: '<path d="M98.5 388H87.5C84 401 75 407 72 413H85C89 411 92 411 90.5 410L91 414h8z" fill="#211A20"/><path d="M110.5 388H121.5C125 401 134 407 137 413H124C120 411 117 411 118.5 410L118 414h-8z" fill="#211A20"/>',
  },
  W20: {
    kind: 'shoes',
    draw: '<path d="M88 380H98L88 396C83 402 76 407 73 411H99L98 396Z" fill="#E8B496"/><path d="M100 410H72V414H100Z" fill="#8F5F36"/><path d="M88 390H98M86 410L81 400" fill="none" stroke="#B9814F" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M111 380H121L121 396C126 402 133 407 136 411H110L111 396Z" fill="#E8B496"/><path d="M109 410H137V414H109Z" fill="#8F5F36"/><path d="M111 390H121M123 410L128 400" fill="none" stroke="#B9814F" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>',
    foot: '<path d="M88 380H98L88 396C83 402 76 407 73 411H99L98 396Z" fill="#E8B496"/><path d="M100 410H72V414H100Z" fill="#8F5F36"/><path d="M88 390H98M86 410L81 400" fill="none" stroke="#B9814F" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M111 380H121L121 396C126 402 133 407 136 411H110L111 396Z" fill="#E8B496"/><path d="M109 410H137V414H109Z" fill="#8F5F36"/><path d="M111 390H121M123 410L128 400" fill="none" stroke="#B9814F" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  W21: {
    kind: 'scarf',
    draw: '<path d="M82 80Q100 98 118 80L122 92Q100 114 78 92Z" fill="#7A1F36"/><path d="M103 96L117 93C121 120 122 142 121 166L107 168C108 142 107 118 103 96Z" fill="#7A1F36"/><path d="M84 88Q100 104 116 88M112 108v50" fill="none" stroke="#561225" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M109 168v6M113 168v6M117 167v6" fill="none" stroke="#7A1F36" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  W22: {
    kind: 'bag',
    draw: '<rect x="133" y="203" width="25" height="14" rx="3" fill="#D9B26A"/>',
  },
  W23: {
    kind: 'bag',
    draw: '<path d="M137 218Q144 196 153 218" fill="none" stroke="#8F5F36" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="131" y="216" width="30" height="23" rx="4" fill="#B9814F"/><path d="M131 224Q146 232 161 224" fill="none" stroke="#8F5F36" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="146" cy="228" r="2.200" fill="#D9B26A"/>',
  },
  W24: {
    kind: 'hat',
    draw: '<path d="M56 34C70 26 130 26 144 34C146 42 54 42 56 34Z" fill="#E2C48F"/><path d="M74 32C74 8 86 6 100 8C114 6 126 8 126 32C110 36 90 36 74 32Z" fill="#E2C48F"/><path d="M74 32C90 36 110 36 126 32L126 25C110 29 90 29 74 25Z" fill="#8E2A44"/>',
  },
  W25: {
    kind: 'swim',
    draw: '<path d="M84 96C88 104 94 108 100 110C106 108 112 104 116 96L120 118L119 150C124 168 126 180 124 192C114 192 106 200 100 212C94 200 86 192 76 192C74 180 76 168 81 150L80 118Z" fill="#211A20"/><path d="M84 97L88 82M116 97L112 82" fill="none" stroke="#211A20" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  W26: {
    kind: 'bottom',
    draw: '<path d="M81 152H119C126 170 129 192 131 222L102 226L100 204L98 226L69 222C71 192 74 170 81 152Z" fill="#3F5C86"/><path d="M81 160H119M100 160V204M84 166q3 9-7 13M116 166q-3 9 7 13" fill="none" stroke="#2C4163" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M70 215L98 219M130 215L102 219" fill="none" stroke="#2C4163" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="80" y="151" width="40" height="7" rx="1" fill="#5B3224"/><rect x="96" y="150.500" width="8" height="8" rx="1.500" fill="none" stroke="#D9B26A" stroke-width="1.800"/>',
  },
  W27: {
    kind: 'bottom',
    draw: '<path d="M81 152H119C126 170 129 192 131 222L102 226L100 204L98 226L69 222C71 192 74 170 81 152Z" fill="#FBF6EF"/><path d="M81 160H119M100 160V204M84 166q3 9-7 13M116 166q-3 9 7 13" fill="none" stroke="#CFC3B6" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M70 215L98 219M130 215L102 219" fill="none" stroke="#CFC3B6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="80" y="151" width="40" height="7" rx="1" fill="#5B3224"/><rect x="96" y="150.500" width="8" height="8" rx="1.500" fill="none" stroke="#D9B26A" stroke-width="1.800"/>',
  },
  W28: {
    kind: 'dress',
    draw: '<path d="M84 96C88 104 94 108 100 110C106 108 112 104 116 96L120 118L119 150C128 176 134 204 138 236Q100 250 62 236C66 204 72 176 81 150L80 118Z" fill="#D98E98"/><path d="M84 97L88 82M116 97L112 82" fill="none" stroke="#D98E98" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M86 162C80 190 76 214 74 238M100 162V242M114 162C120 190 124 214 126 238" fill="none" stroke="#B96C78" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M81 150Q100 157 119 150" fill="none" stroke="#B96C78" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  W29: {
    kind: 'dress',
    draw: '<path d="M80 146H120C129 172 134 202 137 236Q100 248 63 236C66 202 71 172 80 146Z" fill="#211A20"/><path d="M88 176C82 200 79 220 78 238M112 176C118 200 121 220 122 238" fill="none" stroke="#4B4049" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
    body: '<path d="M90 82C82 88 74 90 69 95C70 112 77 126 81 140L80 156H120L119 140C123 126 130 112 131 95C126 90 118 88 110 82Q100 92 90 82Z" fill="#211A20"/><path d="M80 104Q86 120 85 136M120 104Q114 120 115 136" fill="none" stroke="#4B4049" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
    sleeves: '<path d="M74 98C66 114 58 128 55 142C62 152 70 158 80 163" fill="none" stroke="#211A20" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M126 98C133 116 137 136 139 156C140 170 141 184 143 198" fill="none" stroke="#211A20" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>',
    belt: '<path d="M80 150Q100 157 120 150" fill="none" stroke="#D9B26A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  },
};

// Returns an SVG element, or null when the look has no clothes that can be drawn.
export function avatar(look) {
  const worn = look.map(({ item_id }) => items[item_id]).filter(Boolean);
  const all = (kind) => worn.filter((item) => item.kind === kind);
  const [dress] = all("dress");
  const [bottom] = all("bottom");
  const [shoes] = all("shoes");
  const [outer] = all("outer");
  const [bag] = all("bag");
  const [swim] = all("swim");
  // A light shirt over a dress, a swimsuit or another top is worn open.
  const openTop = all("top").find((item, i) => item.open && (dress || swim || i > 0));
  const tops = dress ? [] : all("top").filter((item) => item !== openTop);
  if (!dress && !swim && !(bottom && tops.length)) return null;

  const tucked = bottom?.slim && shoes?.tall;
  const footwear = shoes && (bottom?.wide && !dress ? shoes.foot : shoes.draw);
  const lower = dress ? dress.draw : (swim?.draw ?? "") + ((tucked ? bottom.tucked : bottom?.draw) ?? "");
  const upper = dress?.body ? [dress] : tops;
  const collar = tops[0]?.collar;

  const layers = [
    base.back,
    outer?.back,
    bottom?.wide && !dress ? "" : base.legs,
    tucked ? lower + footwear : (footwear ?? "") + (upper.length ? lower : ""),
    outer ? "" : base.arms,
    ...upper.map((item) => item.body + (outer ? "" : item.sleeves)), // A coat hides the sleeves.
    // Dresses with straps go over bare shoulders.
    upper.length ? dress?.belt : base.shoulders + lower,
    collar ?? base.neck,
    openTop?.open,
    outer && outer.front + outer.sleeves,
    base.hands,
    bag?.draw,
    base.face,
    // The high collar covers the neck that belongs to the face.
    collar,
    collar && outer?.lapels,
    ...all("scarf").map((item) => item.draw),
    ...all("hat").map((item) => item.draw),
  ];

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "24 4 154 420");
  svg.setAttribute("class", "avatar");
  svg.setAttribute("aria-hidden", "true"); // The item names are already in the text.
  svg.innerHTML = layers.filter(Boolean).join("");
  return svg;
}

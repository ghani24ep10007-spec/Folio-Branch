import type { StoryWorld } from '../lib/storyEngine';

export const SEED_WORLDS: StoryWorld[] = [
  {
    id: 'glass_cartographer',
    title: 'The Glass Cartographer',
    subtitle: 'A Victorian botanical mystery in four shifting wings',
    genre: 'Gaslamp Mystery',
    premise:
      'Rain hammers the iron dome of the Royal Conservatory. Cartographer Julian Vance has vanished, leaving behind a brass tide-compass and three locked chambers beneath the river.',
    rootSceneId: 'conservatory_atrium',
    activeSceneId: 'conservatory_atrium',
    visitedPath: ['conservatory_atrium'],
    appliedChoiceKeys: [],
    inventory: [
      {
        id: 'brass_compass',
        name: 'Tide-Calibrated Compass',
        category: 'Tool',
        description: 'Etched with tidal markings; its needle trembles toward submerged stone.',
        quantity: 1,
        acquiredAtSceneId: 'conservatory_atrium',
      },
      {
        id: 'wax_letter',
        name: 'Unopened Wax Folio',
        category: 'Document',
        description: 'Addressed in Vance’s sharp calligraphy, sealed with verdigris wax.',
        quantity: 1,
        acquiredAtSceneId: 'conservatory_atrium',
      },
    ],
    characters: [
      {
        id: 'clara_verne',
        name: 'Clara Verne',
        role: 'Archivist & Botanist',
        affinity: 58,
        stance: 'Neutral',
        lastNote: 'Guardedly helpful, watching whether you protect the conservatory’s specimens.',
        monogram: 'CV',
      },
      {
        id: 'inspector_hale',
        name: 'Inspector Arthur Hale',
        role: 'Harbor Magistrate',
        affinity: 42,
        stance: 'Neutral',
        lastNote: 'Impatient for hard evidence; suspects Vance absconded with crown charts.',
        monogram: 'AH',
      },
      {
        id: 'master_horologist',
        name: 'Simeon Bell',
        role: 'Clocktower Horologist',
        affinity: 50,
        stance: 'Neutral',
        lastNote: 'Maintains the river-gate gears; speaks in riddles about alignment.',
        monogram: 'SB',
      },
    ],
    chatHistory: [
      {
        id: 'seed_chat_1',
        role: 'model',
        text: 'Welcome to the Glass Cartographer manuscript. Ask me to brainstorm sensory details, check clue continuity across branches, or test how Clara and Inspector Hale react to your next move.',
        model: 'gemini-4-hydrogen',
        timestamp: '2026-12-13T04:00:00.000Z',
      },
    ],
    scenes: {
      conservatory_atrium: {
        id: 'conservatory_atrium',
        parentId: null,
        title: 'The Rain-Swept Atrium',
        location: 'Royal Glass Conservatory · East Wing',
        prose:
          'Copper lanterns sway beneath iron ribs as rain tattoos the curved glass overhead. On the oak workbench, three brass astrolabes still hum against the faint tremor of the river sluice below, while silver-veined ferns curl toward the warmth.\n\nClara Verne stands beside the potting table, wiping soil from a cedar key-box. Across the damp flagstones, Inspector Hale taps his pocket watch, waiting for you to declare which lead comes first.',
        imageUrl: '/src/assets/images/scene_conservatory_atrium_1797163619392.jpg',
        imagePrompt:
          'Misty Victorian glass botanical conservatory at dusk with brass astrolabes, hanging copper lanterns, and luminescent silver ferns.',
        imageSize: '1K',
        createdAt: '2026-12-13T04:00:00.000Z',
        choices: [
          {
            id: 'c_descend_archive',
            label: 'Follow the compass down to the Sunken Archive',
            summary: 'Trust the tidal needle and inspect the flooded vault beneath the ferns.',
            targetSceneId: 'sunken_archive',
            effects: {
              addItems: [
                {
                  id: 'diving_lantern',
                  name: 'Pressurized Brass Lantern',
                  category: 'Tool',
                  description: 'Burns dry even in damp subterranean air.',
                },
              ],
              relationshipDeltas: [
                {
                  characterId: 'clara_verne',
                  delta: 12,
                  note: 'Relieved you respected the fragile specimens rather than forcing the cabinet.',
                },
                {
                  characterId: 'inspector_hale',
                  delta: -6,
                  note: 'Annoyed you ignored his demand to open the sealed folio immediately.',
                },
              ],
            },
          },
          {
            id: 'c_climb_observatory',
            label: 'Ascend to the Clocktower Observatory',
            summary: 'Meet Simeon Bell before the midnight tidal bell locks the river gates.',
            targetSceneId: 'clocktower_observatory',
            effects: {
              addItems: [
                {
                  id: 'observatory_cipher',
                  name: 'Copper Armillary Key',
                  category: 'Key',
                  description: 'Notched to fit the outer celestial ring of the clocktower.',
                },
              ],
              relationshipDeltas: [
                {
                  characterId: 'master_horologist',
                  delta: 14,
                  note: 'Impressed by your punctuality before the midnight gear shift.',
                },
                {
                  characterId: 'inspector_hale',
                  delta: 6,
                  note: 'Appreciates a methodical sweep of the upper vantage point.',
                },
              ],
            },
          },
          {
            id: 'c_unseal_parlor',
            label: 'Break the wax seal inside the Mapmaker’s Study',
            summary: 'Read Vance’s final letter in private beside the harbor-facing desk.',
            targetSceneId: 'velvet_parlor',
            effects: {
              removeItemIds: ['wax_letter'],
              addItems: [
                {
                  id: 'cipher_chart',
                  name: 'Annotated Sea Chart',
                  category: 'Document',
                  description: 'Shows an uncharted culvert running beneath Pier Four.',
                },
              ],
              relationshipDeltas: [
                {
                  characterId: 'inspector_hale',
                  delta: 10,
                  note: 'Pleased to obtain tangible documentary proof.',
                },
                {
                  characterId: 'clara_verne',
                  delta: -8,
                  note: 'Troubled that you broke Vance’s private seal without her witness.',
                },
              ],
            },
          },
        ],
      },
      sunken_archive: {
        id: 'sunken_archive',
        parentId: 'conservatory_atrium',
        branchLabel: 'Follow the compass down to the Sunken Archive',
        title: 'Echoes in the Sunken Archive',
        location: 'Submerged Vault · Below the Thames Sluice',
        prose:
          'Knee-deep black water mirrors the vaulted marble arches. Warm amber light from suspended diving lamps catches hundreds of leather folios propped safely on carved limestone plinths above the tide line.\n\nClara steps carefully onto the dry causeway behind you, pointing to a freshly inked ledger still drying beside a damp brass bell. Someone descended here less than twenty minutes ago.',
        imageUrl: '/src/assets/images/scene_sunken_archive_1797163618432.jpg',
        imagePrompt:
          'Submerged vaulted marble archive illuminated by warm brass diving lamps, ancient leather folios on stone pedestals above shallow reflective water.',
        imageSize: '1K',
        createdAt: '2026-12-13T04:01:00.000Z',
        choices: [
          {
            id: 'c_archive_to_parlor',
            label: 'Trace the wet bootprints up to the Mapmaker’s Study',
            summary: 'Carry the ledger upstairs before the tide rises another foot.',
            targetSceneId: 'velvet_parlor',
            effects: {
              addItems: [
                {
                  id: 'sluice_ledger',
                  name: 'Sluice Gate Ledger',
                  category: 'Document',
                  description: 'Logs secret midnight passages signed with a cartographer’s mark.',
                },
              ],
              relationshipDeltas: [
                {
                  characterId: 'clara_verne',
                  delta: 8,
                  note: 'Trusts your instincts after safeguarding the dry folios.',
                },
              ],
            },
          },
          {
            id: 'c_archive_to_observatory',
            label: 'Sound the brass bell to signal the Clocktower',
            summary: 'Coordinate with Simeon Bell to reverse the sluice gears.',
            targetSceneId: 'clocktower_observatory',
            effects: {
              relationshipDeltas: [
                {
                  characterId: 'master_horologist',
                  delta: 10,
                  note: 'Heard your rhythmic chime and held the main escapement.',
                },
              ],
            },
          },
        ],
      },
      clocktower_observatory: {
        id: 'clocktower_observatory',
        parentId: 'conservatory_atrium',
        branchLabel: 'Ascend to the Clocktower Observatory',
        title: 'The Celestial Escapement',
        location: 'West Clocktower · Armillary Chamber',
        prose:
          'Wind whistles past the lancet window, carrying the scent of coal smoke and river fog. Above the oak gallery, a copper armillary sphere rotates slowly on oiled brass teeth, casting shifting constellation shadows across Simeon Bell’s worktable.\n\nThrough the tall arched glass, you spot a lantern blinking twice on the distant river quay—three short flashes followed by one long sweep.',
        imageUrl: '/src/assets/images/scene_clocktower_observatory_1797163619420.jpg',
        imagePrompt:
          'High-altitude stone clocktower observatory with rotating copper armillary sphere and brass gears overlooking a fog-draped river city at twilight.',
        imageSize: '1K',
        createdAt: '2026-12-13T04:02:00.000Z',
        choices: [
          {
            id: 'c_obs_to_parlor',
            label: 'Cross the skybridge to the Mapmaker’s Study',
            summary: 'Compare the star-chart bearings with Vance’s desk charts.',
            targetSceneId: 'velvet_parlor',
            effects: {
              relationshipDeltas: [
                {
                  characterId: 'master_horologist',
                  delta: 6,
                  note: 'Lent you his brass sighting monocle for the harbor bearings.',
                },
              ],
              addItems: [
                {
                  id: 'sighting_monocle',
                  name: 'Horologist’s Monocle',
                  category: 'Relic',
                  description: 'Etched crosshair lens calibrated for harbor signal lamps.',
                },
              ],
            },
          },
          {
            id: 'c_obs_to_archive',
            label: 'Use the Copper Armillary Key to open the vault lift',
            summary: 'Descend straight into the Sunken Archive via the counterweight shaft.',
            targetSceneId: 'sunken_archive',
            requiredItemId: 'observatory_cipher',
            effects: {
              removeItemIds: ['observatory_cipher'],
              relationshipDeltas: [
                {
                  characterId: 'clara_verne',
                  delta: 10,
                  note: 'Astonished by the hidden lift access behind the marble plinth.',
                },
              ],
            },
          },
        ],
      },
      velvet_parlor: {
        id: 'velvet_parlor',
        parentId: 'conservatory_atrium',
        branchLabel: 'Break the wax seal inside the Mapmaker’s Study',
        title: 'Vance’s Candlelit Study',
        location: 'Conservatory Annex · Upper Map Room',
        prose:
          'Tall walnut shelves smell of cedar shavings, beeswax, and sea salt. A freshly trimmed quill rests beside an inkwell still glistening on an unrolled coastal chart, while tall ships ride quietly beyond the moonlit harbor panes.\n\nSomeone marked Pier Four in red vermilion ink—alongside a warning: "Do not let Hale board the packet ship alone."',
        imageUrl: '/src/assets/images/scene_velvet_parlor_1797163617824.jpg',
        imagePrompt:
          'Candlelit cartographer and apothecary study with walnut bookshelves, rolled sea charts, wax-sealed letters, glass vials, and brass compass.',
        imageSize: '1K',
        createdAt: '2026-12-13T04:03:00.000Z',
        choices: [
          {
            id: 'c_parlor_to_archive',
            label: 'Test the sea chart markings in the Sunken Archive',
            summary: 'Follow the vermilion culvert line down to the flooded marble vault.',
            targetSceneId: 'sunken_archive',
            effects: {
              relationshipDeltas: [
                {
                  characterId: 'clara_verne',
                  delta: 9,
                  note: 'Appreciates that you shared the culvert coordinates with her.',
                },
              ],
            },
          },
          {
            id: 'c_parlor_to_pier',
            label: 'Slip out to Pier Four before the packet ship departs',
            summary: 'Confront the midnight departure in the harbor fog.',
            targetSceneId: 'harbor_pier',
            effects: {
              relationshipDeltas: [
                {
                  characterId: 'inspector_hale',
                  delta: -10,
                  note: 'Furious when he realizes you left him behind at the annex.',
                },
              ],
            },
          },
        ],
      },
      harbor_pier: {
        id: 'harbor_pier',
        parentId: 'velvet_parlor',
        branchLabel: 'Slip out to Pier Four before the packet ship departs',
        title: 'Midnight at Pier Four',
        location: 'Port Vesper Quay · Iron Mooring',
        prose:
          'Gaslamps smear amber reflections across the wet cobblestones as iron chains groan against the tide. Out of the sea fog looms the dark hull of The Sea Nymph, steam curling from its brass funnel.\n\nA silhouette in a heavy oilskin coat waits beside the gangplank, holding a twin compass that clicks in unison with yours.',
        imageUrl: '/src/assets/images/scene_iron_bridge_1797163619318.jpg',
        imagePrompt:
          'Rain-slicked cobblestone harbor pier at midnight with wrought-iron gaslamps, mooring chains, and a steam packet ship emerging from fog.',
        imageSize: '1K',
        createdAt: '2026-12-13T04:04:00.000Z',
        choices: [
          {
            id: 'c_pier_hail',
            label: 'Raise your lantern and hail the figure by name',
            summary: 'Step into the gaslight to reveal whether Vance is friend or fugitive.',
            targetSceneId: 'sunken_archive',
            effects: {
              relationshipDeltas: [
                {
                  characterId: 'clara_verne',
                  delta: 6,
                  note: 'Followed your signal lantern across the wet quay.',
                },
              ],
            },
          },
        ],
      },
    },
  },
  {
    id: 'ashes_port_vesper',
    title: 'Ashes of Port Vesper',
    subtitle: 'A maritime smuggling & allegiance chronicle',
    genre: 'Maritime Noir',
    premise:
      'At midnight on Pier Four, a quarantine packet ship arrives without a manifest. You have one hour before the harbor blockade closes.',
    rootSceneId: 'vesper_pier',
    activeSceneId: 'vesper_pier',
    visitedPath: ['vesper_pier'],
    appliedChoiceKeys: [],
    inventory: [
      {
        id: 'harbor_pass',
        name: 'Stamped Dockyard Pass',
        category: 'Document',
        description: 'Countersigned by the night harbormaster; grants pier access until dawn.',
        quantity: 1,
        acquiredAtSceneId: 'vesper_pier',
      },
    ],
    characters: [
      {
        id: 'captain_maren',
        name: 'Captain Maren Solis',
        role: 'Packet Ship Master',
        affinity: 46,
        stance: 'Neutral',
        lastNote: 'Keeps one hand on the gangplank rope; weighs every question carefully.',
        monogram: 'MS',
      },
      {
        id: 'broker_kestrel',
        name: 'Elias Kestrel',
        role: 'Customs Broker',
        affinity: 62,
        stance: 'Neutral',
        lastNote: 'Owes you a favor from last winter’s icebound convoy.',
        monogram: 'EK',
      },
    ],
    chatHistory: [
      {
        id: 'seed_vesper_chat_1',
        role: 'model',
        text: 'Ready to co-write Ashes of Port Vesper. Ask for maritime noir dialogue twists, smuggling clues, or let fast AI spin the next harbor encounter.',
        model: 'gemini-4-hydrogen',
        timestamp: '2026-12-13T04:00:00.000Z',
      },
    ],
    scenes: {
      vesper_pier: {
        id: 'vesper_pier',
        parentId: null,
        title: 'Arrival of The Sea Nymph',
        location: 'Port Vesper · Pier Four',
        prose:
          'Salt fog blankets the granite bollards as heavy iron chains creak beneath the swell. The Sea Nymph noses silently along the timber pilings, her deck lamps hooded in amber glass.\n\nCaptain Maren Solis leans over the rail, studying your stamped dockyard pass while Elias Kestrel signals from the shadowed customs shed.',
        imageUrl: '/src/assets/images/scene_iron_bridge_1797163619318.jpg',
        imagePrompt:
          'Rain-slicked cobblestone harbor pier at midnight with wrought-iron gaslamps, mooring chains, and a steam packet ship emerging from dense sea fog.',
        imageSize: '1K',
        createdAt: '2026-12-13T04:00:00.000Z',
        choices: [
          {
            id: 'v_board_parlor',
            label: 'Step into the Captain’s Chart Cabin',
            summary: 'Inspect the unsealed cargo manifest away from customs eyes.',
            targetSceneId: 'vesper_cabin',
            effects: {
              addItems: [
                {
                  id: 'silver_manifest',
                  name: 'Blank Cargo Manifest',
                  category: 'Document',
                  description: 'Watermarked with the Vesper guild crest, unsigned.',
                },
              ],
              relationshipDeltas: [
                {
                  characterId: 'captain_maren',
                  delta: 14,
                  note: 'Appreciated your discretion in meeting aboard.',
                },
                {
                  characterId: 'broker_kestrel',
                  delta: -8,
                  note: 'Suspicious that you bypassed the customs shed.',
                },
              ],
            },
          },
          {
            id: 'v_check_tower',
            label: 'Signal the Harbor Bell Tower first',
            summary: 'Alert the watchmen and lock down the outer tide-gate.',
            targetSceneId: 'vesper_tower',
            effects: {
              relationshipDeltas: [
                {
                  characterId: 'broker_kestrel',
                  delta: 12,
                  note: 'Relieved you kept the harbor protocol intact.',
                },
                {
                  characterId: 'captain_maren',
                  delta: -12,
                  note: 'Resents the blockade horn sounding over her bow.',
                },
              ],
            },
          },
        ],
      },
      vesper_cabin: {
        id: 'vesper_cabin',
        parentId: 'vesper_pier',
        branchLabel: 'Step into the Captain’s Chart Cabin',
        title: 'The Chart Table Bargain',
        location: 'The Sea Nymph · Stern Cabin',
        prose:
          'A single tallow candle pools light over rolled sea charts, glass apothecary phials, and a brass divider. Captain Maren shuts the oak door and slides a cedar case across the chart.\n\n"Two crates never made the ledger," she says quietly. "Help me clear customs before dawn, and the eastern route belongs to us both."',
        imageUrl: '/src/assets/images/scene_velvet_parlor_1797163617824.jpg',
        imagePrompt:
          'Candlelit wooden ship captain chart cabin with rolled sea charts, wax-sealed letters, glass vials, and brass compass.',
        imageSize: '1K',
        createdAt: '2026-12-13T04:01:00.000Z',
        choices: [
          {
            id: 'v_cabin_to_tower',
            label: 'Take the back stairs to the Harbor Bell Tower',
            summary: 'Use the blank manifest to forge a quarantine clearance.',
            targetSceneId: 'vesper_tower',
          },
        ],
      },
      vesper_tower: {
        id: 'vesper_tower',
        parentId: 'vesper_pier',
        branchLabel: 'Signal the Harbor Bell Tower first',
        title: 'Above the Harbor Fog',
        location: 'Port Vesper · Signal Belfry',
        prose:
          'From the stone belfry, the whole crescent of Port Vesper glows faintly beneath drifting mist. Copper gears tick steadily behind the harbor clockface as Elias Kestrel climbs the spiral stair to meet you.\n\n"The Nymph’s hold isn’t carrying spice," Elias whispers, catching his breath. "It’s carrying the archive’s missing bronze plates."',
        imageUrl: '/src/assets/images/scene_clocktower_observatory_1797163619420.jpg',
        imagePrompt:
          'Stone clocktower belfry overlooking a fog-draped European river harbor city at night.',
        imageSize: '1K',
        createdAt: '2026-12-13T04:02:00.000Z',
        choices: [],
      },
    },
  },
];

export function cloneSeedWorld(worldId: string): StoryWorld {
  const found = SEED_WORLDS.find((w) => w.id === worldId) ?? SEED_WORLDS[0];
  return JSON.parse(JSON.stringify(found)) as StoryWorld;
}

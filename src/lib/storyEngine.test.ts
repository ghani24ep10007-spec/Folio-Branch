import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendAiScene,
  applyInventoryEffects,
  applyRelationshipEffects,
  buildBranchTree,
  clampAffinity,
  exportStoryMarkdown,
  getAffinityTier,
  isChoiceAvailable,
  jumpToScene,
  selectPrewrittenChoice,
  updateSceneIllustration,
} from './storyEngine';
import { cloneSeedWorld } from '../data/seedStories';

test('clampAffinity and getAffinityTier map scores accurately', () => {
  assert.equal(clampAffinity(-15), 0);
  assert.equal(clampAffinity(140), 100);
  assert.equal(getAffinityTier(10), 'Hostile');
  assert.equal(getAffinityTier(30), 'Wary');
  assert.equal(getAffinityTier(50), 'Neutral');
  assert.equal(getAffinityTier(75), 'Trusted');
  assert.equal(getAffinityTier(95), 'Devoted');
});

test('selectPrewrittenChoice transitions scene, updates inventory and relationships once', () => {
  const world = cloneSeedWorld('glass_cartographer');
  const next = selectPrewrittenChoice(world, 'c_descend_archive');

  assert.equal(next.activeSceneId, 'sunken_archive');
  assert.deepEqual(next.visitedPath, ['conservatory_atrium', 'sunken_archive']);
  assert.ok(next.inventory.some((item) => item.id === 'diving_lantern'));

  const clara = next.characters.find((c) => c.id === 'clara_verne');
  assert.equal(clara?.affinity, 70);
  assert.equal(clara?.stance, 'Trusted');

  // Revisiting and re-picking the same choice should not duplicate deltas
  const jumpedBack = jumpToScene(next, 'conservatory_atrium');
  const rePicked = selectPrewrittenChoice(jumpedBack, 'c_descend_archive');
  const claraAfter = rePicked.characters.find((c) => c.id === 'clara_verne');
  assert.equal(claraAfter?.affinity, 70);
});

test('isChoiceAvailable enforces required inventory items', () => {
  const world = cloneSeedWorld('glass_cartographer');
  const obsWorld = selectPrewrittenChoice(world, 'c_climb_observatory');
  const obsScene = obsWorld.scenes[obsWorld.activeSceneId];
  const liftChoice = obsScene.choices.find((c) => c.id === 'c_obs_to_archive');
  assert.ok(liftChoice);

  // Has key from c_climb_observatory
  assert.equal(
    isChoiceAvailable(liftChoice, obsWorld.inventory, obsWorld.characters).available,
    true
  );

  // Remove key and verify gated
  const { nextInventory } = applyInventoryEffects(obsWorld.inventory, [], ['observatory_cipher']);
  const check = isChoiceAvailable(liftChoice, nextInventory, obsWorld.characters);
  assert.equal(check.available, false);
  assert.match(check.reason ?? '', /Requires item/);
});

test('appendAiScene adds new branching node and applies state deltas', () => {
  const world = cloneSeedWorld('glass_cartographer');
  const updated = appendAiScene(
    world,
    'Inspect the hidden brass grate',
    {
      title: 'Beneath the Iron Grate',
      location: 'Conservatory Drainage Tunnel',
      prose: 'Cold mist rises through the cast-iron bars.\n\nYou spot a silver ring wedged in the mortar.',
      imagePrompt: 'Misty Victorian brick tunnel with a silver ring glinting by lantern light.',
      addItems: [
        {
          id: 'silver_signet',
          name: 'Silver Signet Ring',
          category: 'Relic',
          description: 'Engraved with the Royal Conservatory crest.',
        },
      ],
      removeItemIds: ['wax_letter'],
      relationshipDeltas: [
        {
          characterId: 'clara_verne',
          delta: 7,
          note: 'Surprised you found the drainage passage.',
        },
      ],
      choices: [
        { label: 'Wade deeper', summary: 'Follow the echo toward the river.' },
        { label: 'Return to atrium', summary: 'Report your discovery.' },
      ],
    },
    '/src/assets/images/scene_conservatory_atrium_1797163619392.jpg',
    'scene_ai_test_1'
  );

  assert.equal(updated.activeSceneId, 'scene_ai_test_1');
  assert.equal(updated.visitedPath.length, 2);
  assert.ok(updated.inventory.some((i) => i.id === 'silver_signet'));
  assert.equal(updated.inventory.some((i) => i.id === 'wax_letter'), false);
  assert.equal(updated.characters.find((c) => c.id === 'clara_verne')?.affinity, 65);
  assert.equal(updated.scenes['scene_ai_test_1'].choices.length, 2);
});

test('buildBranchTree, updateSceneIllustration, and exportStoryMarkdown work cleanly', () => {
  const world = cloneSeedWorld('glass_cartographer');
  const branched = selectPrewrittenChoice(world, 'c_unseal_parlor');
  const illustrated = updateSceneIllustration(
    branched,
    'velvet_parlor',
    'data:image/png;base64,ABC',
    '4K',
    'Custom candlelit desk'
  );

  assert.equal(illustrated.scenes['velvet_parlor'].imageSize, '4K');
  assert.equal(illustrated.scenes['velvet_parlor'].imageUrl, 'data:image/png;base64,ABC');

  const tree = buildBranchTree(illustrated);
  assert.ok(tree);
  assert.equal(tree.scene.id, 'conservatory_atrium');
  assert.equal(tree.isOnActivePath, true);
  assert.ok(tree.children.some((c) => c.scene.id === 'velvet_parlor' && c.isActive));

  const md = exportStoryMarkdown(illustrated);
  assert.match(md, /The Glass Cartographer/);
  assert.match(md, /Vance’s Candlelit Study/);
  assert.match(md, /Annotated Sea Chart/);
});

test('applyRelationshipEffects handles unknown characters safely', () => {
  const world = cloneSeedWorld('ashes_port_vesper');
  const { nextCharacters, changesSummary } = applyRelationshipEffects(world.characters, [
    { characterId: 'nonexistent_npc', delta: 20, note: 'Ignored' },
    { characterId: 'captain_maren', delta: -10, note: 'Tension rises' },
  ]);

  assert.equal(changesSummary.length, 1);
  assert.equal(nextCharacters.find((c) => c.id === 'captain_maren')?.affinity, 36);
  assert.equal(nextCharacters.find((c) => c.id === 'captain_maren')?.stance, 'Wary');
});

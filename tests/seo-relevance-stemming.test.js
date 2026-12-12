// FS AI — internal-link relevance: light stemming + topical short
// tokens (2026-12-12, article upgrades round 3).
//
// Genuinely relevant links failed internal-links mechanically:
// "saves" != "save" (#3 -> #6), "buying" != "buy" (#16 -> #15), and
// titleKeywords dropped the 2-letter topic itself ("ai", #13 <-> #14).
// The fix stems title keywords for COMPARISON (seo.js stemKeyword)
// and allowlists ai/ev — generic words stay filtered on the raw
// token, and zero topical overlap still fails honestly (#9-type).
// Run: node --test tests/seo-relevance-stemming.test.js
'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { isInternalLinkRelevant } = require('../backend/publishing/divisions.js');
const { stemKeyword, titleKeywords, isMisleadingAnchor } = require('../backend/agents/autonomy/seo.js');

const rel = (divisionId, title, targetTitle, targetDivisionId = divisionId) => isInternalLinkRelevant(
  { division_id: divisionId, title },
  { division_id: targetDivisionId, title: targetTitle },
);

describe('stemKeyword', () => {
  it('normalises save/saves/saving to one stem', () => {
    assert.equal(stemKeyword('saves'), stemKeyword('save'));
    assert.equal(stemKeyword('saving'), stemKeyword('save'));
    assert.equal(stemKeyword('saved'), stemKeyword('save'));
  });

  it('normalises buy/buying and charge forms', () => {
    assert.equal(stemKeyword('buying'), stemKeyword('buy'));
    assert.equal(stemKeyword('charging'), stemKeyword('charges'));
    assert.equal(stemKeyword('charger'), stemKeyword('charging'));
  });

  it('handles ies, doubled consonants and stacked suffixes', () => {
    assert.equal(stemKeyword('batteries'), stemKeyword('battery'));
    assert.equal(stemKeyword('running'), stemKeyword('run'));
    assert.equal(stemKeyword('numbers'), stemKeyword('number'));
    assert.equal(stemKeyword('matters'), stemKeyword('matter'));
  });

  it('leaves short topical tokens intact', () => {
    assert.equal(stemKeyword('ai'), 'ai');
    assert.equal(stemKeyword('ev'), 'ev');
  });

  it('does not collapse unrelated words', () => {
    assert.notEqual(stemKeyword('saving'), stemKeyword('budgeting'));
    assert.notEqual(stemKeyword('workout'), stemKeyword('fitness'));
    assert.notEqual(stemKeyword('ev'), stemKeyword('electric'));
  });
});

describe('titleKeywords topical short tokens', () => {
  it('keeps ai and ev, drops other short words and stopwords', () => {
    assert.ok(titleKeywords('What Is AI? A Plain-English Guide').includes('ai'));
    assert.ok(titleKeywords('EV Charging at Home').includes('ev'));
    assert.ok(!titleKeywords('Go to a Gym in May').includes('go'));
    assert.ok(!titleKeywords('Go to a Gym in May').includes('to'));
  });
});

describe('isInternalLinkRelevant with stemming + ai/ev', () => {
  it('save/saves match (#3 <-> #6)', () => {
    assert.equal(rel(1, 'Hybrid vs Petrol: Which Saves You More in 2026?', 'Fuel Economy: 15 Proven Ways to Save Fuel'), true);
    assert.equal(rel(1, 'Fuel Economy: 15 Proven Ways to Save Fuel', 'Hybrid vs Petrol: Which Saves You More in 2026?'), true);
  });

  it('buy/buying match (#16 -> #15)', () => {
    assert.equal(rel(3, 'Laptop vs Tablet: Which One Should You Buy?', 'Smartphone Buying Guide 2026: What Matters Most'), true);
  });

  it('ai/ai match (#13 <-> #14)', () => {
    assert.equal(rel(2, 'What Is AI? A Plain-English Guide for Beginners', '7 Free AI Tools That Actually Save Time'), true);
    assert.equal(rel(2, '7 Free AI Tools That Actually Save Time', 'What Is AI? A Plain-English Guide for Beginners'), true);
  });

  it('ev/ev match', () => {
    assert.equal(rel(1, 'EV Charging at Home: A Complete Beginner Guide', 'EV Battery Care in Winter'), true);
  });

  it('generic words alone still do NOT establish relevance', () => {
    assert.equal(rel(1, 'Best Car Guide: Top Tips and Ways', 'Best Motorcycle Guide: Top Tips and Ways'), false);
    assert.equal(rel(3, 'Smartphone Buying Guide 2026', 'Robot Vacuum Buying Guide 2026'), true, 'buying is topical, guide is not the match');
    assert.equal(rel(3, 'A Simple Guide to Phones', 'A Simple Guide to Laptops'), false);
  });

  it('zero topical overlap still fails honestly (#9/#18/#23-type)', () => {
    assert.equal(rel(1, 'How to Diagnose Common Engine Noises', 'How to Read Your Car Warning Lights'), false);
    assert.equal(rel(4, 'How to Start Saving With a Small Income', 'Monthly Budgeting: The 50/30/20 Rule Explained'), false);
    assert.equal(rel(7, 'Home Workout Basics: No Equipment Needed', 'Walking for Health: A Beginner Fitness Guide'), false);
    assert.equal(rel(1, 'EV Charging at Home: A Complete Beginner Guide', 'Electric Vehicle Range: What the Numbers Really Mean'), false, 'ev is not a synonym for electric — no stemming can invent that overlap');
  });

  it('another division still fails even with a stem match', () => {
    assert.equal(rel(1, 'Which Saves You More?', 'Ways to Save Fuel', 4), false);
  });

  it('anchor check stems too: "saving" names a "Save" target', () => {
    assert.equal(isMisleadingAnchor('Saving fuel every week', 'Fuel Economy: 15 Proven Ways to Save Fuel'), false);
    assert.equal(isMisleadingAnchor('Click here for cheap holidays', 'Fuel Economy: 15 Proven Ways to Save Fuel'), true);
  });
});

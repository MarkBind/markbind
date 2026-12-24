import { HighlightRule, HIGHLIGHT_TYPES }
  from '../../../../../src/lib/markdown-it/highlight/HighlightRule.js';
import { HighlightRuleComponent }
  from '../../../../../src/lib/markdown-it/highlight/HighlightRuleComponent.js';

describe('parseAllRules', () => {
  test('parses multiple rules correctly', () => {
    const allRules = '3,4-5';
    const rules = HighlightRule.parseAllRules(allRules, 0, 'line1\nline2\nline3\nline4\nline5\n');
    expect(rules).toHaveLength(2);
    expect(rules[0]).toBeInstanceOf(HighlightRule);
    expect(rules[0].getHighlightType(3)[0].highlightType).toBe(HIGHLIGHT_TYPES.WholeText);
    expect(rules[1]).toBeInstanceOf(HighlightRule);
    expect(rules[1].getHighlightType(4)[0].highlightType).toBe(HIGHLIGHT_TYPES.WholeText);
    expect(rules[1].getHighlightType(5)[0].highlightType).toBe(HIGHLIGHT_TYPES.WholeText);
  });

  test('ignores invalid rules', () => {
    const allRules = 'invalid,3-4';
    const rules = HighlightRule.parseAllRules(allRules, 0, 'line1\nline2\nline3\nline4\n');
    expect(rules).toHaveLength(1);
    expect(rules[0].getHighlightType(3)[0].highlightType).toBe(HIGHLIGHT_TYPES.WholeText);
    expect(rules[0].getHighlightType(4)[0].highlightType).toBe(HIGHLIGHT_TYPES.WholeText);
  });
});

describe('splitByChar', () => {
  test('splits string correctly', () => {
    const splitResult = HighlightRule.splitByChar('3-4,5', ',');
    expect(splitResult).toEqual(['3-4', '5']);
  });

  test('ignores commas inside quoted strings', () => {
    const splitResult = HighlightRule.splitByChar("3-4,'5,6',7", ',');
    expect(splitResult).toEqual(['3-4', "'5,6'", '7']);
  });

  test('handles escaped quotes in strings', () => {
    const splitResult = HighlightRule.splitByChar("3-4,'5\\',6',7", ',');
    expect(splitResult).toEqual(['3-4', "'5\\',6'", '7']);
  });
});

describe('parseRule', () => {
  test('parses a valid rule correctly', () => {
    const rule = HighlightRule.parseRule('3-4', 0, ['line1', 'line2', 'line3', 'line4']);
    expect(rule).toBeInstanceOf(HighlightRule);
    const castedRule = rule as HighlightRule;
    expect(castedRule.ruleComponents).toHaveLength(2);
  });

  test('returns null for an invalid rule', () => {
    const rule = HighlightRule.parseRule('invalid', 0, ['line1', 'line2']);
    expect(rule).toBeNull();
  });
});

describe('findInvalidRules', () => {
  const tokenContent = "alpha one two\n  beta it's a@b\ngamma\ndelta a,b\nepsilon\n";

  test.each([
    // Single-line forms
    '3', '5', "1['alpha']", '1[1:5]', '2[10:]', '3[:20]', '+3[1:4]',
    '5[2::4]', '2[1::]', '3[::5]', '4[:]',
    // Ranges of lines
    '2-4', '1[:]-5', '2-4[:]', '2[2:]-4', '2-4[:17]', '2[1::]-4', '2-4[::3]', '2-2',
    // Color names, shorthands and hex codes
    '3@red', '3@r', '3@#FFF', '3@#ff0000', '3@#ff0000ff', '3@rde', '1-3@b',
    // Spacing and empty rules
    ' 3 ', '1, 3', '1 - 3', '1@red , 3', '1,', '1,,3',
    // Quoted parts and escaped quotes
    "4['a,b']", "4['a-b']", "2['a@b']", "2['a@b']@r", "2['it\\'s']", "1['']", '1["alpha"]',
    // Empty attribute values
    '', ' ',
  ])('accepts documented rule %s', (rule) => {
    expect(HighlightRule.findInvalidRules(rule, 0, tokenContent)).toEqual([]);
  });

  test.each([
    // Unclosed or unescaped quotes
    "1['I have]", "1['alpha],3", "1['alpha],2['beta']", "2['it's']", "2['it's'],3", "2['a\\\\'],3",
    // Double-quoted parts split by the parser
    '4["a-b"]', '2["it\'s"],3',
    // Extra text and malformed ranges
    '1[alpha]', 'abc', '1;3', '1 3', '1[0:3]x', 'x1[0:3]', '1-', '-1',
    '1-3-5', '1[0-3]', '1.5', '0x2', "'1'",
    // Anything but a color after "@"
    '1@', '1@red 2', '1@red;2', '1@r[0:3]', '1@r-3', '1@red@blue',
    '1@#xyz', '1@ r', '1@rgb(255 0 0)', "1['a']@r 2['I have]",
    // "+" where it has no meaning
    '+1', '+1[0::2]', "+1['alpha']",
  ])('reports malformed rule %s', (rule) => {
    expect(HighlightRule.findInvalidRules(rule, 0, tokenContent))
      .toEqual([{ rule, reason: 'its syntax is incorrect' }]);
  });

  test.each([
    // Reversed line, character and word ranges
    '3-1', '1[5:2]', '1[3:3]', '1[2::1]', '1[1::1]',
    // Empty slices with an omitted start
    '1[:0]', '+1[:0]', '1[::0]',
    // Reversed slices at either end of a line range
    '1[5:2]-3', '1-3[5:2]',
  ])('reports reversed range %s', (rule) => {
    expect(HighlightRule.findInvalidRules(rule, 0, tokenContent))
      .toEqual([{ rule, reason: 'its range ends before it starts' }]);
  });

  test('reports lines that are not in the code block', () => {
    expect(HighlightRule.findInvalidRules('0,9,2-9', 0, tokenContent)).toEqual([
      { rule: '0', reason: 'the code block has no line 0' },
      { rule: '9', reason: 'the code block has no line 9' },
      { rule: '2-9', reason: 'the code block has no line 9' },
    ]);
    expect(HighlightRule.findInvalidRules('1', 0, ''))
      .toEqual([{ rule: '1', reason: 'the code block has no line 1' }]);
  });

  test('checks lines against start-from', () => {
    expect(HighlightRule.findInvalidRules('5,6,10,11', -5, tokenContent)).toEqual([
      { rule: '5', reason: 'the code block has no line 5' },
      { rule: '11', reason: 'the code block has no line 11' },
    ]);
  });

  test('reports only the invalid rules', () => {
    expect(HighlightRule.findInvalidRules('abc, 3, 9', 0, tokenContent)).toEqual([
      { rule: 'abc', reason: 'its syntax is incorrect' },
      { rule: '9', reason: 'the code block has no line 9' },
    ]);
  });

  test('reports both halves of a double-quoted part that contains a comma', () => {
    expect(HighlightRule.findInvalidRules('4["a,b"]', 0, tokenContent)).toEqual([
      { rule: '4["a', reason: 'its syntax is incorrect' },
      { rule: 'b"]', reason: 'its syntax is incorrect' },
    ]);
  });

  test('accepts every pair of documented forms, and the parser highlights the whole range', () => {
    const endings = ['', '[:]', '[::]', '[1:]', '[:3]', '[1:3]', '[1::]', '[::1]', '[0::1]', "['a']"];
    endings.forEach((startEnding) => {
      endings.forEach((endEnding) => {
        const rule = `2${startEnding}-4${endEnding}`;
        expect(HighlightRule.findInvalidRules(rule, 0, tokenContent)).toEqual([]);
        const rules = HighlightRule.parseAllRules(rule, 0, tokenContent);
        expect(rules).toHaveLength(1);
        const highlightedLines = [1, 2, 3, 4, 5].filter(line => rules[0].shouldApplyHighlight(line));
        expect(highlightedLines).toEqual([2, 3, 4]);
      });
    });
  });
});

describe('shouldApplyHighlight', () => {
  const rules = HighlightRule.parseAllRules('3-4', 0, 'line1\nline2\nline3\nline4\nline5\n');
  const rule = rules[0];

  const singleLineRules = HighlightRule.parseAllRules('3', 0, 'line1\nline2\nline3\nline4\n');
  const singleLineRule = singleLineRules[0];

  test('returns true within the line range', () => {
    expect(rule.shouldApplyHighlight(3)).toBeTruthy();
    expect(rule.shouldApplyHighlight(4)).toBeTruthy();
  });

  test('returns false outside the line range', () => {
    expect(rule.shouldApplyHighlight(2)).toBeFalsy();
    expect(rule.shouldApplyHighlight(5)).toBeFalsy();
  });

  test('returns true for exact line match', () => {
    expect(singleLineRule.shouldApplyHighlight(3)).toBeTruthy();
  });

  // Here we test boundary values
  test('returns false for other line numbers', () => {
    expect(singleLineRule.shouldApplyHighlight(2)).toBeFalsy();
    expect(singleLineRule.shouldApplyHighlight(4)).toBeFalsy();
  });
});

describe('getHighlightType', () => {
  const rules = HighlightRule.parseAllRules(
    '3,4[1:5],1[:]-2,6-8,9[:]', 0, 'line1\nline2\nline3\nline4\nline5\nline6\nline7\nline8\nline9\n',
  );
  const wholeTextRule = rules[0];
  const partialTextRule = rules[1];
  const wholeLinesRule = rules[2];
  const wholeTextsRule = rules[3];
  const wholeLineRule = rules[4];

  test('returns WholeLine for two lines', () => {
    expect(wholeLinesRule.getHighlightType(1)[0].highlightType).toBe(HIGHLIGHT_TYPES.WholeLine);
    expect(wholeLinesRule.getHighlightType(2)[0].highlightType).toBe(HIGHLIGHT_TYPES.WholeLine);
  });

  test('returns WholeText for in between lines', () => {
    expect(wholeTextsRule.getHighlightType(7)[0].highlightType).toBe(HIGHLIGHT_TYPES.WholeText);
  });

  test('returns WholeText for single line', () => {
    const { highlightType } = wholeTextRule.getHighlightType(3)[0];
    expect(highlightType).toBe(HIGHLIGHT_TYPES.WholeText);
  });

  test('returns WholeLine for single line', () => {
    expect(wholeLineRule.getHighlightType(9)[0].highlightType).toBe(HIGHLIGHT_TYPES.WholeLine);
  });

  test('returns PartialText for bounded slice', () => {
    const { highlightType, bounds } = partialTextRule.getHighlightType(4)[0];
    expect(highlightType).toBe(HIGHLIGHT_TYPES.PartialText);
    expect(bounds).toEqual([[1, 5]]);
  });

  test('returns WholeText with color mapping', () => {
    const rule = HighlightRule.parseRule('3@r', 0, ['line1', 'line2', 'line3']);
    const result = rule?.getHighlightType(3);
    expect(result?.[0]).toEqual({
      highlightType: HIGHLIGHT_TYPES.WholeText,
      bounds: null,
      color: 'var(--red)',
    });
  });

  test('returns WholeLine for unbounded slice', () => {
    const rule = HighlightRule.parseRule('3[:]', 0, ['line1', 'line2', 'line3']);
    const result = rule?.getHighlightType(3);
    expect(result?.[0]).toEqual({
      highlightType: HIGHLIGHT_TYPES.WholeLine,
      bounds: null,
      color: undefined,
    });
  });

  test('returns PartialText with bounds', () => {
    const rule = HighlightRule.parseRule('3[1:4]@b', 0, ['line1', 'line2', 'line3']);
    const result = rule?.getHighlightType(3);
    expect(result?.[0]).toEqual({
      highlightType: HIGHLIGHT_TYPES.PartialText,
      bounds: [[1, 4]],
      color: 'var(--blue)',
    });
  });
});

describe('handleLineRange', () => {
  test('returns empty array when lineNumber is outside range', () => {
    const rule = new HighlightRule([
      new HighlightRuleComponent(5),
      new HighlightRuleComponent(10),
    ]);
    // Before range
    expect(rule.handleLineRange(3)).toEqual([]);
    // After range
    expect(rule.handleLineRange(12)).toEqual([]);
  });

  test('any component is unbounded slice', () => {
    const startComponent = new HighlightRuleComponent(5);
    startComponent.isSlice = true;
    jest.spyOn(startComponent, 'isUnboundedSlice').mockReturnValue(true);

    const rule = new HighlightRule([
      startComponent,
      new HighlightRuleComponent(10),
    ]);

    // Within range
    const result = rule.handleLineRange(7);
    expect(result).toEqual([
      {
        highlightType: HIGHLIGHT_TYPES.WholeLine,
        bounds: null,
        color: undefined,
      },
    ]);
  });

  test('handles start and end line rules correctly', () => {
    const startComponent = new HighlightRuleComponent(5);
    startComponent.isSlice = true;
    startComponent.bounds = [[1, 3]];

    const endComponent = new HighlightRuleComponent(10);
    endComponent.isSlice = true;
    endComponent.bounds = [[4, 6]];

    const rule = new HighlightRule([startComponent, endComponent]);

    // Test start line
    expect(rule.handleLineRange(5)).toEqual([
      {
        highlightType: HIGHLIGHT_TYPES.PartialText,
        bounds: [[1, 3]],
        color: undefined,
      },
    ]);
  });

  test('returns WholeText for lines within range (not boundaries)', () => {
    const rule = new HighlightRule([
      new HighlightRuleComponent(5),
      new HighlightRuleComponent(10),
    ]);

    expect(rule.handleLineRange(7)).toEqual([
      {
        highlightType: HIGHLIGHT_TYPES.WholeText,
        bounds: null,
        color: undefined,
      },
    ]);
  });
});

describe('handleRuleComponent', () => {
  test('returns empty array when no rule matched lineNumber', () => {
    const component = new HighlightRuleComponent(5);
    jest.spyOn(component, 'compareLine').mockImplementation(n => n - 5);

    const rule = new HighlightRule([component]);

    expect(rule.handleRuleComponent(3)).toEqual([]);
  });

  test('returns WholeLine for unbounded slices', () => {
    const component = new HighlightRuleComponent(5);
    component.isSlice = true;
    jest.spyOn(component, 'isUnboundedSlice').mockReturnValue(true);
    jest.spyOn(component, 'compareLine').mockReturnValue(0);

    const rule = new HighlightRule([component]);

    expect(rule.handleRuleComponent(5)).toEqual([
      {
        highlightType: HIGHLIGHT_TYPES.WholeLine,
        bounds: null,
        color: undefined,
      },
    ]);
  });

  test('returns PartialText for slices with bounds', () => {
    const component = new HighlightRuleComponent(5);
    component.isSlice = true;
    component.bounds = [[1, 3]];
    jest.spyOn(component, 'compareLine').mockReturnValue(0);

    const rule = new HighlightRule([component]);

    expect(rule.handleRuleComponent(5)).toEqual([
      {
        highlightType: HIGHLIGHT_TYPES.PartialText,
        bounds: [[1, 3]],
        color: undefined,
      },
    ]);
  });

  test('returns WholeText for slice with no bounds', () => {
    const component = new HighlightRuleComponent(5);
    component.isSlice = true;
    jest.spyOn(component, 'compareLine').mockReturnValue(0);
    jest.spyOn(component, 'isUnboundedSlice').mockReturnValue(false);

    const rule = new HighlightRule([component]);

    const result = rule.handleRuleComponent(5);
    expect(result).toEqual([
      {
        highlightType: HIGHLIGHT_TYPES.WholeText, // This tests the else branch
        bounds: [],
        color: undefined,
      },
    ]);
  });

  test('returns WholeText for non-slice component', () => {
    const component = new HighlightRuleComponent(5);
    component.isSlice = false;
    jest.spyOn(component, 'compareLine').mockReturnValue(0);

    const rule = new HighlightRule([component]);

    const result = rule.handleRuleComponent(5);
    expect(result).toEqual([
      {
        highlightType: HIGHLIGHT_TYPES.WholeText,
        bounds: null,
        color: undefined,
      },
    ]);
  });
});

describe('isLineRange', () => {
  test('returns true for range', () => {
    const rule = new HighlightRule([new HighlightRuleComponent(3), new HighlightRuleComponent(4)]);
    expect(rule.isLineRange()).toBeTruthy();
  });

  test('returns false for single line', () => {
    const rule = new HighlightRule([new HighlightRuleComponent(3)]);
    expect(rule.isLineRange()).toBeFalsy();
  });
});
